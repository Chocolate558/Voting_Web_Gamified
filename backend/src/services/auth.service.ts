import redisClient from "../config/redis.config";
import { loginProps, Role, SessionData } from "../types/auth.types";
import { CODES, serviceError } from "../utils/errorHandling";
import argon2 from "argon2";

import {
  generateRawRefreshToken,
  hashRefreshToken,
  generateSessionId,
  generateAccessToken,
} from "../utils/tokenHandling";

import {
  sessionPrefix,
  refreshPrefix,
  usedRefreshPrefix,
} from "../utils/redisPrefix";
import supabase from "../config/supabase.config";


const SESSION_TTL = 7 * 24 * 60 * 60;

// Bases derived from the same helpers used elsewhere, so scripts can't drift.
const SESSION_PREFIX_BASE = sessionPrefix("");
const REFRESH_PREFIX_BASE = refreshPrefix("");

async function createSession(
  user_id: string,
  role: Role,
  gender: "male" | "female"
) {
  const sid = generateSessionId();

  const refreshToken = generateRawRefreshToken();
  const refreshHash = hashRefreshToken(refreshToken);

  const session: SessionData = {
    sid,
    user_id,
    role,
    gender,
    current_refresh_hash: refreshHash,
    created_at: Math.floor(Date.now() / 1000),
  };

  const transaction = redisClient.multi();

  transaction.set(
    sessionPrefix(sid),
    JSON.stringify(session),
    "EX",
    SESSION_TTL
  );

  transaction.set(refreshPrefix(refreshHash), sid, "EX", SESSION_TTL);

  const result = await transaction.exec();

  if (!result || result.some(([error]) => error !== null)) {
    throw serviceError(CODES.INTERNAL);
  }

  const accessToken = generateAccessToken({ user_id, sid, role, gender });

  return { accessToken, refreshToken };
}

// redis transaction to run multiple commands without race conditions
const ROTATE_REFRESH_SCRIPT = `
-- KEYS[1] = old refresh key
-- KEYS[2] = new refresh key
-- KEYS[3] = old used-refresh key
-- ARGV[1] = old token hash
-- ARGV[2] = new token hash
-- ARGV[3] = session prefix (e.g. "session:")
-- ARGV[4] = refresh prefix (e.g. "refresh:")

local sid = redis.call("GET", KEYS[1])

if not sid then
    local usedSid = redis.call("GET", KEYS[3])
    if usedSid then
        local sessionKey = ARGV[3] .. usedSid
        local sessionRaw = redis.call("GET", sessionKey)
        if sessionRaw then
            local session = cjson.decode(sessionRaw)
            if session.current_refresh_hash then
                redis.call("DEL", ARGV[4] .. session.current_refresh_hash)
            end
            redis.call("DEL", sessionKey)
        end
        return {-2}
    end
    return {0}
end

local sessionKey = ARGV[3] .. sid
local sessionRaw = redis.call("GET", sessionKey)

if not sessionRaw then
    redis.call("DEL", KEYS[1])
    return {0}
end

local session = cjson.decode(sessionRaw)

if session.current_refresh_hash ~= ARGV[1] then
    if session.current_refresh_hash then
        redis.call("DEL", ARGV[4] .. session.current_refresh_hash)
    end
    redis.call("DEL", sessionKey)
    return {-2}
end

local ttl = redis.call("TTL", sessionKey)

if ttl <= 0 then
    redis.call("DEL", sessionKey)
    redis.call("DEL", KEYS[1])
    return {0}
end

local created = redis.call("SET", KEYS[2], sid, "EX", ttl, "NX")
if not created then
    return {-3}
end

local recorded = redis.call("SET", KEYS[3], sid, "EX", ttl, "NX")
if not recorded then
    redis.call("DEL", KEYS[2])
    return {-3}
end

session.current_refresh_hash = ARGV[2]
redis.call("SET", sessionKey, cjson.encode(session), "EX", ttl)
redis.call("DEL", KEYS[1])

return {1, cjson.encode(session), ttl}
`;

interface RotateResult {
  accessToken: string;
  refreshToken: string;
  ttlSeconds: number;
}

async function rotateRefreshToken(
  oldRefreshToken: string
): Promise<RotateResult> {
  const oldHash = hashRefreshToken(oldRefreshToken);
  const newRefreshToken = generateRawRefreshToken();
  const newHash = hashRefreshToken(newRefreshToken);

  const result = (await redisClient.eval(
    ROTATE_REFRESH_SCRIPT,
    3,                          // count of redis keys passed into the script
    refreshPrefix(oldHash),     // key no: 1
    refreshPrefix(newHash),     // key no: 2
    usedRefreshPrefix(oldHash), // key no: 3
    oldHash,                    // additional non-key parameteres, available inside Lua
    newHash,                    // ||
    SESSION_PREFIX_BASE,        // ||
    REFRESH_PREFIX_BASE         // ||
  )) as [number, string?, number?];

  const [status, sessionRaw, ttl] = result;

  if (status === 0 || status === -2) {
    throw serviceError(CODES.INVALID_REFRESH);
  }

  if (status === -3 || status !== 1 || !sessionRaw) {
    throw serviceError(CODES.INTERNAL);
  }

  const session: SessionData = JSON.parse(sessionRaw);

  const accessToken = generateAccessToken({
    user_id: session.user_id,
    sid: session.sid,
    role: session.role,
    gender: session.gender
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
    ttlSeconds: ttl ?? SESSION_TTL,
  };
}

const REVOKE_SESSION_SCRIPT = `
-- KEYS[1] = presented active refresh key
-- KEYS[2] = presented consumed refresh key
-- ARGV[1] = session prefix (e.g. "session:")
-- ARGV[2] = refresh prefix (e.g. "refresh:")

local sid = redis.call("GET", KEYS[1])

if not sid then
    sid = redis.call("GET", KEYS[2])
end

if not sid then
    return 0
end

local sessionKey = ARGV[1] .. sid
local sessionRaw = redis.call("GET", sessionKey)

if sessionRaw then
    local session = cjson.decode(sessionRaw)
    if session.current_refresh_hash then
        redis.call("DEL", ARGV[2] .. session.current_refresh_hash)
    end
    redis.call("DEL", sessionKey)
end

redis.call("DEL", KEYS[1])
redis.call("DEL", KEYS[2])

return 1
`;

async function revokeSession(refreshToken: string): Promise<void> {
  const refreshHash = hashRefreshToken(refreshToken);

  await redisClient.eval(
    REVOKE_SESSION_SCRIPT,
    2,
    refreshPrefix(refreshHash),
    usedRefreshPrefix(refreshHash),
    SESSION_PREFIX_BASE,
    REFRESH_PREFIX_BASE
  );
}

async function authenticate({ admission_id, password }: loginProps): Promise<{ user_id: string; role: Role; gender: "male" | "female" }> {
  const { data, error } = await supabase
    .from("voters")
    .select("voter_id, role, gender, passwordhash")
    .eq("admission_id", admission_id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (!data) throw serviceError(CODES.INVALID_CREDENTIALS);

  const passwordhash = data.passwordhash;
  const isMatch = argon2.verify(passwordhash, password);

  if (!isMatch) throw serviceError(CODES.INVALID_CREDENTIALS);

  return { user_id: data.voter_id, role: data.role, gender: data.gender };
}

async function getUser({ user_id }: { user_id: string }) {
  const { data, error } = await supabase
    .from("voters")
    .select("role, gender")
    .eq("voter_id", user_id);

  if (error) throw new Error(error.message);

  const user = data[0];

  return { user_id, role: user.role, gender: user.gender }
}

export { authenticate, createSession, rotateRefreshToken, revokeSession, getUser };
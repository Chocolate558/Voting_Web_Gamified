import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import config from "../config/config";

export interface AccessTokenPayload {
  user_id: string;
  sid: string;
  role: string;
  can_vote: boolean;
}

const ACCESS_HASH_ALGORITHM = "HS256";

export function generateAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, config.token.accessTokenSecret, {
    expiresIn:
      config.token.accessTtlSeconds as import("jsonwebtoken").SignOptions["expiresIn"],
    algorithm: ACCESS_HASH_ALGORITHM,
  });
}

export function generateRawRefreshToken(): string {
  return crypto.randomBytes(64).toString("base64url");
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateSessionId(): string {
  return crypto.randomUUID();
}
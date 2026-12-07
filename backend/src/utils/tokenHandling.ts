import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import config from "../config/config";
import { AccessTokenPayload } from "../types/auth.types";

const ACCESS_HASH_ALGORITHM = "HS256";

export function generateAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, config.token.accessTokenSecret, {
    expiresIn:
    config.token.accessTtlSeconds as import("jsonwebtoken").SignOptions["expiresIn"],
    algorithm: ACCESS_HASH_ALGORITHM,
  });
}

export function verifyAccessToken(accessToken: string): AccessTokenPayload | null {
  try {
    const decoded = jwt.verify(accessToken, config.token.accessTokenSecret, {
      algorithms: [ACCESS_HASH_ALGORITHM],
    });
    if (typeof decoded !== "object" || decoded === null) return null;
    return decoded as AccessTokenPayload;
  } catch {
    return null;
  }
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
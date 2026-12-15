// utils/idempotency.ts
import { createHash } from "crypto";
import redisClient from "../config/redis.config";

const LOCK_TTL_SECONDS = 30;
const RESPONSE_TTL_SECONDS = 60 * 60 * 24; // could be an hour
const PREFIX = "idempotency:vote";

export type IdempotencyResult<T> = {
  statusCode: number;
  body: T;
  replayed: boolean;
};

export class IdempotencyConflict extends Error {
  constructor(
    public readonly code: "IN_PROGRESS" | "FINGERPRINT_MISMATCH",
  ) {
    super(code);
  }
}

/** Stable fingerprint of the request payload (detect key reuse with different body). */
export function fingerprint(payload: unknown): string {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export async function withIdempotency<T>(
  key: string,
  payloadFingerprint: string,
  handler: () => Promise<{ statusCode: number; body: T }>,
): Promise<IdempotencyResult<T>> {
  const redisKey = `${PREFIX}:${key}`;
  const claim = JSON.stringify({ status: "in_progress", fp: payloadFingerprint });

  const claimed = await redisClient.set(
    redisKey,
    claim,
    "EX",
    LOCK_TTL_SECONDS,
    "NX",
  );

  if (claimed === "OK") {
    try {
      const result = await handler();

      // Overwrite the in-progress marker with the real response + longer TTL.
      await redisClient.setex(
        redisKey,
        RESPONSE_TTL_SECONDS,
        JSON.stringify({
          status: "completed",
          fp: payloadFingerprint,
          statusCode: result.statusCode,
          body: result.body,
        }),
      );

      return { ...result, replayed: false };
    } catch (err) {
      // Release the lock so the client can retry (transient errors, crashes, etc.)
      await redisClient.del(redisKey);
      throw err;
    }
  }

  // Key existed — inspect its state
  const raw = await redisClient.get(redisKey);
  if (!raw) {
    // Key expired between SET NX and GET (very rare). Let the caller retry.
    throw new Error("IDEMPOTENCY_KEY_EXPIRED");
  }

  const state = JSON.parse(raw) as {
    status: "in_progress" | "completed";
    fp: string;
    statusCode?: number;
    body?: T;
  };

  // Same key, different payload → reject
  if (state.fp !== payloadFingerprint) {
    throw new IdempotencyConflict("FINGERPRINT_MISMATCH");
  }

  if (state.status === "in_progress") {
    throw new IdempotencyConflict("IN_PROGRESS");
  }

  return {
    statusCode: state.statusCode!,
    body: state.body!,
    replayed: true,
  };
}
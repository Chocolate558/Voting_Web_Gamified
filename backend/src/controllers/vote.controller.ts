import { AuthedRequest } from "../types/auth.types";
import { Response } from "express";
import { fetchMyVote, castVote } from "../services/vote.service";
import { sendError } from "../utils/errorHandling";
import { fingerprint, withIdempotency, IdempotencyConflict } from "../utils/idempotency";

async function getMyVoteHandler(req: AuthedRequest, res: Response) {
  try {
    const user_id = req.user?.user_id;

    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const myVotes = await fetchMyVote(user_id);
    return res.status(200).json({ data: myVotes });
  } catch (error: any) {
    return sendError(res, error, "getMyVoteHandler");
  }
}

async function castVoteHandler(req: AuthedRequest, res: Response) {
  try {
    const { candidate_id } = req.body;
    const user_id = req.user?.user_id as string;
    const idempotencyKey = req.header("Idempotency-Key");

    if (!user_id) return res.status(401).json({ message: "Unauthorized" });
    if (!candidate_id)
      return res.status(400).json({ message: "Missing candidate id" });
    if (!idempotencyKey)
      return res
        .status(400)
        .json({ message: "Missing 'Idempotency-Key' header" });

    // Scope the key to the user so two users can never collide.
    const scopedKey = `${user_id}:${idempotencyKey}`;
    const fp = fingerprint({ candidate_id });

    const result = await withIdempotency(scopedKey, fp, async () => {
      await castVote(user_id, candidate_id);
      return {
        statusCode: 200,
        body: { message: "Casted vote successfully" },
      };
    });

    // Replayed responses still return the original status + body.
    return res.status(result.statusCode).json(result.body);
  } catch (err: any) {
    if (err instanceof IdempotencyConflict) {
      if (err.code === "IN_PROGRESS") {
        return res.status(409).json({
          message: "Request is still being processed. Retry shortly.",
          code: "IDEMPOTENCY_IN_PROGRESS",
        });
      }
      return res.status(422).json({
        message: "Idempotency key reused with a different payload.",
        code: "IDEMPOTENCY_FINGERPRINT_MISMATCH",
      });
    }
    if (err.message === "IDEMPOTENCY_KEY_EXPIRED") {
      return res
        .status(503)
        .json({ message: "Please retry.", code: "RETRY" });
    }
    return sendError(res, err, "castVoteHandler");
  }
}

export { getMyVoteHandler, castVoteHandler };
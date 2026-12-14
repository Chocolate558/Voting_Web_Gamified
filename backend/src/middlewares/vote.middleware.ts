import { NextFunction, Response } from "express";
import { AuthedRequest } from "../types/auth.types";
import { fetchElectionStatus } from "../services/AdminServices/election.service";

async function isVotingOpenMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const data = await fetchElectionStatus();
  if (!data.isvotingopen) {
    return res.status(400).json({ message: "Voting not open yet" });
  }

  next();
}

export { isVotingOpenMiddleware };
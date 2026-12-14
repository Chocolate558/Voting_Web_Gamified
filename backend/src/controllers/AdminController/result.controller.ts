import { AuthedRequest } from "../../types/auth.types";
import { Response } from "express";
import { sendError } from "../../utils/errorHandling";
import { fetchVotesByCandidateId } from "../../services/AdminServices/result.service";

async function listVotesHandler(req: AuthedRequest, res: Response) {
  try {
    const data = await fetchVotesByCandidateId();
    return res.status(200).json({ data });
  } catch (error: any) {
    return sendError(res, error, "listVotesHandler")
  }
}

export { 
  listVotesHandler,
}
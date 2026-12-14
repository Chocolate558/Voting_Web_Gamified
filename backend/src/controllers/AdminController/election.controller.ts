import { AuthedRequest } from "../../types/auth.types";
import { Response } from "express";
import { sendError } from "../../utils/errorHandling";
import {
  fetchElectionStatus,
  updateElectionStatus
} from "../../services/AdminServices/election.service";

async function getStatusHandler(_req: AuthedRequest, res: Response) {
  try {
    const settings = await fetchElectionStatus();
    return res.status(200).json({
      isVotingOpen: Boolean(settings.isvotingopen),
    });
  } catch (error: any) {
    return sendError(res, error, "getStatusHandler");
  }
}

async function updateStatusHandler(req: AuthedRequest, res: Response) {
  try {
    const user_id = req.user?.user_id;
    const { updatedStatus } = req.body as { updatedStatus?: unknown };

    if (!user_id) {
      return res.status(400).json({ message: "Admin Id required" });
    }

    if (typeof updatedStatus !== "boolean") {
      return res
        .status(400)
        .json({ message: "updatedStatus must be a boolean." });
    }

    await updateElectionStatus(user_id, updatedStatus);

    return res.status(200).json({
      message: `Successfully updated election status to ${updatedStatus}`,
    });
  } catch (error: any) {
    return sendError(res, error, "updateStatusHandler");
  }
}

export { getStatusHandler, updateStatusHandler };
import { AuthedRequest } from "../types/auth.types";
import { Response } from "express";
import {
  fetchCandidates,
  fetchCandidatesByCategory,
  deleteCandidate,
  insertCandidate,
  updateCandidate,
  uploadCandidatePhoto,
  fetchCandidatesForVoters
} from "../services/candidate.service";
import { sendError } from "../utils/errorHandling";
import { getCachedWithStampedeProtection } from "../cache/cache";

const DEPARTMENTS = [
  "C", "Mech", "EP", "EC", "CEIT", "McE", "ChE",
  "Tex", "Mn", "PE", "Arch", "Tele", "FE",
];

async function listCandidatesHandler(req: AuthedRequest, res: Response) {
  try {
    const data = await fetchCandidates();
    return res.status(200).json({ data });
  } catch (error: any) {
    return sendError(res, error, "listCandidatesHandler");
  }
}

async function listCandidatesHandlerForVoters(req: AuthedRequest, res: Response) {
  try {
    if (!req.user?.user_id) {
      return res.status(400).json({ message: "User id required" });
    }

    const data = await getCachedWithStampedeProtection(
      'candidates:all',
      () => fetchCandidatesForVoters(req.user!.user_id),
      60
    );
    return res.status(200).json({ data });
  } catch (error: any) {
    return sendError(res, error, "listCandidatesHandler");
  }
}

async function listKingCandidatesHandler(_req: AuthedRequest, res: Response) {
  try {
    const data = await fetchCandidatesByCategory("king");
    return res.status(200).json({ kingCandidates: data });
  } catch (error: any) {
    return sendError(res, error, "listKingCandidatesHandler");
  }
}

async function listQueenCandidatesHandler(_req: AuthedRequest, res: Response) {
  try {
    const data = await fetchCandidatesByCategory("queen");
    return res.status(200).json({ queenCandidates: data });
  } catch (error: any) {
    return sendError(res, error, "listQueenCandidatesHandler");
  }
}

async function deleteCandidateHandler(req: AuthedRequest, res: Response) {
  try {
    const candidate_id = req.params.id as string;
    if (!candidate_id) {
      return res.status(400).json({ message: "Missing candidate id" });
    }

    await deleteCandidate(candidate_id);
    return res.status(200).json({ message: "Deleted candidate successfully" });
  } catch (error: any) {
    return sendError(res, error, "deleteCandidateHandler");
  }
}

// TODO: implement once candidate.service exposes an update function.
async function updateCandidateHandler(req: AuthedRequest, res: Response) {
  try {
    const candidate_id = req.params.id as string;
    if (!candidate_id) {
      return res.status(400).json({ message: "Missing candidate id" });
    }

    const { name, admission_id, department, description } = req.body;

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ message: "Name can not be empty." });
    }

    if (typeof admission_id !== "string" || admission_id.trim() === "") {
      return res.status(400).json({ message: "Admission ID can not be empty." });
    }

    if (typeof department !== "string" || !DEPARTMENTS.includes(department)) {
      return res.status(400).json({ message: "Invalid department" });
    }

    await updateCandidate({ name, admission_id, department, description, candidate_id });

    return res.status(200).json({ message: "Updated candidate info successfully." });
  } catch (error: any) {
    return sendError(res, error, "updateCandidateHandler");
  }
}

async function uploadCandidatePhotoHandler(req: AuthedRequest, res: Response) {
  try {
    const id = req.params.id as string;
    const file = req.file;

    if (!id) return res.status(400).json({ message: "Candidate id is required." });
    if (!file) return res.status(400).json({ message: "No photo file provided (field name: 'photo')." });
    
    await uploadCandidatePhoto(id, file);
    return res.status(200).json({ message: "Uploaded image successfully" });
  } catch (err: any) {
    return sendError(res, err, "uploadCandidatePhotoHandler");
  }
}


async function addNewCandidateHandler(req: AuthedRequest, res: Response) {
  try {
    const { voter_id } = req.body;
    if (!voter_id) {
      return res.status(400).json({ message: "Missing voter id" });
    }

    await insertCandidate(voter_id);
    return res.status(200).json({ message: "Add candidates successfully" });
  } catch (error: any) {
    return sendError(res, error, "addNewCandidateHandler");
  }
}

export {
  listCandidatesHandler,
  listCandidatesHandlerForVoters,
  listKingCandidatesHandler,
  listQueenCandidatesHandler,
  updateCandidateHandler,
  deleteCandidateHandler,
  uploadCandidatePhotoHandler,
  addNewCandidateHandler,
};
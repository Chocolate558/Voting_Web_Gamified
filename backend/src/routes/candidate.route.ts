import express from "express";
import { listCandidatesHandlerForVoters, listKingCandidatesHandler, listQueenCandidatesHandler } from "../controllers/candidate.controller";

const candidateRouter = express.Router();

candidateRouter.get("/", listCandidatesHandlerForVoters);
candidateRouter.get("/getKingCandidates", listKingCandidatesHandler);
candidateRouter.get("/getQueenCandidates", listQueenCandidatesHandler);

export default candidateRouter;
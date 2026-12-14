import express from "express";
import { getStatusHandler } from "../controllers/AdminController/election.controller";
import { getMyVoteHandler, castVoteHandler } from "../controllers/vote.controller";
import { isVotingOpenMiddleware } from "../middlewares/vote.middleware";

const votesRouter = express.Router();

votesRouter.get("/status", getStatusHandler);
votesRouter.get("/me", getMyVoteHandler);
votesRouter.post("/", isVotingOpenMiddleware, castVoteHandler);
// votesRouter.post("/batch"); // create single vote, rate-lilmited
// votesRouter.get("/me", ) // current user's cast votes

export default votesRouter;
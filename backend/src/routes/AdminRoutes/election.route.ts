import express from "express";
import {
  getStatusHandler,
  updateStatusHandler,
} from "../../controllers/AdminController/election.controller";

const electionRouter = express.Router();

electionRouter.get("/status", getStatusHandler);
electionRouter.patch("/status", updateStatusHandler);
// electionRouter.get("/results");

export default electionRouter;
import express from "express";
import { listVotesHandler } from "../../controllers/AdminController/result.controller";

const adminResultRouter = express.Router();

adminResultRouter.get("/votes", listVotesHandler);

export default adminResultRouter;
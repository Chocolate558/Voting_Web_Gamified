import express from "express";
import voterRouter from "./AdminRoutes/voters.route";
import adminCandidateRouter from "./AdminRoutes/admin.candidate.route";
import electionRouter from "./AdminRoutes/election.route";
import adminResultRouter from "./AdminRoutes/admin.result.route";

const adminRouter = express.Router();

adminRouter.use("/voters", voterRouter);
adminRouter.use("/candidates", adminCandidateRouter);
adminRouter.use("/election", electionRouter);
adminRouter.use("/results", adminResultRouter);

export default adminRouter;
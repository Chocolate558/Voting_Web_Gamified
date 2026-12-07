import express from "express";
import rateLimit from "express-rate-limit";
import {
  loginFunction,
  logoutFunction,
  refreshFunction,
  getMeFunction,
} from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const authRouter = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
});

authRouter.post("/login", authLimiter, loginFunction);
authRouter.post("/logout", logoutFunction);
authRouter.post("/refresh", authLimiter, refreshFunction);
authRouter.get("/me", requireAuth, getMeFunction); // authMiddleware runs globally

export default authRouter;
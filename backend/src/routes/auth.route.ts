import express from "express";
import rateLimit from "express-rate-limit";
import { loginFunction, logoutFunction } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const authRouter = express.Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true });

authRouter.post("/login", authLimiter, loginFunction);
authRouter.post("/logout", authLimiter, requireAuth, logoutFunction);

export default authRouter;
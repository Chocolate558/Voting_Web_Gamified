import express from "express";
import rateLimit from "express-rate-limit";
import {
  loginFunction,
  logoutFunction,
  refreshFunction,
} from "../controllers/auth.controller";

const authRouter = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
});

// are /logout and /refresh post methods
authRouter.post("/login", authLimiter, loginFunction);
authRouter.post("/logout", logoutFunction);
authRouter.post("/refresh", authLimiter, refreshFunction);

export default authRouter;
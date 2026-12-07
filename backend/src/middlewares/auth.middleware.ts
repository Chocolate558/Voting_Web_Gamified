import type { NextFunction, Response } from "express";
import { AuthedRequest } from "../types/auth.types";
import { verifyAccessToken } from "../utils/tokenHandling";

function authMiddleware(req: AuthedRequest, _res: Response, next: NextFunction) {
  const access_token = req.cookies.access_token;
  if (access_token) {
    const payload = verifyAccessToken(access_token);
    if (payload) req.user = payload;
  }
  // Always continue — this is *optional* auth. requireAuth enforces it.
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

export { authMiddleware, requireAuth };
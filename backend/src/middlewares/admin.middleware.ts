import { NextFunction, Request, Response } from "express";
import { AuthedRequest } from "../types/auth.types";

function requireAdminAccess(req: AuthedRequest, res: Response, next: NextFunction) {  
  if (req.user?.role != "admin") {
    return res.status(401).json({ message: "Not authenticated" });
  }

  next();
}

export { requireAdminAccess };
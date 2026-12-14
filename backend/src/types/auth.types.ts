import type { Request } from "express";

export type Role = "student" | "teacher" | "admin" | "guest";

export interface loginProps {
  admission_id: string;
  password: string;
}

export interface AccessTokenPayload {
  user_id: string;
  sid: string;
  role: Role;
  gender: "male" | "female";
}

export interface AuthedRequest extends Request {
  user?: AccessTokenPayload;
}

export interface SessionData {
  sid: string;
  user_id: string;
  role: Role;
  gender: "male" | "female";
  current_refresh_hash: string;
  created_at: number;
}
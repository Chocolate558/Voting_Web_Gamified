import { apiClient, ApiError } from "./apiClient";
import axios, { AxiosError } from "axios";

export interface UserProps {
  user_id: string;
  sid: string;
  role: string;
  can_vote: boolean;
  exp: Date;
  iat: Date;
}

export interface LoginProps {
  admission_id: string;
  password: string;
}

function normalize(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    const e = err as AxiosError<{ message?: string; code?: string; retryAfter?: number }>;
    if (e.code === "ECONNABORTED" || !e.response) {
      return new ApiError(0, "Network error. Check your connection and try again.");
    }

    const d = e.response.data;
    return new ApiError(e.response.status, d?.message ?? "Request failed.", d?.code, d?.retryAfter);
  }

  return new ApiError(0, "Something went wrong. Please try again.");
}

async function request<T>(fn: () => Promise<{ status: number; data: T }>): Promise<{ status: number; data: T }> {
  try { return await fn(); }
  catch (e) { throw normalize(e); }
}

export const authApi = {
  login: (body: LoginProps) =>
    request(() => apiClient.post("/api/auth/login", body)),

  logout: () =>
    request(() => apiClient.post("/api/auth/logout")),

  getMe: (): Promise<{ status: number, data: { user: UserProps } }> =>
    request(() => apiClient.get("/api/auth/me")),
};
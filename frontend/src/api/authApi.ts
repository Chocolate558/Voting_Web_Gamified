import { apiClient } from "./apiClient";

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

export const authApi = {
  login(body: LoginProps) {
    return apiClient.post("/api/auth/login", body);
  },

  logout() {
    return apiClient.post("/api/auth/logout");
  },

  getMe(): Promise<{ status: number, data: { user: UserProps } }> {
    return apiClient.get("/api/auth/me");
  }
};
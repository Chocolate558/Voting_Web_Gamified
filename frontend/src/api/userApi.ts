import { apiClient } from "./apiClient";

export interface MyVotes {
  position: 'king' | 'queen',
  has_voted: boolean;
  candidate_id: string | null;
}

export interface Candidate {
  
}

export const userApi = {
  async getCandidates() {
    const res = await apiClient.get("/api/candidates");
    return res.data;
  },

  async getMyVotes(): Promise<MyVotes[]> {
    const res = await apiClient.get("/api/votes/me");
    return res.data.data;
  },

  vote(candidate_id: string, idempotencyKey: string) {
    return apiClient.post("/api/votes", { candidate_id }, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  }
}
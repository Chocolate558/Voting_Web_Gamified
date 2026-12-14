import { apiClient } from "./apiClient";

export interface VoterImportRowError {
  row: number;
  message: string;
}

export interface VoterImportResult {
  added: number;
  updated: number;
  skipped: number;
  errors: VoterImportRowError[];
}

export interface VoterUpload {
  name: string;
  admission_id: string;
  department: string;
  year: string | null;
  semester: string | null;
  rollnum: string | null;
  gender: string;
  role: string;
}

export interface VoterCreate {
  name: string;
  admission_id: string;
  department: string;
  year: string | null;
  semester: string | null;
  rollnum: string | null;
  gender: string;
  role: string;
  password: string;
}

export interface Voter {
  voter_id: string;
  name: string;
  admission_id: string;
  department: string;
  year: string | null;
  semester: string | null;
  rollnum: string | null;
  has_voted: boolean;
  gender: string;
  role: string;
}

export interface VoterCreatePayload {
  admission_id: string;
  name: string;
  password: string;
  department: string;
  year: string | null;
  semester: string | null;
  rollnum: string | null;
  gender: string | null;
  role: string | null;
}

export interface CandidateUpdatePayload {
  name: string;
  admission_id: string;
  department: string;
  description: string;
  photo_url?: string | null;
}

export type VoterUpdatePayload = Omit<VoterCreatePayload, "password">;

export interface Candidate  {
  candidate_id: string;
  category: "king" | "queen";
  description: string;
  imagepath: string;
  num: number;
  voters: {
    name: string;
    admission_id: string;
    department: string;
  };
};

export type CandidatePosition = 'king' | 'queen';

export interface VoterImportRowError {
  row: number;
  field?: "name" | "admission_id" | "department" | "year" | "semester" | "rollnum" | "gender" | "role" | string;
  message: string;
}

export type Votes = Record<string, number>;

export const adminApi = {
  getVotingStatus() {
    return apiClient.get("/api/admin/election/status");
  },

  toggleVotingStatus(updatedStatus: boolean) {
    return apiClient.patch("/api/admin/election/status", { updatedStatus });
  },

  getVoterTemplate() {
    return apiClient.get<Blob>("/api/admin/voters/template", {
      responseType: "blob",
    });
  },

  importVoters(file: File) {
    const form = new FormData();
    form.append("file", file);
    return apiClient.post<VoterImportResult>("/api/admin/voters/import", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getVoters() {
    return apiClient.get<Voter[]>("/api/admin/voters");
  },

  getCandidates() {
    return apiClient.get<Candidate[]>("/api/admin/candidates");
  },

  updateCandidatePhoto(candidate_id: string, photo: File) {
    const form = new FormData();
    form.append("photo", photo);
    return apiClient.post(
      `/api/admin/candidates/${candidate_id}/photo`,
      form,
      { headers: { "Content-Type": "multipart/form-data" } }  // ← add this
    );
  },

  getVotesByCandidateId() {
    return apiClient.get<Votes>("/api/admin/results/votes");
  },

  updateVoter(voter_id: string, payload: VoterUpload) {
    return apiClient.patch(`/api/admin/voters/${voter_id}`, payload)
  },

  updateCandidate(candidate_id: string, payload: CandidateUpdatePayload) {
    return apiClient.patch(`/api/admin/candidates/${candidate_id}`, payload);
  },

  deleteVoter(voter_id: string) {
    return apiClient.delete(`/api/admin/voters/${voter_id}`);
  },

  deleteCandidate(candidate_id: string) {
    return apiClient.delete(`/api/admin/candidates/${candidate_id}`);
  },

  createVoter(payload: VoterUpload) {
    return apiClient.post("/api/admin/voters", payload);
  },

  createCandidate(voter_id: string) {
    return apiClient.post("/api/admin/candidates", { voter_id });
  }
};
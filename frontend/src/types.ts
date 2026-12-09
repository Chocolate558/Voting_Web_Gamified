export type CandidateStatus = "active" | "paused";

export interface Candidate {
  id: string;
  name: string;
  department: string;
  batch: string;
  tagline: string;
  photoUrl: string;
  votes: number;
  status: CandidateStatus;
  createdAt: string;
}

export type CandidateFormData = Omit<Candidate, "id" | "votes" | "createdAt">;

export interface VoteEvent {
  id: string;
  candidateId: string;
  candidateName: string;
  at: string;
  count: number;
}
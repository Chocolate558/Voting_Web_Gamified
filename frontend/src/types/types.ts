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

export interface Voter {
  voter_id: string;
  admission_id: string;
  name: string;
  department: string;
  year: string | null;
  semester: string | null;
  rollnum: string | null;
  gender: string | null;
  role: string;
  has_voted: boolean;
}
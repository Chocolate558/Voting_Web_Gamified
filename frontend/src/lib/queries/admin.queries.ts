import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  adminApi,
  type Voter,
  type Candidate,
  type Votes,
  type VoterImportResult,
  type VoterCreate,
  type VoterUpload
} from "../../api/adminApi";


// Keys — the single source of truth for cache identities.
export const adminKeys = {
  all: ["admin"] as const,
  voters: () => [...adminKeys.all, "voters"] as const,
  candidates: () => [...adminKeys.all, "candidates"] as const,
  votes: () => [...adminKeys.all, "votes"] as const,
  votingStatus: () => [...adminKeys.all, "votingStatus"] as const,
};

/* ----- Queries (reads) ----- */
export function useVotingStatus() {
  return useQuery({
    queryKey: adminKeys.votingStatus(),
    queryFn: () => adminApi.getVotingStatus().then((r) => r.data),
    select: (raw): boolean => (raw as any).isVotingOpen
  });
}

export function useVoters() {
  return useQuery({
    queryKey: adminKeys.voters(),
    queryFn: () => adminApi.getVoters().then((r) => r.data as Voter[]),
    select: (raw): Voter[] => (raw as any).data
  });
}

export function useCandidates() {
  return useQuery({
    queryKey: adminKeys.candidates(),
    queryFn: () => adminApi.getCandidates().then((r) => r.data as Candidate[]),
    select: (raw): Candidate[] => (raw as any).data
  });
}

export function useVotes() {
  return useQuery({
    queryKey: adminKeys.votes(),
    queryFn: () => adminApi.getVotesByCandidateId().then((r) => r.data as Votes),
    select: (raw): Votes => (raw as any).data,
    refetchInterval: 10_000,
  });
}

/* ----- Mutations (voters) ----- */
export function useCreateVoter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: VoterCreate) => adminApi.createVoter(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.voters() });
    },
  });
}

export function useUpdateVoter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { voterId: Voter["voter_id"]; payload: VoterUpload }) =>
      adminApi.updateVoter(args.voterId, args.payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.voters() });
      qc.invalidateQueries({ queryKey: adminKeys.candidates() });
    },
  });
}

export function useImportVoters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File): Promise<VoterImportResult> =>
      adminApi.importVoters(file).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.voters() });
      // importing voters can change who is a candidate / who is eligible
      qc.invalidateQueries({ queryKey: adminKeys.candidates() });
    },
  });
}

export function useDeleteVoter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (voterId: Parameters<typeof adminApi.deleteVoter>[0]) =>
      adminApi.deleteVoter(voterId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.voters() });
    },
  });
}

/* ----- Mutations (candidates) ----- */
export function useCreateCandidates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (voterIds: string[]) => {
      const results = await Promise.allSettled(
        voterIds.map((id) => adminApi.createCandidate(id))
      );
      // If nothing succeeded, surface the first reason as the mutation error.
      // Partial successes resolve normally — callers inspect `data`.
      if (results.length > 0 && results.every((r) => r.status === "rejected")) {
        throw (results[0] as PromiseRejectedResult).reason;
      }
      return results;
    },
    onSettled: (results) => {
      if (results?.some((r) => r.status === "fulfilled")) {
        qc.invalidateQueries({ queryKey: adminKeys.candidates() });
        qc.invalidateQueries({ queryKey: adminKeys.votes() });
      }
    },
  });
}

export function useUpdateCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      candidateId: Parameters<typeof adminApi.updateCandidate>[0];
      payload: Parameters<typeof adminApi.updateCandidate>[1];
      photoFile: File | null;
    }) => {
      // Photo upload must land first — the backend writes photo_url onto the
      // row during upload, so the subsequent PATCH would wipe it if we sent
      // `photo_url: null` alongside a fresh file.
      if (args.photoFile) {
        console.log("file?", args.photoFile instanceof File, args.photoFile?.size, args.photoFile?.type);
        await adminApi.updateCandidatePhoto(args.candidateId, args.photoFile);
      }
      return adminApi.updateCandidate(args.candidateId, args.payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.candidates() });
      qc.invalidateQueries({ queryKey: adminKeys.votes() });
    },
  });
}

export function useDeleteCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (candidateId: Parameters<typeof adminApi.deleteCandidate>[0]) =>
      adminApi.deleteCandidate(candidateId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.candidates() });
      // vote counts are keyed by candidate id — keep them in sync
      qc.invalidateQueries({ queryKey: adminKeys.votes() });
    },
  });
}

export function useToggleVotingStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: boolean) => adminApi.toggleVotingStatus(status),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.votingStatus() }),
  });
}

/* ----- Mutations — one-off actions (no cache invalidation, just pending/error state) ----- */
export function useDownloadVoterTemplate() {
  return useMutation({
    mutationFn: () => adminApi.getVoterTemplate(),
  });
}
import supabase from "../../config/supabase.config"

type VoteCountRow = {
  candidateid: string;
  vote_count: number | string;
};

type VotesByCandidate = Record<string, number>;

async function fetchVotesByCandidateId(): Promise<VotesByCandidate> {
  const { data, error } = await supabase.rpc("count_votes_by_candidate");

  if (error) throw new Error(error.message);

  const rows: VoteCountRow[] = (data as VoteCountRow[] | null) ?? [];

  const votesByCandidate: VotesByCandidate = rows.reduce(
    (acc: VotesByCandidate, row: VoteCountRow): VotesByCandidate => {
      acc[row.candidateid] = Number(row.vote_count);
      return acc;
    },
    {} as VotesByCandidate
  );

  return votesByCandidate;
}


export {
  fetchVotesByCandidateId
}
import supabase from "../config/supabase.config";

async function fetchMyVote(user_id: string) {
  const { data: voter, error: voterError } = await supabase
    .from("voters")
    .select("role, gender")
    .eq("voter_id", user_id)
    .single();
    
  if (voterError) throw new Error(voterError.message);
  
  const eligiblePositions =
    voter.role === "teacher"
      ? ["king", "queen"]
      : voter.role === "student" || voter.role === "admin"
        ? [voter.gender === "male" ? "queen" : "king"]
        : [];
  
  const { data: votes, error: voteError } = await supabase
    .from("votes")
    .select("position, candidate_id")
    .eq("voter_id", user_id);
    
  if (voteError) throw new Error(voteError.message);

  return eligiblePositions.map((position) => {
    const matchedVote = votes.find((vote) => vote.position === position);

    return {
      position,
      has_voted: Boolean(matchedVote),
      candidate_id: matchedVote?.candidate_id ?? null,
    };
  });
}

async function castVote(user_id: string, candidate_id: string) {
  const { error } = await supabase.rpc("cast_vote", {
    p_voter_id: user_id,
    p_candidate_id: candidate_id,
  });

  if (error) throw new Error(error.message);
}

export { fetchMyVote, castVote };
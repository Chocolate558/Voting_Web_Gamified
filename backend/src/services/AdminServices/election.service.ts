import supabase from "../../config/supabase.config";

const ELECTION_SETTINGS_TABLE = "voting_setting";

async function fetchElectionStatus() {
  const { data, error } = await supabase
    .from(ELECTION_SETTINGS_TABLE)
    .select("isvotingopen")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

async function updateElectionStatus(user_id: string, updatedStatus: boolean) {
  const { data, error } = await supabase
    .from(ELECTION_SETTINGS_TABLE)
    .update({ isvotingopen: updatedStatus })
    .select("isvotingopen")
    .eq("admin_id", user_id);

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Election settings row not found.");
  }
}

export { fetchElectionStatus, updateElectionStatus };
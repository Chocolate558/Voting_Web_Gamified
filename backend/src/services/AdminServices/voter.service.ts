import supabase from "../../config/supabase.config";
import { CODES, serviceError } from "../../utils/errorHandling";
import argon2, { argon2id } from "argon2";

export interface VoterPayload {
  admission_id: string;
  name: string;
  password: string;
  department: string;
  year: string | null;
  semester: string | null;
  rollnum: string | null;
  gender: string;
  role: string;
}

/** Update payload intentionally omits `password` — passwords are immutable here. */
export type VoterUpdatePayload = Omit<VoterPayload, "password">;

/* ----- CONFIG ----- */
const VOTERS_TABLE = "voters";
const CANDIDATES_TABLE = "candidates";
const TEMPLATE_BUCKET = "VoterForm";
const TEMPLATE_OBJECT = "voter-template.xlsx";

/* ----- HELPERS ----- */
async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, { type: argon2id });
}

/* ----- SERVICE FUNCTIONS ----- */
async function fetchVoterTemplate(): Promise<Blob> {
  const { data, error } = await supabase.storage
    .from(TEMPLATE_BUCKET)
    .download(TEMPLATE_OBJECT);

  if (error) throw new Error(error.message);
  if (!data) throw serviceError(CODES.TEMPLATE_NOT_FOUND);

  return data;
}

async function createVoterRecord(payload: VoterPayload): Promise<void> {
  const { password, ...rest } = payload;
  const passwordhash = await hashPassword(password);

  const { error } = await supabase
    .from(VOTERS_TABLE)
    .insert({ ...rest, passwordhash });

  if (error) throw new Error(error.message);
}

async function fetchVoters() {
  const { data, error } = await supabase
    .from(VOTERS_TABLE)
    .select(
      "voter_id, name, admission_id, department, year, semester, rollnum, has_voted, gender, role",
    );

  if (error) throw new Error(error.message);
  return data;
}

async function updateVoterRecord(
  voter_id: string,
  payload: VoterUpdatePayload,
): Promise<void> {
  const { data, error } = await supabase
    .from(VOTERS_TABLE)
    .update(payload)
    .eq("voter_id", voter_id)
    .select("voter_id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error(`Voter ${voter_id} not found.`);
  }
}

// Consider moving this to an RPC that wraps both deletes atomically.
async function purgeVotersAndCandidates(): Promise<void> {
  const { error: voterError } = await supabase.from(VOTERS_TABLE).delete();
  if (voterError) throw new Error(voterError.message);

  const { error: candidateError } = await supabase
    .from(CANDIDATES_TABLE)
    .delete();
  if (candidateError) throw new Error(candidateError.message);
}

async function removeVoter(voter_id: string): Promise<void> {
  const { data, error } = await supabase
    .from(VOTERS_TABLE)
    .delete()
    .eq("voter_id", voter_id)
    .select("voter_id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error(`Voter ${voter_id} not found.`);
  }
}

export {
  fetchVoterTemplate,
  createVoterRecord,
  fetchVoters,
  updateVoterRecord,
  purgeVotersAndCandidates,
  removeVoter,
};
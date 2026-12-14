import supabase from "../config/supabase.config";

async function fetchCandidates() {
  const { data, error } = await supabase
    .from("candidates")
    .select(`
      candidate_id,
      category,
      description,
      imagepath,
      num,
      voters (
        name,
        admission_id,
        department
      )
    `);

  if (error) throw new Error(error.message);

  return data;
}

async function fetchCandidatesForVoters(user_id: string) {
  const { data: voterData, error: voterError } = await supabase
    .from("voters")
    .select("role, gender")
    .eq("voter_id", user_id)
    .maybeSingle();

  if (voterError) throw new Error(voterError.message);

  let query = supabase
    .from("candidates")
    .select(`
      candidate_id,
      category,
      description,
      imagepath,
      num,
      voters (
        name,
        admission_id,
        department
      )
    `);

  if (voterData?.role !== "teacher") {
    query = query.eq("category", voterData?.gender === "male" ? "queen" : "king");
  }

  const { data: candidateData, error: candidateError } = await query;

  if (candidateError) throw new Error(candidateError.message);

  return candidateData;
}


async function fetchCandidatesByCategory(category: "king" | "queen") {
  const { data, error } = await supabase
    .from("candidates")
    .select(`
      category,
      description,
      imagepath,
      voters (
        name,
        admission_id,
        department
      )  
    `)
    .eq("category", category);

  if (error) throw new Error(error.message);

  return data;
}

async function deleteCandidate(candidate_id: string) {
  const { error } = await supabase
    .from("candidates")
    .delete()
    .eq("candidate_id", candidate_id);

  if (error) throw new Error(error.message);
}

async function insertCandidate(voter_id: string) {
  const { data, error: voterError } = await supabase
    .from("voters")
    .select("gender")
    .eq("voter_id", voter_id)
    .maybeSingle();

  if (voterError) throw new Error(voterError.message);

  if (!data) throw new Error("Invalid candidate");

  const { error: candidateError } = await supabase
    .from("candidates")
    .insert({ student_id: voter_id, category: data.gender == "male" ? "king" : "queen" });

  if (candidateError) throw new Error(candidateError.message);
}

interface CandidateUpdate {
  name: string;
  admission_id: string;
  department: string;
  description: string;
  photo_url: string;
  candidate_id: string;
}

async function updateCandidate({ name, admission_id, department, description, photo_url, candidate_id }: CandidateUpdate) {
  const { data, error: candidateError } = await supabase
    .from("candidates")
    .update({ description, imagepath: photo_url })
    .select("student_id")
    .eq("candidate_id", candidate_id)
    .maybeSingle();

  if (candidateError) throw new Error(candidateError.message);

  const { error: voterError } = await supabase
    .from("voters")
    .update({ name, admission_id, department })
    .eq("voter_id", data?.student_id);

  if (voterError) throw new Error(voterError.message);
}

async function uploadCandidatePhoto(candidate_id: string, file: Express.Multer.File) {
  const { data: existing, error: fetchError } = await supabase
    .from("candidates")
    .select("imagepath")
    .eq("candidate_id", candidate_id)
    .single();

  if (fetchError || !existing) throw new Error("Candidate not found.");

  const objectPath = `candidates/${candidate_id}/photo`;

  const { error: uploadError } = await supabase.storage
    .from("candidates_images")
    .upload(objectPath, file.buffer, {
      contentType: file.mimetype, // storage serves correct MIME type
      cacheControl: "3600",
      upsert: true,              // <-- replaces the existing object
    });

  if (uploadError) throw new Error(`Storage upload failed ${uploadError.message}`);
  
  const { data: urlData } = supabase.storage
    .from("candidates_images")
    .getPublicUrl(objectPath);

  const baseUrl = urlData.publicUrl;
  // const photoUrl = `${baseUrl}?v=${Date.now()}`;

  const { data: updated, error: updateError } = await supabase
    .from("candidates")
    .update({ imagepath: baseUrl })
    .eq("candidate_id", candidate_id)
    .select()
    .single();
  
  if (updateError) throw new Error(`Failed to update candidate: ${updateError.message}`);
}

export {
  fetchCandidates,
  fetchCandidatesForVoters,
  fetchCandidatesByCategory,
  deleteCandidate,
  insertCandidate,
  updateCandidate,
  uploadCandidatePhoto,
}

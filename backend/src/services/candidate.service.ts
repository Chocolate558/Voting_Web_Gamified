import redisClient from "../config/redis.config";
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

  return (data ?? []).map((row) => {
    const voter = Array.isArray(row.voters) ? row.voters[0] : row.voters;
    const { voters, ...candidateFields } = row;

    return {
      ...candidateFields,
      name: voter?.name ?? null,
      admission_id: voter?.admission_id ?? null,
      department: voter?.department ?? null,
    };
  });
}

// transaction
async function fetchCandidatesForVoters(user_id: string) {
  const { data, error } = await supabase.rpc("get_candidates_for_voter", {
    p_voter_id: user_id
  });

  if (error) throw new Error(error.message);

  return data;
  // const { data: voterData, error: voterError } = await supabase
  //   .from("voters")
  //   .select("role, gender")
  //   .eq("voter_id", user_id)
  //   .maybeSingle();

  // if (voterError) throw new Error(voterError.message);

  // let query = supabase
  //   .from("candidates")
  //   .select(`
  //     candidate_id,
  //     category,
  //     description,
  //     imagepath,
  //     num,
  //     voters (
  //       name,
  //       admission_id,
  //       department
  //     )
  //   `);

  // if (voterData?.role !== "teacher") {
  //   query = query.eq("category", voterData?.gender === "male" ? "queen" : "king");
  // }

  // const { data: candidateData, error: candidateError } = await query;

  // if (candidateError) throw new Error(candidateError.message);

  // return candidateData;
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

  await redisClient.del("candidates:all");
}

// transaction
async function insertCandidate(voter_id: string) {
  const { error } = await supabase.rpc("insert_candidate", {
    p_voter_id: voter_id
  });

  if (error) throw new Error(error.message);

  await redisClient.del("candidates:all");
}

interface CandidateUpdate {
  name: string;
  admission_id: string;
  department: string;
  description: string;
  candidate_id: string;
}

// transaction
async function updateCandidate({ name, admission_id, department, description, candidate_id }: CandidateUpdate) {
  const { error } = await supabase.rpc("update_candidate", {
    p_candidate_id: candidate_id,
    p_name: name,
    p_admission_id: admission_id,
    p_department: department,
    p_description: description
  });
  if (error) throw new Error(error.message);

  await redisClient.del("candidates:all");
  
  // const { data, error: candidateError } = await supabase
  //   .from("candidates")
  //   .update({ description, imagepath: photo_url })
  //   .select("student_id")
  //   .eq("candidate_id", candidate_id)
  //   .maybeSingle();

  // if (candidateError) throw new Error(candidateError.message);

  // const { error: voterError } = await supabase
  //   .from("voters")
  //   .update({ name, admission_id, department })
  //   .eq("voter_id", data?.student_id);

  // if (voterError) throw new Error(voterError.message);
}

// transaction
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
  const photoUrl = `${baseUrl}?v=${Date.now()}`;

  const { data: updated, error: updateError } = await supabase
    .from("candidates")
    .update({ imagepath: photoUrl })
    .eq("candidate_id", candidate_id)
    .select()
    .single();
  
  if (updateError) throw new Error(`Failed to update candidate: ${updateError.message}`);
  console.log("Image uploaded successfully");

  await redisClient.del("candidates:all");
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

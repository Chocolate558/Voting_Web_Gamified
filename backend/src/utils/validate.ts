function validateAdmissionId(admission_id: string): boolean {
  return typeof admission_id == "string" && admission_id.trim() != "";
}

function validatePassword(password: string): boolean {
  return typeof password == "string" && password.length == 8;
}

export { validateAdmissionId, validatePassword };
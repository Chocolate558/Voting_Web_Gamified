const ADMISSION_ID_REGEX = /^\d{2}\/\d{5}$/;
const PASSWORD_REGEX = /^\d{8}$/;

function validateAdmissionId(admission_id: string): boolean {
  return typeof admission_id == "string" && ADMISSION_ID_REGEX.test(admission_id);
}

function validatePassword(password: string): boolean {
  return typeof password == "string" && PASSWORD_REGEX.test(password) && password.length == 8;
}

export { validateAdmissionId, validatePassword };
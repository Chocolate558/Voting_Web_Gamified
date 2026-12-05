import { Request, Response } from "express"
import { validateAdmissionId, validatePassword } from "../utils/validate";
import { serviceError, toHttpError, CODES, sendError } from "../utils/errorHandling";
import { loginProps } from "../types/auth.types";
import { authenticate } from "../services/auth.service";

async function issueSession(user_id: string, from_ceit: boolean) {
  const accessToken = await generateAccessToken({ user_id, from_ceit });
  const refreshToken = await generateRefreshToken({ user_id, from_ceit });
  return { accessToken, refreshToken };
}

async function loginFunction(req: Request, res: Response) {
  try {
    const { admission_id, password }: loginProps = req.body;

    if (!validateAdmissionId(admission_id) || !validatePassword(password)) {
      throw serviceError(CODES.INVALID_CREDENTIALS);
    }

    const { user_id, from_ceit } = await authenticate({ admission_id, password });
    const tokens = await issueSession(user_id, from_ceit);

    return res.status(200).json({ message: "Works" });
  } catch (error: any) {
    return sendError(res, error, "login");
  }
}

function logoutFunction(req: Request, res: Response) {
  try {

  } catch (error) {

  }
}

export { loginFunction, logoutFunction };
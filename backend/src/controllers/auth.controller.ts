import { Request, Response } from "express";
import { validateAdmissionId, validatePassword } from "../utils/validate";
import { serviceError, CODES, sendError } from "../utils/errorHandling";
import { loginProps, AuthedRequest } from "../types/auth.types";
import {
  authenticate,
  createSession,
  rotateRefreshToken,
  revokeSession,
  getUser,
} from "../services/auth.service";
import {
  setAuthCookies,
  clearAuthCookies,
  getRefreshTokenFromCookie,
} from "../utils/cookieHandling";

async function loginFunction(req: Request, res: Response) {
  try {
    const { admission_id, password }: loginProps = req.body ?? {};

    if (!validateAdmissionId(admission_id) || !validatePassword(password)) {
      throw serviceError(CODES.INVALID_CREDENTIALS);
    }

    const { user_id, role, has_voted, gender } = await authenticate({ admission_id, password });
    const { accessToken, refreshToken } = await createSession(user_id, role, has_voted, gender);

    setAuthCookies(res, accessToken, refreshToken);
    return res.status(200).json({ message: "User logged in successfully." });
  } catch (error: any) {
    console.log("error: ", error.message);
    return sendError(res, error, "loginFunction");
  }
}

async function logoutFunction(req: Request, res: Response) {
  const refreshToken = getRefreshTokenFromCookie(req);

  if (refreshToken) {
    try {
      await revokeSession(refreshToken);
    } catch (err: any) {
      console.error("revokeSession failed during logout:", err?.message ?? err);
    }
  }
  
  clearAuthCookies(res);
  return res.status(204).send();
}

async function refreshFunction(req: Request, res: Response) {
  try {
    console.log("Refreshing...");
    const refreshToken = getRefreshTokenFromCookie(req);
    if (!refreshToken) throw serviceError(CODES.INVALID_TOKEN);

    const {
      accessToken,
      refreshToken: newRefreshToken,
      ttlSeconds,
    } = await rotateRefreshToken(refreshToken);

    setAuthCookies(res, accessToken, newRefreshToken, ttlSeconds);
    console.log("Successfully refreshed.");
    return res.status(200).json({ message: "Refreshed successfully." });
  } catch (err: any) {
    const code = err?.code ?? err?.error;
    if (code === CODES.INVALID_REFRESH || code === CODES.INVALID_TOKEN) {
      clearAuthCookies(res);
    }
    return sendError(res, err, "refreshFunction");
  }
}

async function getMeFunction(req: AuthedRequest, res: Response) {
  try {
    const data = await getUser({ user_id: req.user?.user_id as string });

    // console.log("getMeFunction, data: ", data);
    return res.status(200).json({ user: {...data, sid: req.user?.sid} });
  } catch (err: any) {
    return sendError(res, err, "getMeFunction");
  }
}

export { loginFunction, logoutFunction, refreshFunction, getMeFunction };
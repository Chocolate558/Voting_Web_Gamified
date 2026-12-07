import { Request, Response } from "express";
import { validateAdmissionId, validatePassword } from "../utils/validate";
import { serviceError, CODES, sendError } from "../utils/errorHandling";
import { loginProps, AuthedRequest } from "../types/auth.types";
import {
  authenticate,
  createSession,
  rotateRefreshToken,
  revokeSession,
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

    const { user_id, role, can_vote } = await authenticate({ admission_id, password });
    const { accessToken, refreshToken } = await createSession(user_id, role, can_vote);

    setAuthCookies(res, accessToken, refreshToken);
    console.log("User logged in successfully.");
    return res.status(200).json({ message: "User logged in successfully." });
  } catch (error: any) {
    return sendError(res, error, "loginFunction");
  }
}

async function logoutFunction(req: Request, res: Response) {
  try {
    const refreshToken = getRefreshTokenFromCookie(req);

    // Idempotent: nothing to revoke, but still clear any stale cookies.
    if (!refreshToken) {
      clearAuthCookies(res);
      return res.status(204).send();
    }

    await revokeSession(refreshToken);
    clearAuthCookies(res);
    return res.status(204).send();
  } catch (err: any) {
    return sendError(res, err, "logoutFunction");
  }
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
    // Only wipe cookies when the token is *definitively* invalid. Transient
    // failures (e.g. Redis down) shouldn't force re-login.
    const code = err?.code ?? err?.error;
    if (code === CODES.INVALID_REFRESH || code === CODES.INVALID_TOKEN) {
      clearAuthCookies(res);
    }
    return sendError(res, err, "refreshFunction");
  }
}

async function getMeFunction(req: AuthedRequest, res: Response) {
  try {
    // req.user is guaranteed by requireAuth (populated by global authMiddleware).
    // In production, fetch fresh user data from the DB here instead of trusting
    // the JWT payload (role / can_vote may have changed since token issuance).
    return res.status(200).json({ user: req.user });
  } catch (err: any) {
    return sendError(res, err, "getMeFunction");
  }
}

export { loginFunction, logoutFunction, refreshFunction, getMeFunction };
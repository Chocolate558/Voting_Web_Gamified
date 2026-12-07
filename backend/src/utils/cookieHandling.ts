import { CookieOptions, Request, Response } from "express";

const isProduction = process.env.NODE_ENV === "production";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  // Optional: set only when cookies must be shared across subdomains,
  // e.g. COOKIE_DOMAIN=".example.com". Leave unset for same-origin.
  ...(process.env.COOKIE_DOMAIN && { domain: process.env.COOKIE_DOMAIN }),
};

const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: 15 * 60 * 1000,
};

const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
  refreshTtlSeconds?: number
) {
  // When rotating, align the cookie's maxAge with the server-side remaining TTL,
  // otherwise the browser keeps a token the server has already expired.
  const refreshOptions: CookieOptions =
    refreshTtlSeconds !== undefined
      ? { ...refreshCookieOptions, maxAge: refreshTtlSeconds * 1000 }
      : refreshCookieOptions;

  return res
    .cookie("access_token", accessToken, accessCookieOptions)
    .cookie("refresh_token", refreshToken, refreshOptions);
}

function clearAuthCookies(res: Response) {
  // Express's res.cookie converts maxAge → expires and overrides the value
  // set by clearCookie; strip it so the cookie is actually deleted.
  const stripMaxAge = ({ maxAge: _drop, ...rest }: CookieOptions) => rest;

  return res
    .clearCookie("access_token", stripMaxAge(accessCookieOptions))
    .clearCookie("refresh_token", stripMaxAge(refreshCookieOptions));
}

function getRefreshTokenFromCookie(req: Request): string | undefined {
  const token = req.cookies?.refresh_token;
  return typeof token === "string" && token.length > 0 ? token : undefined;
}

export { setAuthCookies, clearAuthCookies, getRefreshTokenFromCookie };
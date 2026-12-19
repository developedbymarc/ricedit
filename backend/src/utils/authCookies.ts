import type { Response } from "express";
import { stringifySetCookie } from "cookie";
import { Environment } from "../configuration/Environment.ts";

const cookieOptions = {
  httpOnly: true,
  secure: Environment.nodeEnv === "production",
  sameSite: Environment.nodeEnv === "production" ? ("none" as const) : ("lax" as const),
  path: "/",
};

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
): void {
  res.appendHeader(
    "Set-Cookie",
    stringifySetCookie({
      name: "accessToken",
      value: accessToken,
      ...cookieOptions,
      maxAge: Environment.accessTokenTtlSeconds,
    }),
  );
  res.appendHeader(
    "Set-Cookie",
    stringifySetCookie({
      name: "refreshToken",
      value: refreshToken,
      ...cookieOptions,
      maxAge: Environment.refreshTokenTtlSeconds,
    }),
  );
}

export function clearAuthCookies(res: Response): void {
  for (const name of ["accessToken", "refreshToken"]) {
    res.appendHeader(
      "Set-Cookie",
      stringifySetCookie({
        name,
        value: "",
        ...cookieOptions,
        expires: new Date(0),
        maxAge: 0,
      }),
    );
  }
}

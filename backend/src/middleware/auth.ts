import type { NextFunction, Request, Response } from "express";
import { parseCookie } from "cookie";
import { AccessTokenService } from "../services/application_services/AccessTokenService.ts";
import { Environment } from "../configuration/Environment.ts";
import { prisma } from "../configuration/Database.ts";
import { actionFailure } from "../utils/actionResult.ts";

const accessTokens = new AccessTokenService(
  Environment.accessTokenSecret,
  Environment.accessTokenTtlSeconds,
);

export async function decodeJwt(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = parseCookie(req.headers.cookie ?? "").accessToken;
  if (!token) {
    next();
    return;
  }

  let claims;
  try {
    claims = accessTokens.verify(token);
  } catch {
    next();
    return;
  }

  const record = await prisma.accessToken.findUnique({
    where: { jti: claims.jti },
    include: { user: true },
  });
  if (
    record &&
    record.userId === claims.sub &&
    record.revokedAt === null &&
    record.expiresAt.getTime() > Date.now()
  ) {
    req.user = {
      id: record.user.id,
      userName: record.user.userName,
      email: record.user.email,
      bio: record.user.bio,
    };
    req.auth = {
      accessTokenId: record.jti,
      tokenFamilyId: record.familyId,
    };
  }
  next();
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json(actionFailure("Unauthorized"));
    return;
  }
  next();
}

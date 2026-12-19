import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export type VerifiedAccessToken = {
  sub: string;
  jti: string;
  iat: number;
  exp: number;
};

export type IssuedAccessToken = {
  token: string;
  jti: string;
  expiresAt: Date;
};

export class AccessTokenService {
  private readonly secret: string;
  private readonly ttlSeconds: number;

  constructor(secret: string, ttlSeconds: number) {
    this.secret = secret;
    this.ttlSeconds = ttlSeconds;
  }

  issue(userId: string): IssuedAccessToken {
    if (!userId) {
      throw new TypeError("userId must not be empty");
    }

    const jti = randomUUID();
    const now = Math.floor(Date.now() / 1000);
    const exp = now + this.ttlSeconds;
    return {
      token: jwt.sign({ iat: now }, this.secret, {
        algorithm: "HS256",
        subject: userId,
        jwtid: jti,
        expiresIn: this.ttlSeconds,
      }),
      jti,
      expiresAt: new Date(exp * 1000),
    };
  }

  verify(token: string): VerifiedAccessToken {
    const payload = jwt.verify(token, this.secret, { algorithms: ["HS256"] });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      typeof payload.jti !== "string" ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number"
    ) {
      throw new jwt.JsonWebTokenError("Access token has invalid claims");
    }

    return {
      sub: payload.sub,
      jti: payload.jti,
      iat: payload.iat,
      exp: payload.exp,
    };
  }
}

import { createHmac, randomBytes } from "node:crypto";

export type IssuedRefreshToken = {
  token: string;
  tokenHash: string;
};

export class RefreshTokenService {
  private readonly hmacSecret: string;

  constructor(hmacSecret: string) {
    this.hmacSecret = hmacSecret;
  }

  issue(): IssuedRefreshToken {
    const token = randomBytes(32).toString("base64url");
    return { token, tokenHash: this.hash(token) };
  }

  hash(token: string): string {
    return createHmac("sha256", this.hmacSecret).update(token).digest("hex");
  }
}

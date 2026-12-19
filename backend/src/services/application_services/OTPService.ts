import { createHmac, randomInt } from "node:crypto";

export type IssuedOtp = {
  token: string;
  tokenHash: string;
};

const OTP_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const OTP_LENGTH = 6;

export class OTPService {
  private readonly hmacSecret: string;

  constructor(hmacSecret: string) {
    this.hmacSecret = hmacSecret;
  }

  issue(): IssuedOtp {
    let token = "";
    for (let index = 0; index < OTP_LENGTH; index += 1) {
      token += OTP_ALPHABET[randomInt(OTP_ALPHABET.length)];
    }

    return { token, tokenHash: this.hash(token) };
  }

  hash(token: string): string {
    return createHmac("sha256", this.hmacSecret).update(token).digest("hex");
  }
}

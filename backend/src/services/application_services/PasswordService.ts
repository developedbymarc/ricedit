import {
  randomBytes,
  scrypt as callbackScrypt,
  timingSafeEqual,
} from "node:crypto";

const KEY_LENGTH = 64;

function scrypt(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    callbackScrypt(password, salt, KEY_LENGTH, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const key = await scrypt(password, salt);
    return `scrypt$${salt}$${key.toString("hex")}`;
  }

  async verify(password: string, storedHash: string): Promise<boolean> {
    const [algorithm, salt, keyHex] = storedHash.split("$");
    if (algorithm !== "scrypt" || !salt || !keyHex || !/^[a-f\d]{128}$/i.test(keyHex)) {
      return false;
    }

    const expected = Buffer.from(keyHex, "hex");
    const actual = await scrypt(password, salt);
    return timingSafeEqual(actual, expected);
  }
}

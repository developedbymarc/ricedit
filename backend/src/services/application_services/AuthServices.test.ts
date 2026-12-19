import assert from "node:assert/strict";
import { test } from "node:test";
import { AccessTokenService } from "./AccessTokenService.ts";
import { OTPService } from "./OTPService.ts";
import { PasswordService } from "./PasswordService.ts";

test("OTPService issues a six-character uppercase alphanumeric code and keyed hash", () => {
  const service = new OTPService("test-secret");
  const { token, tokenHash } = service.issue();

  assert.match(token, /^[A-Z0-9]{6}$/);
  assert.match(tokenHash, /^[a-f\d]{64}$/);
  assert.equal(tokenHash, service.hash(token));
  assert.notEqual(tokenHash, new OTPService("other-secret").hash(token));
});

test("access tokens carry a verifiable persistent token ID", () => {
  const service = new AccessTokenService("access-token-test-secret", 60);
  const issued = service.issue("user-id");
  const verified = service.verify(issued.token);

  assert.equal(verified.sub, "user-id");
  assert.equal(verified.jti, issued.jti);
  assert.equal(verified.exp * 1000, issued.expiresAt.getTime());
});

test("password hashes verify without storing the original password", async () => {
  const service = new PasswordService();
  const hash = await service.hash("long-enough-password");

  assert.notEqual(hash, "long-enough-password");
  assert.equal(await service.verify("long-enough-password", hash), true);
  assert.equal(await service.verify("wrong-password", hash), false);
});

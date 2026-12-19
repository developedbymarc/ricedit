import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { validateSchema } from "./validateSchema.ts";

test("validateSchema rejects unknown fields on strict schemas", () => {
  let statusCode = 0;
  let responseBody: unknown;
  let continued = false;
  const req = { body: { email: "person@example.com", role: "admin" } } as Request;
  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      responseBody = body;
      return this;
    },
  } as Response;
  const next = (() => {
    continued = true;
  }) as NextFunction;

  validateSchema(z.strictObject({ email: z.email() }))(req, res, next);

  assert.equal(statusCode, 400);
  assert.equal(continued, false);
  assert.deepEqual(responseBody, {
    success: false,
    error: "Invalid request body",
    issues: [{ path: [], message: 'Unrecognized key: "role"' }],
  });
});

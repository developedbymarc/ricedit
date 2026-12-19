import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { actionFailure } from "../utils/actionResult.ts";

export function validateSchema<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        ...actionFailure("Invalid request body"),
        issues: result.error.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        })),
      });
      return;
    }

    req.body = result.data;
    next();
  };
}


import type { RequestHandler } from "express";
import { z } from "zod";

export function validateBody(
  schema: z.ZodType
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const error = new Error(
        "Request validation failed"
      ) as Error & {
        statusCode: number;
        details: unknown;
      };

      error.statusCode = 400;

      error.details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return next(error);
    }

    req.body = result.data;

    next();
  };
}

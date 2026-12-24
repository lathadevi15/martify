
import type {
  Request,
  Response,
  NextFunction,
} from "express";

interface AppError extends Error {
  statusCode?: number;
  details?: unknown;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error(err);

  const statusCode = err.statusCode ?? 500;

  res.status(statusCode).json({
    success: false,

    message:
      statusCode === 500
        ? "Internal server error"
        : err.message,

    ...(err.details !== undefined && {
      errors: err.details,
    }),
  });
}

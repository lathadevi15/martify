import type {
  Request,
  Response,
  NextFunction,
} from "express";

export function notFound(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  ) as Error & { statusCode: number };

  error.statusCode = 404;

  next(error);
}
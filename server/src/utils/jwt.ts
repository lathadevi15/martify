import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AccessTokenPayload, UserRole } from "../types/auth.js";

interface TokenUser {
  id: number;
  role: UserRole;
}

/**
 * Generates a signed JWT access token for a user.
 */
export function generateAccessToken(user: TokenUser): string {
  return jwt.sign(
    { role: user.role },
    env.JWT_ACCESS_SECRET,
    {
      subject: String(user.id),
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
}

/**
 * Verifies a JWT access token and returns its payload.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

  if (
    typeof decoded === "string" ||
    typeof decoded.sub !== "string" ||
    !["admin", "customer"].includes(decoded.role as string)
  ) {
    throw new Error("Invalid access token payload");
  }

  return {
    sub: decoded.sub,
    role: decoded.role as UserRole,
  };
}
import { createHash, randomBytes } from "node:crypto";

export const REFRESH_TOKEN_DAYS = 7;

/**
 * Generates a cryptographically secure random refresh token.
 */
export function generateRefreshToken(): string {
  return randomBytes(64).toString("hex");
}

/**
 * Converts a refresh token into its SHA-256 hash.
 */
export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Calculates the refresh token expiry date.
 */
export function getRefreshTokenExpiry(): Date {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + REFRESH_TOKEN_DAYS);
  return expiry;
}
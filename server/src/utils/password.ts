
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password using bcrypt.
 */
export async function hashPassword(
  password: string
): Promise<string> {
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password cannot exceed 72 bytes");
  }

  const hashedPassword = await bcrypt.hash(
    password,
    SALT_ROUNDS
  );

  return hashedPassword;
}

/**
 * Compares a plain-text password with a stored bcrypt hash.
 */
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  if (Buffer.byteLength(password, "utf8") > 72) {
    return false;
  }

  return bcrypt.compare(password, hashedPassword);
}

import {
  createCustomer,
  findUserByEmail,
   createRefreshToken,
  rotateRefreshToken,
  findUserById,
  revokeRefreshToken,
  type AuthUser,
} from "./auth.repository.js";

import { hashPassword, comparePassword } from "../../utils/password.js";
import { generateAccessToken } from "../../utils/jwt.js";
import type { UserRole } from "../../types/auth.js";
import {
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
} from "../../utils/refreshToken.js";

interface AuthInput {
  name?: string;
  email: string;
  password: string;
}

interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}
interface AuthResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export class AuthServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

/**
 * Converts a database user into a safe user object.
 * Password hashes must never be sent to the frontend.
 */
function toSafeUser(user: {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
async function createSession(user: AuthUser): Promise<AuthResult> {
  const accessToken = generateAccessToken({
    id: user.id,
    role: user.role,
  });

  const refreshToken = generateRefreshToken();

  const tokenHash = hashRefreshToken(refreshToken);

  await createRefreshToken(
    user.id,
    tokenHash,
    getRefreshTokenExpiry()
  );

  return {
    user: toSafeUser(user),
    accessToken,
    refreshToken,
  };
}
/**
 * Registers a new customer account.
 */
export async function registerCustomer(
  input: AuthInput
): Promise<AuthResult> {
  const name = input.name?.trim() ?? "";
  const email = input.email.trim().toLowerCase();

  if (!name || !email || !input.password) {
    throw new AuthServiceError("Name, email and password are required", 400);
  }

  if (Buffer.byteLength(input.password, "utf8") > 72) {
    throw new AuthServiceError("Password cannot exceed 72 bytes", 400);
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AuthServiceError("Email is already registered", 409);
  }

  const passwordHash = await hashPassword(input.password);

 let newUser: AuthUser;

  try {
    newUser = await createCustomer(name, email, passwordHash);
  } catch (error) {
    // The database UNIQUE constraint also protects against
    // two simultaneous registrations using the same email.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      throw new AuthServiceError("Email is already registered", 409);
    }

    throw error;
  }
return createSession(newUser);
}

/**
 * Logs in an admin or customer.
 */
export async function loginUser(
  input: AuthInput
): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();

  if (!email || !input.password) {
    throw new AuthServiceError("Email and password are required", 400);
  }

  const user = await findUserByEmail(email);

  if (!user) {
    throw new AuthServiceError("Invalid email or password", 401);
  }

  const passwordMatches = await comparePassword(
    input.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new AuthServiceError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AuthServiceError("Your account is inactive", 403);
  }

return createSession(user);
}


export async function refreshUserSession(
  oldRefreshToken: string
): Promise<AuthResult | null> {
  const oldTokenHash = hashRefreshToken(oldRefreshToken);

  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);

  const user = await rotateRefreshToken(
    oldTokenHash,
    newTokenHash,
    getRefreshTokenExpiry()
  );

  if (!user) {
    return null;
  }

  const accessToken = generateAccessToken({
    id: user.id,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken: newRefreshToken,
  };
}

export async function logoutUser(
  refreshToken: string | undefined
): Promise<void> {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashRefreshToken(refreshToken);

  await revokeRefreshToken(tokenHash);
}

/**
 * Retrieves the currently authenticated user's profile.
 */
export async function getCurrentUser(userId: number): Promise<SafeUser> {
  const user = await findUserById(userId);

  if (!user) {
    throw new AuthServiceError("User account not found", 401);
  }

  if (!user.isActive) {
    throw new AuthServiceError("Your account is inactive", 403);
  }

  return toSafeUser(user);
}
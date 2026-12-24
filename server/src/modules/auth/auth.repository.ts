import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "../../config/database.js";
import type { UserRole } from "../../types/auth.js";


export interface AuthUser {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

interface AuthUserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: number;
  createdAt: Date;
}

interface RefreshTokenUserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: number;
}

const USER_SELECT_QUERY = `
  SELECT
    u.id,
    u.name,
    u.email,
    u.password_hash AS passwordHash,
    r.name AS role,
    u.is_active AS isActive,
    u.created_at AS createdAt
  FROM users u
  INNER JOIN roles r ON u.role_id = r.id
`;

/**
 * Finds a user by email.
 */
export async function findUserByEmail(
  email: string
): Promise<AuthUser | null> {
  const [rows] = await pool.execute<AuthUserRow[]>(
    `${USER_SELECT_QUERY} WHERE u.email = ? LIMIT 1`,
    [email]
  );

  if (rows.length === 0) {
    return null;
  }

 const user = rows[0];

if (!user) {
  return null;
}

  return {
    ...user,
    isActive: Boolean(user.isActive),
  };
}

/**
 * Finds a user by ID.
 */
export async function findUserById(
  id: number
): Promise<AuthUser | null> {
  const [rows] = await pool.execute<AuthUserRow[]>(
    `${USER_SELECT_QUERY} WHERE u.id = ? LIMIT 1`,
    [id]
  );

  if (rows.length === 0) {
    return null;
  }

 const user = rows[0];

if (!user) {
  return null;
}

  return {
    ...user,
    isActive: Boolean(user.isActive),
  };
}

/**
 * Creates a customer account.
 */
export async function createCustomer(
  name: string,
  email: string,
  passwordHash: string
): Promise<AuthUser> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO users (role_id, name, email, password_hash)
      SELECT id, ?, ?, ?
      FROM roles
      WHERE name = 'customer'
    `,
    [name, email, passwordHash]
  );

  if (result.affectedRows !== 1) {
    throw new Error("Customer role not found. Cannot create account.");
  }

  const newUser = await findUserById(result.insertId);

  if (!newUser) {
    throw new Error("Customer was created but could not be retrieved.");
  }

  return newUser;
}

export async function createRefreshToken(
  userId: number,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  await pool.execute(
    `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES (?, ?, ?)
    `,
    [userId, tokenHash, expiresAt]
  );
}

export async function revokeRefreshToken(
  tokenHash: string
): Promise<void> {
  await pool.execute(
    `
      UPDATE refresh_tokens
      SET revoked_at = CURRENT_TIMESTAMP
      WHERE token_hash = ?
        AND revoked_at IS NULL
    `,
    [tokenHash]
  );
}

export async function rotateRefreshToken(
  oldTokenHash: string,
  newTokenHash: string,
  newExpiresAt: Date
): Promise<{
  id: number;
  name: string;
  email: string;
  role: UserRole;
} | null> {
  const connection: PoolConnection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute<RefreshTokenUserRow[]>(
      `
        SELECT
          u.id,
          u.name,
          u.email,
          r.name AS role,
          u.is_active AS isActive
        FROM refresh_tokens rt
        INNER JOIN users u ON rt.user_id = u.id
        INNER JOIN roles r ON u.role_id = r.id
        WHERE rt.token_hash = ?
          AND rt.revoked_at IS NULL
          AND rt.expires_at > CURRENT_TIMESTAMP
        FOR UPDATE
      `,
      [oldTokenHash]
    );

    const user = rows[0];

    if (!user || !user.isActive) {
      await connection.rollback();
      return null;
    }

    const [revokeResult] = await connection.execute<ResultSetHeader>(
      `
        UPDATE refresh_tokens
        SET revoked_at = CURRENT_TIMESTAMP
        WHERE token_hash = ?
          AND revoked_at IS NULL
      `,
      [oldTokenHash]
    );

    if (revokeResult.affectedRows !== 1) {
      await connection.rollback();
      return null;
    }

    await connection.execute(
      `
        INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
        VALUES (?, ?, ?)
      `,
      [user.id, newTokenHash, newExpiresAt]
    );

    await connection.commit();

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
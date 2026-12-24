import "dotenv/config";
import { z } from "zod";
import { pool } from "../../src/config/database.js";
import { hashPassword } from "../../src/utils/password.js";

const adminSchema = z.object({
  ADMIN_NAME: z.string().trim().min(2).max(100),
  ADMIN_EMAIL: z.string().trim().email().max(254),
  ADMIN_PASSWORD: z
    .string()
    .min(12, "Admin password must contain at least 12 characters")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Admin password cannot exceed 72 bytes"
    ),
});

async function createAdmin(): Promise<void> {
  const parsed = adminSchema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(
      `Invalid admin configuration: ${z.treeifyError(parsed.error)}`
    );
  }

  const name = parsed.data.ADMIN_NAME;
  const email = parsed.data.ADMIN_EMAIL.trim().toLowerCase();
  const password = parsed.data.ADMIN_PASSWORD;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Check whether this email already exists.
    const [existingUsers] = await connection.execute<any[]>(
      `
        SELECT
          u.id,
          r.name AS role
        FROM users u
        INNER JOIN roles r ON u.role_id = r.id
        WHERE u.email = ?
        LIMIT 1
        FOR UPDATE
      `,
      [email]
    );

    if (existingUsers.length > 0) {
      const existingUser = existingUsers[0];

      await connection.rollback();

      if (existingUser.role === "admin") {
        console.log("Admin account already exists. No changes made.");
        return;
      }

      throw new Error(
        "This email already belongs to a non-admin account. Choose another email."
      );
    }

    // Find the admin role.
    const [roles] = await connection.execute<any[]>(
      `SELECT id FROM roles WHERE name = 'admin' LIMIT 1`
    );

    if (roles.length === 0) {
      throw new Error(
        "Admin role not found. Check the roles table before seeding."
      );
    }

    // Hash the admin password.
    const passwordHash = await hashPassword(password);

    // Create the admin account.
    const [result] = await connection.execute(
      `
        INSERT INTO users (
          role_id,
          name,
          email,
          password_hash,
          is_active
        )
        VALUES (?, ?, ?, ?, TRUE)
      `,
      [roles[0].id, name, email, passwordHash]
    );

    await connection.commit();

    console.log("Admin account created successfully.");
    console.log(`Admin ID: ${(result as { insertId: number }).insertId}`);
    console.log(`Admin email: ${email}`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

createAdmin()
  .catch((error: unknown) => {
    console.error("Admin seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
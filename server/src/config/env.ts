
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  CLIENT_URL: z.string().url(),

  DB_HOST: z.string().default("localhost"),

  DB_PORT: z.coerce.number().int().positive().default(3306),

  DB_USER: z.string().default("root"),

  DB_PASSWORD: z.string().default(""),

  DB_NAME: z.string().default("martify"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment configuration:",
    z.treeifyError(parsedEnv.error)
  );

  process.exit(1);
}

export const env = parsedEnv.data;

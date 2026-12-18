
import "dotenv/config";

import app from "./app.js";
import { env } from "./config/env.js";
import { testDatabaseConnection, pool } from "./config/database.js";

async function startServer(): Promise<void> {
  try {
    await testDatabaseConnection();

    const server = app.listen(env.PORT, () => {
      console.log(
        `Martify API running at http://localhost:${env.PORT}`
      );
    });

    const shutdown = async () => {
      console.log("Shutting down Martify server...");

      server.close(async () => {
        await pool.end();
        console.log("Database connections closed.");
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start Martify:", error);
    await pool.end();
    process.exit(1);
  }
}

startServer();

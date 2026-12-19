/** Process entry point: starts the Express app on the configured port (npm run dev / npm start). */ 
import app from "./app";
import { env } from "./config/env";
import { pool } from "./config/database";

async function startServer() {
  // Verify database connectivity when the server starts.
  await pool.query("SELECT 1");

  app.listen(env.port, () => {
    console.log(`ROYAL STRIKE-X API listening on port ${env.port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start API:", error instanceof Error ? error.message : error);
  process.exit(1);
});

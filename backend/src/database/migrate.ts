/** Migration runner: applies database/migrations/*.sql in file order and records them in schema_migrations (npm run migrate). */ 
import { pool } from "../config/database";
import { applySqlFiles, repoPath } from "./sql-runner";

/**
 * Applies pending migrations from database/migrations (repo root), each in its
 * own transaction, tracked in the schema_migrations table.
 */
async function main(): Promise<void> {
  const migrationsDir = repoPath("database", "migrations");
  console.log("Applying migrations...");
  await applySqlFiles(pool, migrationsDir, { trackingTable: "schema_migrations" });
  console.log("Migrations up to date.");
}

main()
  .then(async () => {
    await pool.end();
  })
  .catch(async (error: unknown) => {
    console.error("Migration failed:", error instanceof Error ? error.message : error);
    await pool.end();
    process.exitCode = 1;
  });

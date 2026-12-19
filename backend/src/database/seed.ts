/** Seed runner: applies database/seeds/*.sql idempotently for development demo data (npm run seed). */ 
import { pool } from "../config/database";
import { applySqlFiles, repoPath } from "./sql-runner";

/**
 * Applies development seed files from database/seeds (repo root). Seeds are
 * written to be idempotent (ON CONFLICT / NOT EXISTS guards), so re-running is
 * safe. Never run seeds against a production database.
 */
async function main(): Promise<void> {
  const seedsDir = repoPath("database", "seeds");
  console.log("Applying development seeds...");
  await applySqlFiles(pool, seedsDir, { trackingTable: "schema_seeds" });
  console.log("Seeds applied.");
}

main()
  .then(async () => {
    await pool.end();
  })
  .catch(async (error: unknown) => {
    console.error("Seeding failed:", error instanceof Error ? error.message : error);
    await pool.end();
    process.exitCode = 1;
  });

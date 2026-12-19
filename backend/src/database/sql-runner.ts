/** Shared file-reading/execution helper used by the migrate and seed runners. */ 
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";

interface ApplyOptions {
  /** Marker table used to record applied files, e.g. schema_migrations. */
  trackingTable: string;
}

/**
 * Applies every `.sql` file in `directory` (sorted by filename) exactly once,
 * each inside its own transaction. Already-applied files are skipped via the
 * tracking table.
 */
export async function applySqlFiles(
  pool: Pool,
  directory: string,
  options: ApplyOptions
): Promise<void> {
  const { trackingTable } = options;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${trackingTable} (
      name       VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const applied = new Set(
    (
      await pool.query<{ name: string }>(`SELECT name FROM ${trackingTable}`)
    ).rows.map((row) => row.name)
  );

  const files = readdirSync(directory).filter((file) => file.endsWith(".sql")).sort();

  if (files.length === 0) {
    console.log(`No .sql files found in ${directory}`);
    return;
  }

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`=  ${file} (already applied)`);
      continue;
    }

    const sql = readFileSync(join(directory, file), "utf8");
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query(`INSERT INTO ${trackingTable} (name) VALUES ($1)`, [file]);
      await client.query("COMMIT");
      console.log(`+  ${file} applied`);
    } catch (error) {
      await client.query("ROLLBACK");
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to apply ${file}: ${message}`);
    } finally {
      client.release();
    }
  }
}

/** Resolves a directory relative to the repo root (the backend runs from backend/). */
export function repoPath(...segments: string[]): string {
  return join(process.cwd(), "..", ...segments);
}

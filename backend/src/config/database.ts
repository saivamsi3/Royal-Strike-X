/** PostgreSQL connection pool (pg). Every SQL query in the app goes through this pool; queries are always parameterized. */ 
import { Pool } from "pg";
import { env } from "./env";

export const pool = new Pool({
  host: env.dbHost,
  port: env.dbPort,
  database: env.dbName,
  user: env.dbUser,
  password: env.dbPassword,
  ssl: env.dbSsl ? { rejectUnauthorized: true } : false,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000
});

pool.on("error", (error) => {
  // Do not log connection strings or credentials.
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

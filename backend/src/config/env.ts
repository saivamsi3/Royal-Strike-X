/** Reads backend/.env into one typed config object and validates it at startup (in production: JWT_SECRET must be long, Razorpay keys must not be placeholders). */ 
import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:4200",
  dbHost: process.env.DB_HOST ?? "localhost",
  dbPort: Number(process.env.DB_PORT ?? 5432),
  dbName: process.env.DB_NAME ?? "royal_strike_x",
  dbUser: process.env.DB_USER ?? "postgres",
  dbPassword: process.env.DB_PASSWORD ?? "",
  dbSsl: process.env.DB_SSL === "true",
  jwtSecret: process.env.JWT_SECRET ?? "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
  razorpayCurrency: process.env.RAZORPAY_CURRENCY ?? "INR",
  smtpHost: process.env.SMTP_HOST ?? "",
  smtpPort: Number(process.env.SMTP_PORT ?? 587),
  smtpUser: process.env.SMTP_USER ?? "",
  smtpPassword: process.env.SMTP_PASSWORD ?? "",
  mailFrom: process.env.MAIL_FROM ?? "ROYAL STRIKE-X <no-reply@royalstrihex.dev>"
};

// Startup validation of secrets that are mandatory in production.
if (env.nodeEnv === "production" && !env.jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
}
if (env.nodeEnv === "production" && env.jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production.");
}
// Razorpay placeholders disable the gateway locally; production must not run
// with them because the placeholder secret would let anyone forge signatures.
if (
  env.nodeEnv === "production" &&
  env.razorpayKeyId.includes("REPLACE")
) {
  throw new Error("RAZORPAY_KEY_ID must be replaced with real test/live keys in production.");
}

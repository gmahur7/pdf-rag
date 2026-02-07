import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { Pool } from "pg";

if (
  process.env.NODE_ENV !== "production" &&
  !process.env.NODE_TLS_REJECT_UNAUTHORIZED
) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL environment variable is not set. Please check your .env file.",
  );
}

let connectionString = `${process.env.DATABASE_URL}`;

try {
  const url = new URL(connectionString);
  // Add or update SSL mode in connection string for development
  if (process.env.NODE_ENV !== "production") {
    url.searchParams.set("sslmode", "require");
    connectionString = url.toString();
  }
} catch {
  // If not a valid URL format, use connection string as-is
  // SSL will be configured via Pool options
}

const pool = new Pool({
  connectionString,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: true }
      : { rejectUnauthorized: false }, // Accept self-signed certificates (for development)
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
  adapter,
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "error", "warn"]
      : ["error"],
});

export { prisma };

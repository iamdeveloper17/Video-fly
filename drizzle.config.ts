import { config } from "dotenv";
import type { Config } from "drizzle-kit";

// .env.local load karo (Next.js convention)
config({ path: ".env.local" });

export default {
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} as Config;
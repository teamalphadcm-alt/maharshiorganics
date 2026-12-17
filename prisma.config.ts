import { config as loadEnv } from "dotenv";

// Prisma CLI reads only .env by default. Load .env.local first (values already set are not overridden).
loadEnv({ path: ".env.local" });
loadEnv();
import { defineConfig } from "prisma/config";

// Migrations use the DIRECT (non-pooled) Neon URL; the app uses the pooled URL at runtime.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/maharshi",
  },
});

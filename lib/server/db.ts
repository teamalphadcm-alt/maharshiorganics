import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { requireEnv } from "@/lib/server/env";

/**
 * One Prisma client per server instance, using Neon's serverless driver adapter
 * (pooled connection string in DATABASE_URL). Created lazily so builds never need a database.
 */
const globalForPrisma = globalThis as unknown as { __prisma?: PrismaClient };

function client(): PrismaClient {
  if (!globalForPrisma.__prisma) {
    const adapter = new PrismaNeon({ connectionString: requireEnv("DATABASE_URL") });
    globalForPrisma.__prisma = new PrismaClient({ adapter });
  }
  return globalForPrisma.__prisma;
}

/** Use `db.user.findMany()` etc. Resolves the client on first use. */
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const c = client() as unknown as Record<string | symbol, unknown>;
    const value = c[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(c) : value;
  },
});

export type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];

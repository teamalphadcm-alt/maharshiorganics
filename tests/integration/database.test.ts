import { describe, expect, it } from "vitest";

/**
 * Integration smoke test. Runs only when DATABASE_URL points at a real Postgres (for example a Neon
 * development branch). Skipped otherwise, so unit tests run without credentials.
 * Covers: the Prisma client connects and the schema is migrated.
 */
const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("database connectivity", () => {
  it("connects and can read the schema", async () => {
    const { db } = await import("@/lib/server/db");
    const rows = await db.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    expect(rows[0].ok).toBe(1);
    const count = await db.order.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });
});

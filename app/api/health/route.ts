import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";

export const dynamic = "force-dynamic";

/** Only presence is reported. Values are never returned. */
const REQUIRED_ENV = ["DATABASE_URL", "DIRECT_URL", "JWT_SECRET", "NEXT_PUBLIC_SITE_URL"] as const;

type Check = { ok: boolean; error?: string };

async function checkDatabase(): Promise<Check> {
  try {
    await db.$queryRaw`SELECT 1`;
    return { ok: true };
  } catch {
    return { ok: false, error: "query failed" };
  }
}

export async function GET() {
  const env = Object.fromEntries(REQUIRED_ENV.map((k) => [k, Boolean(process.env[k])])) as Record<(typeof REQUIRED_ENV)[number], boolean>;
  const database = await checkDatabase();
  const ok = Object.values(env).every(Boolean) && database.ok;

  return NextResponse.json(
    { status: ok ? "ok" : "error", env, database, checkedAt: new Date().toISOString() },
    { status: ok ? 200 : 500, headers: { "Cache-Control": "no-store" } },
  );
}

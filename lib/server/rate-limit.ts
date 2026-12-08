import "server-only";
import { db } from "@/lib/server/db";
import { errors } from "@/lib/server/http";

/**
 * Fixed-window rate limit stored in Postgres, so it holds across serverless instances.
 * A single atomic upsert both counts the hit and resets an expired window, so concurrent
 * requests cannot slip past the limit. Throws 429 with Retry-After when over the limit.
 */
export async function consumeRateLimit(key: string, limit: number, windowSec: number): Promise<void> {
  const rows = await db.$queryRaw<{ count: number; windowStart: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "windowStart")
    VALUES (${key}, 1, now())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSec})
                     THEN 1 ELSE "RateLimit"."count" + 1 END,
      "windowStart" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSec})
                           THEN now() ELSE "RateLimit"."windowStart" END
    RETURNING "count", "windowStart"`;

  const row = rows[0];
  if (row.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((new Date(row.windowStart).getTime() + windowSec * 1000 - Date.now()) / 1000));
    throw errors.tooMany(undefined, retryAfter);
  }
}

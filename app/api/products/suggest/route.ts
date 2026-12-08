import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { z } from "zod";

const schema = z.object({ q: z.string().trim().min(1).max(60) });

/** Search-as-you-type suggestions: up to 6 active product names and slugs. */
export const GET = route(async (req) => {
  const { q } = readQuery(req, schema);
  const items = await db.product.findMany({
    where: { status: "ACTIVE", deletedAt: null, name: { contains: q, mode: "insensitive" } },
    select: { name: true, slug: true },
    orderBy: [{ isBestseller: "desc" }, { name: "asc" }],
    take: 6,
  });
  return ok({ items });
});

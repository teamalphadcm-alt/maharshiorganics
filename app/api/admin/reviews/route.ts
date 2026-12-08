import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";

/** Moderation queue. Defaults to reviews waiting for approval, most reported first. */
export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(
    req,
    z.object({ status: z.enum(["PENDING", "APPROVED", "REJECTED"]).default("PENDING"), page: z.coerce.number().int().min(1).default(1) }),
  );
  const reviews = await db.review.findMany({
    where: { status: q.status },
    orderBy: [{ reportCount: "desc" }, { createdAt: "desc" }],
    skip: (q.page - 1) * 25,
    take: 25,
    include: { product: { select: { name: true, slug: true } }, user: { select: { name: true, email: true } } },
  });
  return ok({ reviews });
});

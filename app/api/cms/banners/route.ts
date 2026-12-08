import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";

/** Live banners for a placement: active, and inside the start and end window when one is set. */
export const GET = route(async (req) => {
  const { placement } = readQuery(req, z.object({ placement: z.string().trim().min(1).max(60).default("home-hero") }));
  const now = new Date();
  const banners = await db.banner.findMany({
    where: {
      placement,
      isActive: true,
      AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
    },
    orderBy: { sortOrder: "asc" },
    take: 20,
  });
  return ok({ banners });
});

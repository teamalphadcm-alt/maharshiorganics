import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";

/** Only testimonials an admin has approved are published. Real customer quotes only. */
export const GET = route(async () => {
  const testimonials = await db.testimonial.findMany({
    where: { isApproved: true },
    orderBy: { sortOrder: "asc" },
    take: 24,
    select: { id: true, quote: true, authorName: true, authorPlace: true },
  });
  return ok({ testimonials });
});

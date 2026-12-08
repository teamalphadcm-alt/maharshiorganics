import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { z } from "zod";

export const GET = route(async (req) => {
  const q = readQuery(req, z.object({ page: z.coerce.number().int().min(1).default(1) }));
  const posts = await db.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
    skip: (q.page - 1) * 12,
    take: 12,
    select: { slug: true, title: true, excerpt: true, coverUrl: true, publishedAt: true },
  });
  return ok({ posts });
});

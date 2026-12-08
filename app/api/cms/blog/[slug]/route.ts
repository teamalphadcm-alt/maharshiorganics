import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";

export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const post = await db.blogPost.findFirst({ where: { slug, isPublished: true } });
  if (!post) throw errors.notFound("Article");
  return ok({ post });
});

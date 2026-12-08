import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";

export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const page = await db.cmsPage.findUnique({ where: { slug } });
  if (!page) throw errors.notFound("Page");
  return ok({ page });
});

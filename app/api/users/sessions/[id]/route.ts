import { db } from "@/lib/server/db";
import { route, noContent, assertSameOrigin, errors } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";

export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const result = await db.userSession.updateMany({
    where: { id, userId: auth.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (result.count === 0) throw errors.notFound("Session");
  return noContent();
});

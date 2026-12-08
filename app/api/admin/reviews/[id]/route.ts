import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { reviewModerationSchema } from "@/lib/validators/content";

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("STAFF");
  const { id } = await ctx.params;
  const { status } = await readBody(req, reviewModerationSchema);
  const review = await db.review.findUnique({ where: { id }, select: { id: true } });
  if (!review) throw errors.notFound("Review");
  const updated = await db.review.update({ where: { id }, data: { status }, select: { id: true, status: true, reportCount: true } });
  await audit({ actorId: actor.id, action: "review.moderate", entity: "Review", entityId: id, meta: { status } });
  return ok({ review: updated });
});

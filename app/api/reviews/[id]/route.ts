import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, errors, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { reviewPatchSchema } from "@/lib/validators/content";

/** Authors edit their own review. Any edit sends it back for moderation. */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const input = await readBody(req, reviewPatchSchema);
  const review = await db.review.findUnique({ where: { id }, select: { userId: true } });
  if (!review || review.userId !== auth.id) throw errors.notFound("Review");

  const updated = await db.review.update({
    where: { id },
    data: { ...input, status: "PENDING" },
    select: { id: true, status: true },
  });
  return ok({ review: updated });
});

/** Authors can delete their own review; admins can delete any review. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const review = await db.review.findUnique({ where: { id }, select: { userId: true } });
  if (!review) throw errors.notFound("Review");
  if (review.userId !== auth.id && auth.role !== "ADMIN" && auth.role !== "SUPER_ADMIN") throw errors.notFound("Review");
  await db.review.delete({ where: { id } });
  return noContent();
});

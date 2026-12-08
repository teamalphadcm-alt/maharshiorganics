import { db } from "@/lib/server/db";
import { route, readBody, created, errors, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { reportSchema } from "@/lib/validators/content";

/** Flags a review for moderation. One report per person; the count rises atomically. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const { reason } = await readBody(req, reportSchema);

  const review = await db.review.findFirst({ where: { id, status: "APPROVED" }, select: { id: true } });
  if (!review) throw errors.notFound("Review");

  const existing = await db.reviewReport.findUnique({ where: { reviewId_userId: { reviewId: id, userId: auth.id } } });
  if (existing) throw errors.conflict("You have already reported this review");

  await db.$transaction([
    db.reviewReport.create({ data: { reviewId: id, userId: auth.id, reason } }),
    db.review.update({ where: { id }, data: { reportCount: { increment: 1 } } }),
  ]);
  return created({ reported: true });
});

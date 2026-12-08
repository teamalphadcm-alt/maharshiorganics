import { db } from "@/lib/server/db";
import { route, readBody, ok, created, errors, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { ratingSummaries } from "@/lib/server/products";
import { reviewBodySchema } from "@/lib/validators/content";
import { displayName } from "@/lib/server/display";

/** Approved reviews only. Names are shown as first name and initial. */
export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const product = await db.product.findFirst({ where: { slug, status: "ACTIVE", deletedAt: null }, select: { id: true } });
  if (!product) throw errors.notFound("Product");

  const [summary, reviews] = await Promise.all([
    ratingSummaries([product.id]),
    db.review.findMany({
      where: { productId: product.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, rating: true, title: true, body: true, verifiedPurchase: true, createdAt: true, user: { select: { name: true } } },
    }),
  ]);
  return ok({
    summary: summary.get(product.id) ?? { average: 0, count: 0 },
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      verifiedPurchase: r.verifiedPurchase,
      createdAt: r.createdAt,
      author: displayName(r.user.name),
    })),
  });
});

/**
 * Signed-in customers can review a product once. A review is marked verified when the customer
 * has a paid or delivered order containing it. New reviews wait for moderation.
 */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { slug } = await ctx.params;
  const input = await readBody(req, reviewBodySchema);

  const product = await db.product.findFirst({ where: { slug, status: "ACTIVE", deletedAt: null }, select: { id: true } });
  if (!product) throw errors.notFound("Product");

  const purchase = await db.orderItem.findFirst({
    where: {
      productId: product.id,
      order: { userId: auth.id, OR: [{ paymentStatus: "PAID" }, { status: "DELIVERED" }] },
    },
    select: { orderId: true },
  });

  const review = await db.review.create({
    data: {
      productId: product.id,
      userId: auth.id,
      orderId: purchase?.orderId ?? null,
      rating: input.rating,
      title: input.title,
      body: input.body,
      verifiedPurchase: Boolean(purchase),
      status: "PENDING",
    },
  });
  return created({ review: { id: review.id, status: review.status } });
});

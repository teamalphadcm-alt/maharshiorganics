import { db } from "@/lib/server/db";
import { route, readBody, readQuery, ok, created, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { couponBodySchema, pagedQuery } from "@/lib/validators/admin";

export const GET = route(async (req) => {
  await requireRole("ADMIN");
  const q = readQuery(req, pagedQuery);
  const coupons = await db.coupon.findMany({
    where: q.q ? { code: { contains: q.q.toUpperCase() } } : undefined,
    orderBy: { createdAt: "desc" },
    skip: (q.page - 1) * 25,
    take: 25,
  });
  return ok({ coupons });
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const input = await readBody(req, couponBodySchema);
  const coupon = await db.coupon.create({
    data: {
      ...input,
      startsAt: input.startsAt ? new Date(input.startsAt) : null,
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      buyQuantity: input.buyQuantity ?? null,
      getQuantity: input.getQuantity ?? null,
      maxDiscountPaise: input.maxDiscountPaise ?? null,
      productId: input.productId ?? null,
      categoryId: input.categoryId ?? null,
      usageLimit: input.usageLimit ?? null,
      perUserLimit: input.perUserLimit ?? null,
    },
  });
  await audit({ actorId: actor.id, action: "coupon.create", entity: "Coupon", entityId: coupon.id, meta: { code: coupon.code } });
  return created({ coupon });
});

import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, errors, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { couponPatchSchema } from "@/lib/validators/admin";

/** Changes only the switches and limits. Discount terms are fixed once a coupon exists, so past orders stay accurate. */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const input = await readBody(req, couponPatchSchema);
  const existing = await db.coupon.findUnique({ where: { id } });
  if (!existing) throw errors.notFound("Coupon");
  const coupon = await db.coupon.update({
    where: { id },
    data: {
      isActive: input.isActive,
      endsAt: input.endsAt ? new Date(input.endsAt) : undefined,
      usageLimit: input.usageLimit,
    },
  });
  await audit({ actorId: actor.id, action: "coupon.update", entity: "Coupon", entityId: id, meta: input });
  return ok({ coupon });
});

/** Deactivates instead of deleting, so usage history stays intact. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  await db.coupon.update({ where: { id }, data: { isActive: false } }).catch(() => {
    throw errors.notFound("Coupon");
  });
  await audit({ actorId: actor.id, action: "coupon.deactivate", entity: "Coupon", entityId: id });
  return noContent();
});

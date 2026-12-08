import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { uniqueSlug } from "@/lib/server/slug";
import { effectivePrice, availableQty } from "@/lib/server/products";
import { productUpdateSchema } from "@/lib/validators/catalog";

async function loadAdmin(id: string) {
  const p = await db.product.findFirst({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      attributes: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { createdAt: "asc" } },
      category: { select: { id: true, name: true, slug: true } },
      related: { select: { relatedProductId: true, sortOrder: true }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!p) throw errors.notFound("Product");
  return p;
}

export const GET = route(async (_req, ctx) => {
  await requireRole("STAFF");
  const { id } = await ctx.params;
  const p = await loadAdmin(id);
  return ok({
    ...p,
    relatedProductIds: p.related.map((r) => r.relatedProductId),
    stockTotal: p.variants.reduce((s, v) => s + availableQty(v), 0),
    price: effectivePrice(p),
  });
});

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const existing = await loadAdmin(id);
  const input = await readBody(req, productUpdateSchema);

  // Validate the sale price against the price that will exist after the update.
  const nextPrice = input.pricePaise ?? existing.pricePaise;
  const nextSale = input.salePricePaise === undefined ? existing.salePricePaise : input.salePricePaise;
  if (nextSale !== null && nextSale >= nextPrice) throw errors.unprocessable("Sale price must be lower than the regular price");

  // Slugs are stable: they only change when an admin supplies a new one explicitly.
  const slug = input.slug && input.slug !== existing.slug
    ? await uniqueSlug(input.slug, async (s) => !!(await db.product.findUnique({ where: { slug: s }, select: { id: true } })))
    : undefined;

  const { attributes, relatedProductIds, slug: _s, ...scalars } = input;
  const updated = await db.$transaction(async (tx) => {
    const p = await tx.product.update({ where: { id }, data: { ...scalars, ...(slug ? { slug } : {}) } });
    if (attributes) {
      await tx.productAttribute.deleteMany({ where: { productId: id } });
      if (attributes.length) await tx.productAttribute.createMany({ data: attributes.map((a, i) => ({ ...a, productId: id, sortOrder: i })) });
    }
    if (relatedProductIds) {
      if (relatedProductIds.includes(id)) throw errors.badRequest("A product cannot be related to itself");
      await tx.productRelation.deleteMany({ where: { productId: id } });
      if (relatedProductIds.length) await tx.productRelation.createMany({ data: relatedProductIds.map((rid, i) => ({ productId: id, relatedProductId: rid, sortOrder: i })) });
    }
    return p;
  });

  await audit({ actorId: actor.id, action: "product.update", entity: "Product", entityId: id, meta: { fields: Object.keys(input) } });
  return ok({ id: updated.id, slug: updated.slug, status: updated.status });
});

/** Soft delete: the product disappears from the storefront but past orders still reference it. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  await loadAdmin(id);
  await db.product.update({ where: { id }, data: { deletedAt: new Date(), status: "INACTIVE", isFeatured: false, isBestseller: false, isNewArrival: false } });
  await audit({ actorId: actor.id, action: "product.delete", entity: "Product", entityId: id });
  return noContent();
});

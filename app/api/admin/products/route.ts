import { db } from "@/lib/server/db";
import { route, readBody, readQuery, ok, created, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { slugify, uniqueSlug } from "@/lib/server/slug";
import { effectivePrice, availableQty } from "@/lib/server/products";
import { productCreateSchema, productListSchema } from "@/lib/validators/catalog";

export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(req, productListSchema);
  const where = {
    deletedAt: null,
    ...(q.status ? { status: q.status } : {}),
    ...(q.categoryId ? { categoryId: q.categoryId } : {}),
    ...(q.q ? { OR: [{ name: { contains: q.q, mode: "insensitive" as const } }, { sku: { contains: q.q, mode: "insensitive" as const } }] } : {}),
  };
  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
      include: { images: { where: { isPrimary: true }, take: 1 }, variants: { select: { id: true, stock: true, reservedStock: true, isActive: true } }, category: { select: { id: true, name: true } } },
    }),
    db.product.count({ where }),
  ]);
  return ok({
    items: items.map((p) => ({
      ...p,
      stockTotal: p.variants.reduce((s, v) => s + availableQty(v), 0),
      price: effectivePrice(p),
    })),
    page: q.page,
    pageSize: q.pageSize,
    total,
  });
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const input = await readBody(req, productCreateSchema);

  const slug = await uniqueSlug(input.slug ?? slugify(input.name), async (s) =>
    !!(await db.product.findUnique({ where: { slug: s }, select: { id: true } })),
  );

  const variants = input.variants.length
    ? input.variants
    : [{ sku: input.sku, title: "Standard", stock: 0, lowStockThreshold: 5, isDefault: true, isActive: true }];
  if (new Set(variants.map((v) => v.sku)).size !== variants.length) throw errors.badRequest("Variant SKUs must be unique");
  const defaults = variants.filter((v) => v.isDefault).length;
  if (defaults > 1) throw errors.badRequest("Only one variant can be the default");
  if (defaults === 0) variants[0] = { ...variants[0], isDefault: true };

  const { variants: _v, attributes, relatedProductIds, ...scalars } = input;
  const product = await db.$transaction(async (tx) => {
    const p = await tx.product.create({ data: { ...scalars, slug, categoryId: scalars.categoryId ?? null } });
    if (attributes.length) await tx.productAttribute.createMany({ data: attributes.map((a, i) => ({ ...a, productId: p.id, sortOrder: i })) });
    await tx.productVariant.createMany({
      data: variants.map((v) => ({
        ...v,
        productId: p.id,
        isActive: v.isActive ?? true,
        stock: 0, // stock is set through inventory so every unit has a history entry
      })),
    });
    if (relatedProductIds.length) {
      await tx.productRelation.createMany({ data: relatedProductIds.map((id, i) => ({ productId: p.id, relatedProductId: id, sortOrder: i })) });
    }
    // Initial stock goes through the ledger so it appears in history.
    for (const v of variants) {
      if (v.stock > 0) {
        const created = await tx.productVariant.findUniqueOrThrow({ where: { sku: v.sku } });
        await tx.productVariant.update({ where: { id: created.id }, data: { stock: v.stock } });
        await tx.inventoryHistory.create({ data: { variantId: created.id, change: v.stock, stockAfter: v.stock, reason: "RESTOCK", actorId: actor.id, note: "Initial stock" } });
      }
    }
    return p;
  });

  await audit({ actorId: actor.id, action: "product.create", entity: "Product", entityId: product.id, meta: { name: product.name, sku: product.sku } });
  return created({ id: product.id, slug: product.slug });
});

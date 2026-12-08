import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { publicProductListSchema } from "@/lib/validators/catalog";
import { effectivePrice, availableQty, toPublicImage, ratingSummaries } from "@/lib/server/products";

/**
 * Storefront product listing. Only ACTIVE, non-deleted products are returned.
 * Price filters apply to the base product price; variant overrides are reflected in the price shown.
 */
export const GET = route(async (req) => {
  const q = readQuery(req, publicProductListSchema);

  // Category filter includes the category's direct subcategories.
  let categoryIds: string[] | undefined;
  if (q.category) {
    const cat = await db.category.findFirst({ where: { slug: q.category, isActive: true }, select: { id: true } });
    if (!cat) return ok({ items: [], page: q.page, pageSize: q.pageSize, total: 0 });
    const children = await db.category.findMany({ where: { parentId: cat.id }, select: { id: true } });
    categoryIds = [cat.id, ...children.map((c) => c.id)];
  }

  // Minimum rating: product ids whose approved-review average meets the threshold.
  let ratedIds: string[] | undefined;
  if (q.minRating) {
    const rows = await db.$queryRaw<{ productId: string }[]>`
      SELECT "productId" FROM "Review" WHERE "status" = 'APPROVED'
      GROUP BY "productId" HAVING AVG("rating") >= ${q.minRating}`;
    ratedIds = rows.map((r) => r.productId);
  }

  const where = {
    status: "ACTIVE" as const,
    deletedAt: null,
    ...(categoryIds ? { categoryId: { in: categoryIds } } : {}),
    ...(q.featured === "true" ? { isFeatured: true } : {}),
    ...(q.minPrice !== undefined || q.maxPrice !== undefined
      ? { pricePaise: { ...(q.minPrice !== undefined ? { gte: q.minPrice } : {}), ...(q.maxPrice !== undefined ? { lte: q.maxPrice } : {}) } }
      : {}),
    ...(q.size || q.color
      ? { variants: { some: { isActive: true, ...(q.size ? { size: q.size } : {}), ...(q.color ? { color: q.color } : {}) } } }
      : {}),
    ...(ratedIds ? { id: { in: ratedIds } } : {}),
    ...(q.q
      ? {
          OR: [
            { name: { contains: q.q, mode: "insensitive" as const } },
            { shortDescription: { contains: q.q, mode: "insensitive" as const } },
            { tags: { has: q.q.toLowerCase() } },
          ],
        }
      : {}),
  };

  const orderBy =
    q.sort === "price_asc" ? [{ pricePaise: "asc" as const }]
    : q.sort === "price_desc" ? [{ pricePaise: "desc" as const }]
    : q.sort === "popular" ? [{ isBestseller: "desc" as const }, { createdAt: "desc" as const }]
    : [{ isNewArrival: "desc" as const }, { createdAt: "desc" as const }];

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 2 },
        variants: { where: { isActive: true }, orderBy: { createdAt: "asc" }, select: { id: true, title: true, size: true, color: true, pricePaise: true, salePricePaise: true, stock: true, reservedStock: true, isDefault: true } },
      },
    }),
    db.product.count({ where }),
  ]);

  const ratings = await ratingSummaries(products.map((p) => p.id));
  const items = products.map((p) => {
    const defaultVariant = p.variants.find((v) => v.isDefault) ?? p.variants[0] ?? null;
    const price = effectivePrice(p, defaultVariant);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      tags: p.tags,
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      isNewArrival: p.isNewArrival,
      price: { mrpPaise: price.basePaise, pricePaise: price.unitPaise, onSale: price.onSale },
      inStock: p.variants.some((v) => availableQty(v) > 0),
      images: p.images.map(toPublicImage),
      variants: p.variants.map((v) => ({ id: v.id, title: v.title, size: v.size, color: v.color, inStock: availableQty(v) > 0 })),
      rating: ratings.get(p.id) ?? { average: 0, count: 0 },
    };
  });

  return ok({ items, page: q.page, pageSize: q.pageSize, total });
});

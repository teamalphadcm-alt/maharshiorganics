import "server-only";
import { db } from "@/lib/server/db";
import { effectivePrice, availableQty, toPublicImage } from "@/lib/server/products";

export type StorefrontVariant = { id: string; title: string; pricePaise: number; mrpPaise: number; onSale: boolean; inStock: boolean; availableQty: number; isDefault: boolean };

/** Active products for the shop page, with their default image and purchasable variants. */
export async function listStorefrontProducts() {
  const rows = await db.product.findMany({
    where: { status: "ACTIVE", deletedAt: null },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 60,
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      variants: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
    },
  });
  return rows
    .filter((p) => p.variants.length > 0)
    .map((p) => {
      const variants = p.variants.map((v) => toVariant(p, v));
      const def = variants.find((v) => v.isDefault) ?? variants[0];
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        shortDescription: p.shortDescription,
        image: p.images[0] ? toPublicImage(p.images[0]) : null,
        priceFromPaise: def.pricePaise,
        mrpPaise: def.mrpPaise,
        onSale: def.onSale,
        variants,
      };
    });
}

/** One product for its detail page. Null when it is not active or has been deleted. */
export async function getStorefrontProduct(slug: string) {
  const p = await db.product.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
      category: { select: { name: true } },
    },
  });
  if (!p || p.variants.length === 0) return null;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription,
    description: p.description,
    category: p.category?.name ?? null,
    images: p.images.map(toPublicImage),
    variants: p.variants.map((v) => toVariant(p, v)),
  };
}

function toVariant(
  p: { pricePaise: number; salePricePaise: number | null },
  v: { id: string; title: string; pricePaise: number | null; salePricePaise: number | null; stock: number; reservedStock: number; isDefault: boolean },
): StorefrontVariant {
  const price = effectivePrice(p, v);
  const qty = availableQty(v);
  return {
    id: v.id,
    title: v.title,
    pricePaise: price.unitPaise,
    mrpPaise: price.basePaise,
    onSale: price.onSale,
    inStock: qty > 0,
    availableQty: qty,
    isDefault: v.isDefault,
  };
}

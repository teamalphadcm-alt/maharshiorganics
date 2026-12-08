import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { effectivePrice, availableQty, toPublicImage, ratingSummaries } from "@/lib/server/products";
import { siteUrl } from "@/lib/server/env";

/** Storefront product detail with variants, attributes, related products, rating and SEO fields. */
export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const p = await db.product.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      attributes: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
      category: { select: { id: true, name: true, slug: true } },
      related: {
        orderBy: { sortOrder: "asc" },
        take: 8,
        include: { relatedProduct: { include: { images: { where: { isPrimary: true }, take: 1 }, variants: { where: { isActive: true }, select: { stock: true, reservedStock: true, pricePaise: true, salePricePaise: true, isDefault: true } } } } },
      },
    },
  });
  if (!p) throw errors.notFound("Product");

  const defaultVariant = p.variants.find((v) => v.isDefault) ?? p.variants[0] ?? null;
  const price = effectivePrice(p, defaultVariant);
  const ratings = await ratingSummaries([p.id]);
  const rating = ratings.get(p.id) ?? { average: 0, count: 0 };
  const canonical = `${siteUrl()}/products/${p.slug}`;

  return ok({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    shortDescription: p.shortDescription,
    description: p.description,
    tags: p.tags,
    category: p.category,
    price: { mrpPaise: price.basePaise, pricePaise: price.unitPaise, onSale: price.onSale, taxRateBps: p.taxRateBps, pricesIncludeTax: true },
    images: p.images.map(toPublicImage),
    attributes: p.attributes.map((a) => ({ name: a.name, value: a.value })),
    variants: p.variants.map((v) => {
      const vp = effectivePrice(p, v);
      return { id: v.id, sku: v.sku, title: v.title, size: v.size, color: v.color, material: v.material, pricePaise: vp.unitPaise, mrpPaise: vp.basePaise, onSale: vp.onSale, availableQty: availableQty(v), inStock: availableQty(v) > 0, isDefault: v.isDefault };
    }),
    related: p.related.map(({ relatedProduct: r }) => {
      const dv = r.variants.find((v) => v.isDefault) ?? r.variants[0];
      return { id: r.id, name: r.name, slug: r.slug, price: effectivePrice(r, dv).unitPaise, image: r.images[0] ? toPublicImage(r.images[0]) : null };
    }),
    rating,
    seo: {
      title: p.seoTitle ?? p.name,
      description: p.seoDescription ?? p.shortDescription ?? null,
      canonicalUrl: canonical,
      openGraphImage: p.images[0] ? toPublicImage(p.images[0]).url : null,
      structuredData: {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        sku: p.sku,
        description: p.shortDescription ?? undefined,
        brand: { "@type": "Brand", name: "Maharshi Organics" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: (price.unitPaise / 100).toFixed(2),
          availability: p.variants.some((v) => availableQty(v) > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url: canonical,
        },
        ...(rating.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average, reviewCount: rating.count } } : {}),
      },
    },
  });
});

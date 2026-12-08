import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { absoluteUrl, seoFor } from "@/lib/server/seo";

/** Metadata for a product page: title, description, canonical URL and social image. */
export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const product = await db.product.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
    select: {
      name: true,
      slug: true,
      seoTitle: true,
      seoDescription: true,
      shortDescription: true,
      images: { where: { isPrimary: true }, take: 1, select: { url: true, alt: true } },
    },
  });
  if (!product) throw errors.notFound("Product");
  const { title, description } = seoFor({
    name: product.name,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    fallbackDescription: product.shortDescription,
  });
  return ok({
    title,
    description,
    canonical: absoluteUrl(`/products/${product.slug}`),
    image: product.images[0] ?? null,
  });
});

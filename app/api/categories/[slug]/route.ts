import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { siteUrl } from "@/lib/server/env";

/** Category page data: details, SEO metadata, subcategories and product count. */
export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const category = await db.category.findFirst({
    where: { slug, isActive: true },
    include: {
      children: { where: { isActive: true }, select: { name: true, slug: true }, orderBy: { sortOrder: "asc" } },
      _count: { select: { products: { where: { status: "ACTIVE", deletedAt: null } } } },
    },
  });
  if (!category) throw errors.notFound("Category");
  const canonical = `${siteUrl()}/categories/${category.slug}`;
  return ok({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    subcategories: category.children,
    productCount: category._count.products,
    seo: {
      title: category.seoTitle ?? category.name,
      description: category.seoDescription ?? category.description ?? null,
      canonicalUrl: canonical,
      structuredData: { "@context": "https://schema.org", "@type": "CollectionPage", name: category.name, url: canonical },
    },
  });
});

import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { absoluteUrl, seoFor } from "@/lib/server/seo";

export const GET = route(async (_req, ctx) => {
  const { slug } = await ctx.params;
  const category = await db.category.findFirst({
    where: { slug, isActive: true },
    select: { name: true, slug: true, seoTitle: true, seoDescription: true, description: true, imageUrl: true },
  });
  if (!category) throw errors.notFound("Category");
  const { title, description } = seoFor({
    name: category.name,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    fallbackDescription: category.description,
  });
  return ok({ title, description, canonical: absoluteUrl(`/products?category=${category.slug}`), image: category.imageUrl });
});

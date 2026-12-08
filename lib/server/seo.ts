import "server-only";
import { db } from "@/lib/server/db";
import { siteUrl } from "@/lib/server/env";

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Page title and description, falling back to the record's own text when no SEO override is set. */
export function seoFor(input: { seoTitle?: string | null; seoDescription?: string | null; name: string; fallbackDescription?: string | null }) {
  return {
    title: clip(input.seoTitle?.trim() || `${input.name} | Maharshi Organics`, 70),
    description: clip(input.seoDescription?.trim() || input.fallbackDescription?.trim() || `${input.name} from Maharshi Organics.`, 170),
  };
}

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl()).toString();
}

/** Every public, indexable URL, used for the sitemap. */
export async function sitemapEntries(): Promise<{ loc: string; lastmod?: Date }[]> {
  const [products, categories, posts, pages] = await Promise.all([
    db.product.findMany({ where: { status: "ACTIVE", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.blogPost.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
    db.cmsPage.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  return [
    { loc: absoluteUrl("/") },
    ...products.map((p) => ({ loc: absoluteUrl(`/products/${p.slug}`), lastmod: p.updatedAt })),
    ...categories.map((c) => ({ loc: absoluteUrl(`/products?category=${c.slug}`), lastmod: c.updatedAt })),
    ...posts.map((b) => ({ loc: absoluteUrl(`/blog/${b.slug}`), lastmod: b.updatedAt })),
    ...pages.map((p) => ({ loc: absoluteUrl(`/${p.slug}`), lastmod: p.updatedAt })),
  ];
}

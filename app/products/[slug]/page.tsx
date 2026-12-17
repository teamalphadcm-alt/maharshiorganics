import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStorefrontProduct } from "@/lib/server/storefront";
import { formatPaise } from "@/lib/server/money";
import { siteUrl } from "@/lib/server/env";
import ProductBuy from "@/components/shop/ProductBuy";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await getStorefrontProduct(slug);
  if (!p) return { title: "Product not found", robots: { index: false, follow: false } };
  const description = p.shortDescription ?? undefined;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description, url: `${siteUrl()}/products/${p.slug}`, images: p.images[0] ? [p.images[0].url] : undefined },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = await getStorefrontProduct(slug);
  if (!p) notFound();

  const def = p.variants.find((v) => v.isDefault) ?? p.variants[0];
  const primary = p.images[0];

  return (
    <section className="container-x py-12 md:py-16">
      <nav className="text-sm text-ink/60" aria-label="Breadcrumb">
        <Link href="/products" className="hover:text-accent">Products</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{p.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-leaf-50">
          {primary ? (
            <Image src={primary.url} alt={primary.alt ?? p.name} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
          ) : (
            <div className="grid h-full place-items-center text-sm text-ink/40">No photo yet</div>
          )}
        </div>

        <div>
          {p.category && <p className="text-xs font-bold uppercase tracking-[0.14em] text-leaf-500">{p.category}</p>}
          <h1 className="font-display mt-3 text-4xl text-leaf-900">{p.name}</h1>
          {p.shortDescription && <p className="mt-3 text-base leading-relaxed text-ink/70">{p.shortDescription}</p>}

          <div className="mt-6 flex items-baseline gap-3">
            <p className="text-3xl font-bold text-accent">{formatPaise(def.pricePaise)}</p>
            {def.onSale && <p className="text-lg text-ink/40 line-through">{formatPaise(def.mrpPaise)}</p>}
          </div>
          <p className="mt-1 text-xs text-ink/60">Inclusive of all taxes. Delivery is calculated at checkout.</p>

          <div className="mt-8">
            {p.variants.some((v) => v.inStock) ? (
              <ProductBuy variants={p.variants} />
            ) : (
              <p className="text-sm font-semibold text-clay">Out of stock right now. Message us on WhatsApp to ask about the next batch.</p>
            )}
          </div>

          {p.description && (
            <div className="mt-10 space-y-3 border-t border-line pt-8 text-sm leading-relaxed text-ink/75">
              {p.description.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

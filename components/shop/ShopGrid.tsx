import Image from "next/image";
import Link from "next/link";
import { formatPaise } from "@/lib/server/money";
import type { listStorefrontProducts } from "@/lib/server/storefront";
import AddToCartButton from "@/components/shop/AddToCartButton";
import QuickAddToCart from "@/components/shop/QuickAddToCart";

type Product = Awaited<ReturnType<typeof listStorefrontProducts>>[number];

/** Products you can buy online. Every product can be added to the cart from its card; multi-size products get a size picker. */
export default function ShopGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((p) => {
        const single = p.variants.length === 1 ? p.variants[0] : null;
        const anyInStock = p.variants.some((v) => v.inStock);
        return (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas transition-colors hover:border-accent">
            <Link href={`/products/${p.slug}`} className="relative block aspect-[4/3] bg-leaf-50">
              {p.image ? (
                <Image src={p.image.thumbnailUrl} alt={p.image.alt ?? p.name} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              ) : (
                <span className="grid h-full place-items-center text-sm text-ink/40">No photo yet</span>
              )}
            </Link>
            <div className="flex flex-1 flex-col p-6">
              <Link href={`/products/${p.slug}`} className="font-display text-xl leading-snug text-leaf-900 hover:text-accent">{p.name}</Link>
              {p.shortDescription && <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/60">{p.shortDescription}</p>}
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-lg font-bold text-accent">
                  {p.variants.length > 1 ? "from " : ""}
                  {formatPaise(p.priceFromPaise)}
                </span>
                {p.onSale && <span className="text-sm text-ink/40 line-through">{formatPaise(p.mrpPaise)}</span>}
              </div>
              <div className="mt-4">
                {!anyInStock ? (
                  <p className="text-sm font-semibold text-clay">Out of stock</p>
                ) : single ? (
                  <AddToCartButton variantId={single.id} className="btn-primary" />
                ) : (
                  <QuickAddToCart variants={p.variants} />
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

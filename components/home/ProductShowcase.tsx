"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import CartStepper from "@/components/shop/CartStepper";
import { FadeIn } from "@/components/client";
import ScrollRow from "@/components/home/ScrollRow";
import { TAG_ICONS, formatINR } from "@/components/home/shop-ui";
import { SHOP_PRODUCTS, productRating, waLink, type ShopProduct } from "@/lib/site";

type Filter = "all" | "new" | "bath";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New launch" },
  { key: "bath", label: "Bath salts" },
];

/** Full-width outlined "+ Cart" button, matching the product cards. */
const CART_BUTTON =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-accent bg-canvas px-6 text-sm font-bold text-accent transition-colors hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

const TILE_TINTS = ["bg-chip", "bg-[#efe4d2]", "bg-[#e9e3d3]", "bg-[#dfe6d6]"];

function matches(p: ShopProduct, f: Filter) {
  if (f === "all") return true;
  if (f === "new") return Boolean(p.isNew);
  return p.group === f;
}

type VariantInfo = { variantId: string; available: number };

/** Looks up the database variants behind the cards' SKUs, so they can add to the cart. */
function useShopVariants() {
  const [variants, setVariants] = useState<Record<string, VariantInfo>>({});
  useEffect(() => {
    const skus = SHOP_PRODUCTS.map((p) => p.variantSku).filter(Boolean).join(",");
    if (!skus) return;
    fetch(`/api/cart/variants?skus=${encodeURIComponent(skus)}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { data?: Record<string, VariantInfo> } | null) => setVariants(body?.data ?? {}))
      .catch(() => setVariants({}));
  }, []);
  return variants;
}

function ProductCard({ p, tint, variants }: { p: ShopProduct; tint: string; variants: Record<string, VariantInfo> }) {
  const [packIdx, setPackIdx] = useState(0);
  const variant = p.variantSku ? variants[p.variantSku] : undefined;
  const pack = p.packs?.[packIdx];
  const rating = productRating(p.id);
  const image = pack?.image ?? p.image;
  const imagePos = pack?.image ? pack.imagePos : p.imagePos;
  const price = p.unitPrice !== undefined ? p.unitPrice * (pack?.qty ?? 1) : undefined;
  const mrp = p.mrpPrice !== undefined ? p.mrpPrice * (pack?.qty ?? 1) : undefined;
  const discount = price !== undefined && mrp !== undefined && mrp > price ? Math.round((1 - price / mrp) * 100) : undefined;

  const message =
    price !== undefined
      ? `Hello Maharshi Organics! I'd like to order ${p.name} (${p.detail})${pack ? `, ${pack.label}` : ""}, ${formatINR(price)}.`
      : `Hello Maharshi Organics! Could you share today's price and stock for ${p.name}?`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-canvas transition-shadow duration-300 hover:shadow-soft">
      {/* Media */}
      <div className={`relative aspect-[4/5] overflow-hidden ${image ? "bg-chip" : `${tint} grid-texture`}`}>
        {image ? (
          <Image
            key={image}
            src={image}
            alt={pack && pack.qty > 1 && pack.image ? `${pack.label} of ${p.name}` : `${p.name}, ${p.detail}`}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, (min-width: 640px) 45vw, 80vw"
            className={`object-cover ${imagePos ?? ""} animate-[fade-in_.4s_ease-out] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]`}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="text-7xl drop-shadow-sm sm:text-8xl" aria-hidden="true">
              {p.emoji}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent/60">Photo coming soon</span>
          </div>
        )}

        {p.isNew && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-glow px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            New launch
          </span>
        )}

        {rating && (
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink shadow-soft">
            <Star className="h-3.5 w-3.5 fill-clay text-clay" strokeWidth={1.5} aria-hidden="true" />
            {rating.average.toFixed(1)}
            <span className="font-normal text-ink/55">({rating.count})</span>
            <span className="sr-only"> out of 5 from {rating.count} reviews</span>
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {p.packs ? (
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="radiogroup" aria-label={`Pack size for ${p.name}`}>
            <span className="shrink-0 text-sm font-semibold text-ink/55">Pack:</span>
            {p.packs.map((pk, i) => (
              <button
                key={pk.label}
                type="button"
                role="radio"
                aria-checked={i === packIdx}
                onClick={() => setPackIdx(i)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  i === packIdx ? "border-accent bg-chip text-accent" : "border-line bg-canvas text-ink/70 hover:border-accent/40"
                }`}
              >
                {pk.label}
              </button>
            ))}
          </div>
        ) : null}

        <h3 className="mt-5 line-clamp-2 font-display text-xl leading-snug text-accent">{p.name}</h3>
        <p className="mt-1 text-sm text-ink/55">{p.detail}</p>

        <ul className="mt-4 flex flex-wrap gap-2">
          {p.tags.map(({ label, icon }) => {
            const Icon = TAG_ICONS[icon];
            return (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-accent">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </li>
            );
          })}
        </ul>

        <div className="mt-auto pt-6">
          {price !== undefined ? (
            <div>
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-2xl font-bold text-accent">{formatINR(price)}</span>
                {mrp !== undefined && <span className="text-sm text-ink/45 line-through">{formatINR(mrp)}</span>}
                {discount !== undefined && <span className="text-sm font-bold text-leaf-500">{discount}% off</span>}
              </div>
              <p className="mt-0.5 text-[11px] text-ink/50">Incl. all taxes</p>
            </div>
          ) : (
            <p className="text-sm font-bold text-ink/60">Price on request</p>
          )}

          <div className="mt-4">
            {variant ? (
              <CartStepper variantId={variant.variantId} addQuantity={pack?.qty ?? 1} available={variant.available} />
            ) : (
              <a href={waLink(message)} target="_blank" rel="noopener noreferrer" className={CART_BUTTON}>
                {price !== undefined ? "Order on WhatsApp" : "Ask on WhatsApp"}
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Home shop row: filter chips, then a swipeable row of product cards. */
export default function ProductShowcase() {
  const [filter, setFilter] = useState<Filter>("all");
  const list = useMemo(() => SHOP_PRODUCTS.filter((p) => matches(p, filter)), [filter]);
  const variants = useShopVariants();
  /* Only show filter chips that actually narrow the list to something different. */
  const filters = FILTERS.filter(({ key }) => {
    const n = SHOP_PRODUCTS.filter((p) => matches(p, key)).length;
    return key === "all" || (n > 0 && n < SHOP_PRODUCTS.length);
  });

  return (
    <section id="shop" className="section scroll-mt-24 overflow-hidden border-y border-line bg-canvas" aria-labelledby="shop-heading">
      <div className="container-x">
        <FadeIn className="text-center">
          <p className="eyebrow">Shop</p>
          <h2 id="shop-heading" className="display-lg mt-4">Made for your home.</h2>
        </FadeIn>

        {filters.length > 1 && (
        <div className="-mx-4 mt-8 overflow-x-auto px-4 [scrollbar-width:none] md:mt-10 [&::-webkit-scrollbar]:hidden">
          <div className="mx-auto flex w-max gap-2.5" role="tablist" aria-label="Filter products">
            {filters.map(({ key, label }) => {
              const active = key === filter;
              const isNew = key === "new";
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(key)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-bold transition-colors ${
                    active
                      ? "border-accent bg-accent text-white"
                      : isNew
                        ? "border-transparent bg-glow text-accent hover:bg-glow/80"
                        : "border-line bg-canvas text-ink/75 hover:border-accent/40 hover:text-accent"
                  }`}
                >
                  {isNew && <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-glow" : "bg-accent"}`} aria-hidden="true" />}
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        )}

        <div className="mt-8 md:mt-12">
          {list.length === 1 ? (
            <div className="mx-auto max-w-sm">
              <ProductCard p={list[0]} tint={TILE_TINTS[0]} variants={variants} />
            </div>
          ) : (
          <ScrollRow label="Products" resetKey={filter}>
            {list.map((p, i) => (
              <div key={p.id} className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2.5rem)/3)] xl:w-[calc((100%-3.75rem)/4)]">
                <ProductCard p={p} tint={TILE_TINTS[i % TILE_TINTS.length]} variants={variants} />
              </div>
            ))}
          </ScrollRow>
          )}
        </div>
      </div>
    </section>
  );
}

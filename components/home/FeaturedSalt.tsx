import Image from "next/image";
import { Check } from "lucide-react";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { FEATURED_SALT, SITE, waLink } from "@/lib/site";
import SkuAddToCart from "@/components/shop/SkuAddToCart";

/** Featured bathing salt — the hero product of the homepage. All copy comes from the jar label and site data. */
export default function FeaturedSalt() {
  const p = FEATURED_SALT;

  return (
    <section id="bathing-salt" className="container-x section scroll-mt-24" aria-labelledby="featured-salt">
      <div className="grid items-center gap-10 md:gap-12 lg:grid-cols-2 lg:gap-20">
        {/* Product photograph */}
        <FadeIn className="group relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-chip">
            <Image
              src="/hero/urja-jar.png"
              alt={`${p.name} jar, shown with rose petals and rock salt`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_45%] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
            />
          </div>
          <span className="absolute left-4 top-4 rounded-full sm:left-5 sm:top-5 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-accent shadow-soft">
            New launch
          </span>
        </FadeIn>

        {/* Copy */}
        <Stagger>
          <StaggerItem>
            <p className="eyebrow">Featured · {p.type}</p>
          </StaggerItem>
          <StaggerItem>
            <h2 id="featured-salt" className="display-lg mt-4">{p.name}</h2>
          </StaggerItem>
          <StaggerItem>
            <p className="font-display mt-4 text-xl italic text-sage sm:text-2xl">&ldquo;{p.tagline}&rdquo;</p>
          </StaggerItem>

          <StaggerItem className="mt-7 flex flex-wrap items-end gap-x-4 gap-y-1 border-y border-line py-5 sm:mt-8 sm:py-6">
            <span className="text-4xl font-bold tracking-tight text-accent">{p.price}</span>
            <span className="pb-1 text-sm text-ink/60">
              for {p.size} · {p.priceNote}
            </span>
          </StaggerItem>

          <StaggerItem className="mt-7">
            <ul className="flex flex-wrap gap-2.5">
              {p.benefits.map((b) => (
                <li key={b} className="inline-flex items-center gap-2 rounded-full bg-chip px-3.5 py-2 text-[13px] font-medium text-accent sm:px-4 sm:text-sm">
                  <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem className="mt-8">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">Ingredients</p>
            <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {p.ingredients.map((ing) => (
                <li key={ing} className="flex items-start gap-3 text-sm leading-snug text-ink/70">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" aria-hidden="true" />
                  {ing}
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem className="mt-9 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-start">
            <SkuAddToCart sku="URJA-500G" className="btn-primary w-full sm:w-auto" />
            <a href={waLink(p.orderMessage)} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:w-auto">
              Order on WhatsApp
            </a>
            <a href={SITE.phoneHref} className="btn-secondary w-full sm:w-auto">
              Call to order
            </a>
          </StaggerItem>
          <StaggerItem>
            <p className="mt-5 text-xs text-ink/60">Marketed by {SITE.name}.</p>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}

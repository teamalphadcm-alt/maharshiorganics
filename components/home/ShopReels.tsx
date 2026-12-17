import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { SITE } from "@/lib/site";

/**
 * "Shop our reels": a tile grid linking to Instagram. Tiles use the existing
 * product photography; swap `href` / `image` for real reel links and thumbnails when available.
 */
const REELS = [
  { image: "/hero/urja-jar.png", label: "Urja, up close", href: SITE.instagram, pos: "object-[50%_45%]" },
  { image: "/hero/urja-collection.png", label: "The Urja collection", href: SITE.instagram, pos: "object-[50%_50%]" },
  { image: "/hero/urja-still-life.png", label: "A slow evening ritual", href: SITE.instagram, pos: "object-[50%_40%]" },
  { image: "/hero/urja-poster.png", label: "Ingredients at a glance", href: SITE.instagram, pos: "object-[50%_30%]" },
];

export default function ShopReels() {
  return (
    <section className="container-x section" aria-labelledby="shop-reels">
      <FadeIn className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Shop our reels</p>
          <h2 id="shop-reels" className="display-lg mt-4">Watch the ritual.</h2>
        </div>
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="link-quiet">
          Follow @maharshiorganics2023 <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </FadeIn>

      <Stagger className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:mt-12 lg:grid-cols-4 lg:gap-5">
        {REELS.map((r) => (
          <StaggerItem key={r.image + r.label}>
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${r.label} — open on Instagram (new tab)`}
              className="group relative block aspect-[9/12] overflow-hidden rounded-2xl bg-chip sm:rounded-3xl"
            >
              <Image
                src={r.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className={`object-cover ${r.pos} transition-transform duration-[1200ms] ease-out group-hover:scale-105`}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-dark/80 via-surface-dark/0 to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 text-white sm:p-4 md:p-5">
                <span className="text-sm font-bold leading-snug md:text-base">{r.label}</span>
                <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-white sm:grid text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </a>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

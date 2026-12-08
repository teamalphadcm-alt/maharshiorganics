"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/client";
import { FEATURED_SALT, waLink } from "@/lib/site";

const SLIDES = [
  {
    src: "/hero/urja-collection.png",
    alt: "Four Urja Revitalizing Bath Salt jars, two with blue lids and two with plum lids",
    label: "Blue & plum lids",
    text: "The same blend, in both lid colours.",
  },
  {
    src: "/hero/urja-still-life.png",
    alt: "Urja Revitalizing Bath Salt jar beside rose petals, a rolled towel and an oil bottle",
    label: "The ritual",
    text: "Styled with rose petals, a towel and a bottle of oil.",
  },
  {
    src: "/hero/urja-poster.png",
    alt: "Urja Revitalizing Bath Salt poster listing its benefits and ingredients",
    label: "At a glance",
    text: "The benefits and ingredients, on one card.",
  },
  {
    src: "/hero/urja-jar.png",
    alt: "Urja Revitalizing Bath Salt jar with a blue lid on a marble counter",
    label: "Blue lid",
    text: "The 500 g jar, with its full ingredient label.",
  },
];

/**
 * Collection / bundle showcase: a native scroll-snap carousel (touch, trackpad and
 * keyboard friendly) with arrow buttons, dots, and an index that follows the scroll.
 */
export default function CollectionCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const syncIndex = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setIndex(best);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", syncIndex, { passive: true });
    return () => el.removeEventListener("scroll", syncIndex);
  }, [syncIndex]);

  const go = (i: number) => {
    const el = trackRef.current;
    const card = el?.children[Math.max(0, Math.min(SLIDES.length - 1, i))] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <section className="section bg-canvas border-y border-line" aria-labelledby="collection">
      <div className="container-x">
        <FadeIn className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Bundles &amp; collection</p>
            <h2 id="collection" className="display-lg mt-4">The Urja collection.</h2>
            <p className="mt-5 max-w-lg text-ink/60">
              One calming blend, two lid colours. Ask us about bundle options on WhatsApp.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label="Previous image"
              className="grid h-11 w-11 place-items-center rounded-full border border-line text-accent transition-colors hover:bg-mint disabled:opacity-40"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={index === SLIDES.length - 1}
              aria-label="Next image"
              className="grid h-11 w-11 place-items-center rounded-full border border-line text-accent transition-colors hover:bg-mint disabled:opacity-40"
            >
              <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </FadeIn>
      </div>

      <div
        ref={trackRef}
        className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] md:px-[max(2rem,calc((100vw-72rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
        role="region"
        aria-roledescription="carousel"
        aria-label="Urja collection images"
        tabIndex={0}
      >
        {SLIDES.map((s, i) => (
          <figure
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SLIDES.length}`}
            className="group w-[82%] shrink-0 snap-center sm:w-[56%] lg:w-[calc((min(72rem,100vw)-4rem-2.5rem)/3)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-chip">
              <Image
                src={s.src}
                alt={s.alt}
                fill
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 56vw, 82vw"
                className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
              />
            </div>
            <figcaption className="mt-5">
              <p className="font-display text-2xl text-accent">{s.label}</p>
              <p className="mt-1 text-sm text-ink/60">{s.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="container-x mt-8 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose image">
          {SLIDES.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${s.label}`}
              onClick={() => go(i)}
              className="grid h-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-accent" : "w-1.5 bg-accent/25 hover:bg-accent/50"}`} />
            </button>
          ))}
        </div>
        <a href={waLink(FEATURED_SALT.bundleMessage)} target="_blank" rel="noopener noreferrer" className="link-quiet">
          Ask about bundles
        </a>
      </div>
    </section>
  );
}

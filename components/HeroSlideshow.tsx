"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HERO_SLIDES, waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/SiteChrome";

const INTERVAL = 6000;
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Full-bleed hero. Each product photograph fills the banner, with the tagline on the
 * left, on the photograph itself with no overlay, filter or gradient. Slides stack in one grid cell so the height never jumps.
 * Autoplay pauses on hover or focus. Arrows and dots are fully keyboard accessible.
 */
export default function HeroSlideshow() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = HERO_SLIDES.length;

  const go = useCallback((next: number) => setIndex((next + count) % count), [count]);

  useEffect(() => {
    if (paused || reduce || count < 2) return;
    const t = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, reduce, go, count]);

  return (
    <section
      className="relative isolate overflow-hidden bg-surface-dark text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured product"
    >
      <div className="grid">
        {HERO_SLIDES.map((s, i) => {
          const active = i === index;
          return (
            <motion.div
              key={s.image}
              className="relative [grid-area:1/1] h-[78svh] min-h-[560px] md:h-[min(84vh,760px)]"
              initial={false}
              animate={{ opacity: active ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.9, ease }}
              style={{ zIndex: active ? 1 : 0, pointerEvents: active ? "auto" : "none" }}
              aria-hidden={!active}
              inert={!active}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              {/* Photograph — shown at full size, no zoom */}
              <Image
                src={s.image}
                alt={`${s.name}: ${s.eyebrow}`}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-[60%_50%] md:object-center"
              />

              {/* Tagline — left aligned */}
              <div className="container-x relative flex h-full items-end pb-24 md:items-center md:pb-0">
                <motion.div
                  className="max-w-xl"
                  initial={false}
                  animate={{ opacity: active || reduce ? 1 : 0, y: active || reduce ? 0 : 16 }}
                  transition={{ duration: reduce ? 0 : 0.7, delay: active && !reduce ? 0.25 : 0, ease }}
                >
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-glow md:text-sm">{s.eyebrow}</p>
                  {i === 0 ? (
                    <h1 className="font-display mt-4 text-5xl font-medium leading-[1.02] md:text-6xl xl:text-7xl">
                      {s.headline[0]}
                      <br />
                      <span className="italic text-glow">{s.headline[1]}</span>
                    </h1>
                  ) : (
                    <h2 className="font-display mt-4 text-5xl font-medium leading-[1.02] md:text-6xl xl:text-7xl">
                      {s.headline[0]}
                      <br />
                      <span className="italic text-glow">{s.headline[1]}</span>
                    </h2>
                  )}
                  <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 md:text-lg">{s.sub}</p>
                  <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <a
                      href={waLink(`Hello Maharshi Organics! I'd like to order: ${s.name}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-accent transition-colors hover:bg-chip"
                    >
                      <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
                    </a>
                    <Link
                      href="/products"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-white underline decoration-white/40 underline-offset-[6px] transition-colors hover:decoration-white"
                    >
                      View product <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-accent backdrop-blur transition-colors hover:bg-white lg:left-6"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-accent backdrop-blur transition-colors hover:bg-white lg:right-6"
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2" role="tablist" aria-label="Choose slide">
            {HERO_SLIDES.map((t, i) => (
              <button
                key={t.image}
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${t.eyebrow}`}
                onClick={() => go(i)}
                className="grid h-6 place-items-center"
              >
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === index ? "w-6 bg-glow" : "w-2 bg-white/50 hover:bg-white/80"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

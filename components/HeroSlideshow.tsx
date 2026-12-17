"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HERO_SLIDES, waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/SiteChrome";

const INTERVAL = 6000;
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Hero banner. On phones the photograph is full-bleed with centred text over a dark scrim at the bottom,
 * as in the reference designs. From md up the text sits on the left; on pale photographs it is burgundy
 * and sits in a soft ivory panel. Slides stack in one grid cell so the height never jumps.
 * Autoplay pauses on hover or focus. Arrows and dots are keyboard accessible.
 */
export default function HeroSlideshow() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const touchX = useRef<number | null>(null);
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
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        setPaused(false);
        if (start === null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured product"
    >
      <div className="grid">
        {HERO_SLIDES.map((s, i) => {
          const active = i === index;
          const pale = s.tone === "light";
          // Phones: white and wheat over the scrim. md+: burgundy on pale photographs, white or wheat on the dark one.
          const t = pale
            ? {
                eyebrow: "text-glow md:text-[#6b1e2c]",
                headline: "text-white font-semibold md:text-[#6b1e2c]",
                italic: "italic font-semibold text-glow md:text-[#6b1e2c]",
                sub: "text-white/90 font-medium md:text-[#6b1e2c] md:font-semibold",
                link: "text-white font-bold decoration-white/50 hover:decoration-white md:text-[#6b1e2c] md:decoration-[#6b1e2c]/50 md:hover:decoration-[#6b1e2c]",
              }
            : {
                eyebrow: "text-glow",
                headline: "text-white font-semibold",
                italic: "italic font-semibold text-glow",
                sub: "text-white/90 font-medium",
                link: "text-white font-bold decoration-white/40 hover:decoration-white",
              };
          // md+ only: pale photographs get a soft ivory panel behind the text.
          const panel = pale ? "md:rounded-3xl md:bg-canvas/75 md:p-8 md:shadow-soft md:backdrop-blur-md" : "";

          return (
            <motion.div
              key={s.image}
              className="relative h-[80svh] min-h-[560px] [grid-area:1/1] md:h-[min(84vh,760px)] md:min-h-0"
              initial={false}
              animate={{ opacity: active ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.9, ease }}
              style={{ zIndex: active ? 1 : 0, pointerEvents: active ? "auto" : "none" }}
              aria-hidden={!active}
              inert={!active}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              {/* Photograph, full-bleed. No zoom. */}
              <Image
                src={s.image}
                alt={`${s.name}: ${s.eyebrow}`}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-[60%_50%] md:object-center"
              />

              {/* Phones only: a dark scrim over the lower part so the centred copy reads like the reference design. */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-surface-dark/10 via-surface-dark/25 to-surface-dark/85 md:hidden" aria-hidden="true" />

              {/* Text: centred over the bottom on phones, left-aligned and vertically centred from md up. */}
              <div className="absolute inset-x-0 bottom-0 px-6 pb-20 text-center sm:px-8 md:inset-0 md:flex md:items-center md:px-0 md:pb-0 md:text-left">
                <div className="container-x w-full md:flex md:h-full md:items-center">
                  <motion.div
                    className={`mx-auto max-w-xl md:mx-0 ${panel}`}
                    initial={false}
                    animate={{ opacity: active || reduce ? 1 : 0, y: active || reduce ? 0 : 16 }}
                    transition={{ duration: reduce ? 0 : 0.7, delay: active && !reduce ? 0.25 : 0, ease }}
                  >
                    <p className={`text-[11px] font-bold uppercase tracking-[0.2em] sm:text-xs md:text-sm md:tracking-[0.16em] ${t.eyebrow}`}>{s.eyebrow}</p>
                    {i === 0 ? (
                      <h1 className={`font-display mt-3 text-[2.6rem] leading-[1.02] sm:text-5xl md:mt-4 md:text-6xl xl:text-7xl ${t.headline}`}>
                        {s.headline[0]}
                        <br />
                        <span className={t.italic}>{s.headline[1]}</span>
                      </h1>
                    ) : (
                      <h2 className={`font-display mt-3 text-[2.6rem] leading-[1.02] sm:text-5xl md:mt-4 md:text-6xl xl:text-7xl ${t.headline}`}>
                        {s.headline[0]}
                        <br />
                        <span className={t.italic}>{s.headline[1]}</span>
                      </h2>
                    )}
                    <p className={`mx-auto mt-4 max-w-sm text-[15px] leading-relaxed sm:mt-5 sm:text-base md:mx-0 md:max-w-md md:text-lg ${t.sub}`}>{s.sub}</p>
                    <div className="mt-6 flex flex-col items-center gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-4 md:justify-start">
                      <a
                        href={waLink(`Hello Maharshi Organics! I'd like to order: ${s.name}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-accent transition-colors hover:bg-chip sm:w-auto md:min-h-12"
                      >
                        <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
                      </a>
                      <Link
                        href="/products"
                        className={`inline-flex min-h-11 items-center justify-center gap-1.5 text-sm underline underline-offset-[6px] transition-colors md:min-h-0 ${t.link}`}
                      >
                        View product <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </motion.div>
                </div>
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
            className="absolute left-3 top-[44%] z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/25 text-white backdrop-blur-sm transition-colors hover:bg-white/40 md:left-6 md:top-1/2 md:h-11 md:w-11 md:bg-white/85 md:text-accent md:hover:bg-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="absolute right-3 top-[44%] z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/25 text-white backdrop-blur-sm transition-colors hover:bg-white/40 md:right-6 md:top-1/2 md:h-11 md:w-11 md:bg-white/85 md:text-accent md:hover:bg-white"
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-2 md:bottom-6" role="tablist" aria-label="Choose slide">
            {HERO_SLIDES.map((tab, i) => (
              <button
                key={tab.image}
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${tab.eyebrow}`}
                onClick={() => go(i)}
                className="grid h-6 place-items-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === index ? "w-6 bg-white md:bg-glow" : "w-2 bg-white/45 hover:bg-white/80 md:bg-white/50"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

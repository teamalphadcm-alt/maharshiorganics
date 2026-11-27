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
 * Full-width hero banner.
 * Desktop: text on the left over a dark green fade; the product photo is shown
 * uncropped on the right, with a blurred copy of it filling the background.
 * Mobile: photo on top, text below.
 * All slides are stacked in one grid cell so the banner height never jumps.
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
      className="relative overflow-hidden bg-accent text-white"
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
              className="relative [grid-area:1/1] lg:h-[min(82vh,720px)] lg:min-h-[540px]"
              initial={false}
              animate={{ opacity: active ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.8, ease }}
              style={{ zIndex: active ? 1 : 0, pointerEvents: active ? "auto" : "none" }}
              aria-hidden={!active}
              inert={!active}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              {/* ── Photo area: top block on mobile, full background on desktop ── */}
              <div className="relative aspect-[1312/1199] overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto">
                {/* Blurred backdrop (desktop only) */}
                <Image
                  src={s.image}
                  alt=""
                  fill
                  sizes="50vw"
                  className="hidden scale-110 object-cover blur-2xl lg:block"
                  aria-hidden="true"
                />
                {/* Sharp product photo */}
                <motion.div
                  className="absolute inset-0 lg:left-auto lg:flex lg:w-[60%] lg:justify-end"
                  initial={false}
                  animate={{ scale: active && !reduce ? 1 : 1.04 }}
                  transition={{ duration: active ? INTERVAL / 1000 : 0, ease: "linear" }}
                >
                  <Image
                    src={s.image}
                    alt={`${s.name}: ${s.eyebrow}`}
                    width={s.width}
                    height={s.height}
                    priority={i === 0}
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="h-full w-full object-cover object-top lg:w-auto lg:max-w-full lg:object-contain lg:[mask-image:linear-gradient(to_right,transparent,black_14%)]"
                  />
                </motion.div>
                {/* Green fade behind the text (desktop) */}
                <div
                  className="absolute inset-0 hidden bg-gradient-to-r from-accent via-accent/85 via-35% to-transparent to-55% lg:block"
                  aria-hidden="true"
                />
              </div>

              {/* ── Text ── */}
              <div className="container-x relative pb-16 pt-8 lg:flex lg:h-full lg:items-center lg:py-0">
                <motion.div
                  className="max-w-xl lg:max-w-[38%]"
                  initial={false}
                  animate={{ opacity: active ? 1 : 0, y: active || reduce ? 0 : 16 }}
                  transition={{ duration: reduce ? 0 : 0.7, delay: active && !reduce ? 0.2 : 0, ease }}
                >
                  <p className="text-sm font-medium uppercase tracking-[0.14em] text-white/80">{s.eyebrow}</p>
                  {i === 0 ? (
                    <h1 className="mt-3 text-4xl font-bold leading-[1.05] md:text-5xl xl:text-6xl">
                      <span className="text-glow">{s.headline[0]}</span>
                      <br />
                      {s.headline[1]}
                    </h1>
                  ) : (
                    <h2 className="mt-3 text-4xl font-bold leading-[1.05] md:text-5xl xl:text-6xl">
                      <span className="text-glow">{s.headline[0]}</span>
                      <br />
                      {s.headline[1]}
                    </h2>
                  )}
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">{s.sub}</p>
                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <a
                      href={waLink(`Hello Maharshi Organics! I'd like to order: ${s.name}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-accent transition-colors hover:bg-mint"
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
          {/* Arrows: centred on the photo (mobile) / banner (desktop) */}
          <button
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="absolute left-3 top-[45vw] z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-accent backdrop-blur transition-colors hover:bg-white lg:left-6 lg:top-1/2"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="absolute right-3 top-[45vw] z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-accent backdrop-blur transition-colors hover:bg-white lg:right-6 lg:top-1/2"
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-2" role="tablist" aria-label="Choose slide">
            {HERO_SLIDES.map((t, i) => (
              <button
                key={t.image}
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${t.eyebrow}`}
                onClick={() => go(i)}
                className="grid h-6 place-items-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === index ? "w-6 bg-glow" : "w-2 bg-white/50 hover:bg-white/80"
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

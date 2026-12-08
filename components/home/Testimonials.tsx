"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/client";
import { SITE, TESTIMONIALS, waLink } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Customer review carousel. It reads from TESTIMONIALS in lib/site.ts.
 * While that list is empty it shows an honest invitation instead of made-up quotes.
 */
export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = TESTIMONIALS.length;

  const go = useCallback((n: number) => setIndex(((n % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused || reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [count, paused, reduce]);

  if (count === 0) {
    return (
      <section className="container-x section" aria-labelledby="stories">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Customer stories</p>
          <h2 id="stories" className="display-lg mt-4">Your ritual, in your words.</h2>
          <p className="mt-6 leading-relaxed text-ink/60">
            Reviews from our customers will appear here. If you have tried Urja Revitalizing Bath Salt, we would love to hear how it fits into your evenings.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={waLink("Hello Maharshi Organics! I'd like to share my experience with Urja Revitalizing Bath Salt.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Share on WhatsApp
            </a>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Follow on Instagram
            </a>
          </div>
        </FadeIn>
      </section>
    );
  }

  const t = TESTIMONIALS[index];

  return (
    <section
      className="section border-y border-line bg-canvas"
      aria-labelledby="stories"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container-x">
        <FadeIn className="text-center">
          <p className="eyebrow">Customer stories</p>
          <h2 id="stories" className="display-lg mt-4">Your ritual, in your words.</h2>
        </FadeIn>

        <div className="mx-auto mt-14 flex min-h-[260px] max-w-3xl items-center" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={index}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: reduce ? 0 : 0.5, ease }}
              className="w-full text-center"
            >
              <blockquote className="font-display text-3xl leading-snug text-accent md:text-4xl">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-8 text-sm font-bold text-ink">
                {t.name}
                {t.place && <span className="font-normal text-ink/60"> · {t.place}</span>}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous review"
            className="grid h-11 w-11 place-items-center rounded-full border border-line text-accent transition-colors hover:bg-mint"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose review">
            {TESTIMONIALS.map((_, i) => (
              <button key={i} type="button" role="tab" aria-selected={i === index} aria-label={`Review ${i + 1}`} onClick={() => go(i)} className="grid h-6 place-items-center">
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-accent" : "w-1.5 bg-accent/25 hover:bg-accent/50"}`} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next review"
            className="grid h-11 w-11 place-items-center rounded-full border border-line text-accent transition-colors hover:bg-mint"
          >
            <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
}

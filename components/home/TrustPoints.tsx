"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/client";
import { TRUST_POINTS } from "@/lib/site";

/* Custom duotone illustrations: olive line work over a soft sage fill, with clay accents. */
const SAGE = "#fffdf8";
const CLAY = "#a87c4f";

/** A scalloped seal outline: alternating outer / inner points around the centre. */
function rosette(cx: number, cy: number, outer: number, inner: number, points: number) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Certified: an organic seal with a leaf and a tick. */
function SealArt() {
  return (
    <Svg>
      <polygon points={rosette(32, 30, 22, 19, 14)} fill={SAGE} />
      <circle cx="32" cy="30" r="14" />
      <path d="M26 31.5l4 4 8.5-9" strokeWidth={2} />
      <path d="M24 50l-3 10 5-3 3 4 2.5-9" fill={SAGE} />
      <path d="M40 50l3 10-5-3-3 4-2.5-9" fill={SAGE} />
      <path d="M44.5 9.5c3.5-1 6.5.5 7.5 3.5-3.5 1-6.5-.5-7.5-3.5z" fill={CLAY} stroke={CLAY} />
    </Svg>
  );
}

/** Zero chemicals: a seedling rising from clean soil, watered by a single drop. */
function SproutArt() {
  return (
    <Svg>
      <path d="M8 52c6-6 14-8 24-8s18 2 24 8z" fill={SAGE} />
      <path d="M32 44V26" />
      <path d="M32 32c-1-8-7-12-15-11 0 8 6 12 15 11z" fill={SAGE} />
      <path d="M32 27c1-9 8-14 17-13 0 9-7 14-17 13z" fill={SAGE} />
      <path d="M32 27c3-3 6-5 10-7M32 32c-3-2-6-4-10-6" strokeWidth={1.2} />
      <path d="M50 30c0 0 4 4.5 4 7a4 4 0 01-8 0c0-2.5 4-7 4-7z" fill={CLAY} stroke={CLAY} />
      <path d="M14 56h36" strokeWidth={1.2} strokeDasharray="1 4" />
    </Svg>
  );
}

/** No preservatives: a simple glass jar holding nothing but a leaf. */
function JarArt() {
  return (
    <Svg>
      <rect x="21" y="8" width="22" height="7" rx="2" fill={CLAY} stroke={CLAY} />
      <path d="M23 15h18v3c4 2 6 5 6 9v23a6 6 0 01-6 6H23a6 6 0 01-6-6V27c0-4 2-7 6-9z" fill={SAGE} />
      <rect x="21" y="30" width="22" height="16" rx="3" fill="#e3e8d6" />
      <path d="M27.5 42c0-6 4-9.5 9-9.5 0 5.5-3.5 9.5-9 9.5z" />
      <path d="M27.5 42l5-5" strokeWidth={1.2} />
      <path d="M43 22.5c1.5 1.2 2.4 2.7 2.6 4.5" strokeWidth={1.2} />
    </Svg>
  );
}

/** Ethically sourced: rising sun over tended field rows. */
function FieldArt() {
  return (
    <Svg>
      <circle cx="32" cy="24" r="9" fill={CLAY} stroke={CLAY} />
      <path d="M32 8v3M18.5 13.5l2 2M45.5 13.5l-2 2M13 24h3M48 24h3" stroke={CLAY} />
      <path d="M6 40c8-5 17-7 26-7s18 2 26 7v14H6z" fill={SAGE} />
      <path d="M6 40c8-5 17-7 26-7s18 2 26 7" />
      <path d="M32 36v18M22 37l-6 17M42 37l6 17M13 40.5L6 52M51 40.5L58 52" strokeWidth={1.2} />
      <path d="M32 33c-.5-3 1-5.5 4-6.5.5 3-1 5.5-4 6.5z" fill={SAGE} strokeWidth={1.2} />
    </Svg>
  );
}

const ART = [SealArt, SproutArt, JarArt, FieldArt];

/** Trust indicators. Desktop: four cards in a grid. Phones: one card at a time, like a bank card, changed only by the user. */
export default function TrustPoints() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const touchX = useRef<number | null>(null);
  const reduce = useReducedMotion();
  const count = TRUST_POINTS.length;
  const go = (n: number) => setActive((n + count) % count);

  // Phones: move to the next point every 6 seconds. Pauses while a finger is on the card or the
  // visitor prefers reduced motion. Any manual change restarts the timer.
  useEffect(() => {
    if (held || reduce || count < 2) return;
    const t = setTimeout(() => setActive((n) => (n + 1) % count), 6000);
    return () => clearTimeout(t);
  }, [active, held, reduce, count]);

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchX.current;
    touchX.current = null;
    if (start === null) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  };

  return (
    <section className="container-x section !pb-12 md:!pb-16" aria-label="Why choose Maharshi Organics">
      {/* Phones: a single card */}
      <div className="md:hidden">
        <div
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
            setHeld(true);
          }}
          onTouchEnd={(e) => {
            setHeld(false);
            onTouchEnd(e);
          }}
          role="region"
          aria-roledescription="carousel"
          aria-label="Why choose us"
        >
          {(() => {
            const point = TRUST_POINTS[active];
            const Art = ART[active % ART.length];
            return (
              <article
                key={point.title}
                className="relative flex aspect-[1.586/1] w-full flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-accent via-[#2f3b26] to-surface-dark p-6 text-canvas shadow-soft"
              >
                <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-glow/15 blur-2xl" aria-hidden="true" />
                <div className="relative flex items-start justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-xl bg-mint p-2 text-accent">
                    <Art />
                  </span>
                  <span className="font-display text-2xl leading-none text-glow">{String(active + 1).padStart(2, "0")}<span className="text-base text-canvas/50"> / {String(count).padStart(2, "0")}</span></span>
                </div>
                <div className="relative">
                  <h3 className="font-display text-2xl leading-tight text-canvas">{point.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-canvas/75">{point.text}</p>
                </div>
              </article>
            );
          })()}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose a point">
            {TRUST_POINTS.map((p, i) => (
              <button
                key={p.title}
                role="tab"
                aria-selected={i === active}
                aria-label={p.title}
                onClick={() => go(i)}
                className="grid h-6 place-items-center"
              >
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-accent" : "w-2 bg-accent/25"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(active - 1)} aria-label="Previous" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-canvas text-accent">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(active + 1)} aria-label="Next" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-canvas text-accent">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop and tablet: the four-card grid */}
      <Stagger className="hidden grid-cols-4 gap-5 md:grid">
        {TRUST_POINTS.map(({ title, text }, i) => {
          const Art = ART[i % ART.length];
          return (
            <StaggerItem key={title} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-canvas p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-soft">
                <span
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-chip/70 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-60"
                  aria-hidden="true"
                />
                <div className="relative flex items-start justify-between">
                  <span className="grid h-24 w-24 place-items-center rounded-2xl bg-gradient-to-br from-chip to-[#d5ddc4] p-2 text-accent transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105">
                    <Art />
                  </span>
                  <span className="font-display text-3xl leading-none text-sage/70">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="relative mt-6 text-lg leading-snug text-accent">{title}</h3>
                <p className="relative mb-6 mt-2 text-sm leading-relaxed text-ink/60">{text}</p>
                <span
                  className="relative mt-auto block h-0.5 w-10 origin-left rounded-full bg-clay/60 transition-all duration-500 group-hover:w-20 group-hover:bg-clay"
                  aria-hidden="true"
                />
              </article>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

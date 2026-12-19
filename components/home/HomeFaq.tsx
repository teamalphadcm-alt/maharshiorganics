"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FadeIn } from "@/components/client";
import { HOME_FAQS, MORE_FAQS, SITE } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

/** FAQPage structured data for every question in the band, including those behind "View more". */
const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [...HOME_FAQS, ...MORE_FAQS].map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

/**
 * Split FAQ band: a deep olive panel with a radio-style accordion on the left,
 * and a full-height ritual photograph on the right (on top on phones).
 */
export default function HomeFaq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const baseId = useId();
  const [showAll, setShowAll] = useState(false);
  const items = showAll ? [...HOME_FAQS, ...MORE_FAQS] : HOME_FAQS;

  return (
    <section className="py-12 md:py-16" aria-labelledby="home-faq">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <div className="mx-auto w-full max-w-5xl px-4 md:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-surface-dark lg:grid-cols-[1.2fr_1fr]">
          {/* Photograph */}
          <div className="relative h-52 sm:h-64 lg:order-2 lg:h-auto">
            <Image
              src="/faq/bath-ritual.jpg"
              alt="Bath salt being sprinkled into a warm bath beside candles and jars of salts"
              fill
              sizes="(min-width: 1024px) 420px, 100vw"
              className="object-cover object-[50%_35%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-dark/60 to-transparent lg:bg-gradient-to-r lg:from-surface-dark/50 lg:via-transparent" aria-hidden="true" />
          </div>

          {/* Questions */}
          <div className="px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
            <FadeIn>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-glow">Need help?</p>
              <h2 id="home-faq" className="font-display mt-3 text-4xl font-medium leading-none text-white">
                FAQs
              </h2>
            </FadeIn>

            <div className="mt-7 border-t border-white/15 sm:mt-8">
              {items.map((item, i) => {
                const isOpen = open === i;
                const panelId = `${baseId}-panel-${i}`;
                const buttonId = `${baseId}-button-${i}`;
                return (
                  <motion.div
                    key={item.q}
                    initial={reduce ? false : { opacity: 0, x: -28 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.6, delay: Math.min(i, 6) * 0.08, ease }}
                    className="border-b border-white/15"
                  >
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpen(isOpen ? null : i)}
                        className="group flex w-full items-start gap-3.5 py-3.5 text-left"
                      >
                        <span
                          className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${
                            isOpen ? "border-glow" : "border-white/50 group-hover:border-white"
                          }`}
                          aria-hidden="true"
                        >
                          <span className={`h-2 w-2 rounded-full bg-glow transition-transform duration-300 ${isOpen ? "scale-100" : "scale-0"}`} />
                        </span>
                        <span className={`text-[15px] font-bold leading-snug transition-colors sm:text-base ${isOpen ? "text-white" : "text-white/85 group-hover:text-white"}`}>
                          {item.q}
                        </span>
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.4, ease }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-[34px] pr-2 text-sm leading-relaxed text-white/70 sm:text-[15px]">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col items-center gap-3 text-center">
              {MORE_FAQS.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                  className="group inline-flex flex-col items-center gap-1 text-sm font-bold text-white transition-colors hover:text-glow"
                >
                  {showAll ? "View less" : "View more"}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${showAll ? "rotate-180" : "group-hover:translate-y-0.5"}`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              )}
              <p className="text-sm text-white/55">
                Still curious? Call{" "}
                <a href={SITE.phoneHref} className="font-bold text-white underline decoration-glow/60 underline-offset-4 hover:decoration-glow">
                  {SITE.phoneDisplay}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { FEATURED_SALT } from "@/lib/site";

/** Thumbnails in the same order as FEATURED_SALT.ingredients. */
const INGREDIENT_IMAGES = [
  "/ingredients/himalayan-pink-salt.jpg",
  "/ingredients/epsom-salt.jpg",
  "/ingredients/flower-petals-herbs.jpg",
  "/ingredients/rosemary.jpg",
  "/ingredients/essential-oil.jpg",
];

const ease = [0.22, 1, 0.36, 1] as const;
const viewport = { once: true, margin: "-60px" } as const;

/** Each photo pops up with a soft spring, starting slightly small and faded. */
const popIn = {
  initial: { opacity: 0, scale: 0.4 },
  whileInView: { opacity: 1, scale: 1 },
  viewport,
  transition: (delay: number) => ({ type: "spring" as const, stiffness: 240, damping: 18, delay }),
};

/**
 * Natural ingredients — listed exactly as printed on the Urja jar label.
 * Below md (768px): 2-column card grid, fifth card full width and centred.
 * md and up: the horizontal timeline with a connecting line.
 */
export default function Ingredients() {
  const items = FEATURED_SALT.ingredients;

  return (
    <section className="container-x section" aria-labelledby="ingredients">
      <FadeIn className="text-center">
        <div className="flex items-center justify-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-accent/30 sm:w-12" />
          <p className="eyebrow">Natural ingredients</p>
          <span aria-hidden="true" className="h-px w-8 bg-accent/30 sm:w-12" />
        </div>
        <h2 id="ingredients" className="display-lg mx-auto mt-5 max-w-3xl">
          Named plainly, nothing hidden.
        </h2>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-ink/60">
          Every ingredient in Urja Revitalizing Bath Salt is printed on the jar label. Ask us anything about the blend on WhatsApp.
        </p>
      </FadeIn>

      {/* Mobile: 2-column card grid */}
      <Stagger className="mx-auto mt-10 grid max-w-md grid-cols-2 gap-4 md:hidden">
        {items.map((ing, i) => (
          <StaggerItem
            key={ing}
            className={`flex h-full flex-col items-center rounded-2xl border border-line bg-canvas/80 px-3 pb-5 pt-4 text-center shadow-soft ${
              i === 4 ? "col-span-2 w-[calc(50%-0.5rem)] justify-self-center" : ""
            }`}
          >
            <span className="font-display mb-3 rounded-full bg-chip px-3 py-0.5 text-sm leading-6 text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <motion.span
              {...popIn}
              transition={popIn.transition(0.15 + i * 0.12)}
              className="group relative mb-4 block h-24 w-24 overflow-hidden rounded-full ring-4 ring-canvas sm:h-28 sm:w-28"
            >
              {INGREDIENT_IMAGES[i] && (
                <Image
                  src={INGREDIENT_IMAGES[i]}
                  alt={ing}
                  fill
                  sizes="112px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </motion.span>
            <span className="text-sm font-medium leading-snug text-accent">{ing}</span>
          </StaggerItem>
        ))}
      </Stagger>

      {/* Tablet and desktop: horizontal timeline */}
      <div className="mx-auto mt-12 hidden max-w-4xl md:block">
        <ol>
          {/* Numbers */}
          <li className="grid grid-cols-5 gap-4" aria-hidden="true">
            {items.map((_, i) => (
              <motion.span
                key={`n-${i}`}
                initial={{ opacity: 0, y: -6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.1, ease }}
                className="font-display text-center text-base leading-none text-ink/45"
              >
                {String(i + 1).padStart(2, "0")}
              </motion.span>
            ))}
          </li>

          {/* Circles on a connecting line */}
          <li className="relative my-4 grid grid-cols-5 items-center gap-4">
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={viewport}
              transition={{ duration: 1.4, delay: 0.2, ease }}
              className="absolute left-[10%] right-[10%] top-1/2 h-px origin-left bg-accent/25"
            />
            {items.map((ing, i) => (
              <motion.div
                key={`c-${ing}`}
                {...popIn}
                transition={popIn.transition(0.25 + i * 0.12)}
                whileHover={{ scale: 1.06 }}
                className="relative mx-auto aspect-square w-full max-w-[7.5rem] overflow-hidden rounded-full bg-canvas"
              >
                {INGREDIENT_IMAGES[i] && (
                  <Image src={INGREDIENT_IMAGES[i]} alt={ing} fill sizes="120px" className="object-cover" />
                )}
              </motion.div>
            ))}
          </li>

          {/* Labels */}
          <li className="grid grid-cols-5 gap-4">
            {items.map((ing, i) => (
              <motion.span
                key={`l-${ing}`}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ duration: 0.7, delay: 0.55 + i * 0.1, ease }}
                className="text-center text-sm font-semibold leading-snug text-accent"
              >
                {ing}
              </motion.span>
            ))}
          </li>
        </ol>
      </div>
    </section>
  );
}

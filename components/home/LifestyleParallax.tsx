"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { FEATURED_SALT, waLink } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

/** Full-bleed lifestyle band. The photograph drifts slowly against the page as you scroll (parallax). */
export default function LifestyleParallax() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-10%", "10%"]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[480px] items-end sm:min-h-[560px] sm:items-center overflow-hidden bg-surface-dark text-white md:min-h-[680px]" aria-labelledby="lifestyle">
      <motion.div className="absolute inset-x-0 -top-[10%] -bottom-[10%]" style={{ y }} aria-hidden="true">
        <Image
          src="/hero/urja-still-life.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_35%]"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-surface-dark/90 via-surface-dark/50 to-surface-dark/10 sm:bg-gradient-to-r sm:from-surface-dark/90 sm:via-surface-dark/55 sm:to-surface-dark/10" aria-hidden="true" />

      <div className="container-x relative py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reduce ? 0 : 0.9, ease }}
          className="max-w-xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-glow">Slow evenings</p>
          <h2 id="lifestyle" className="font-display mt-4 text-4xl leading-[1.02] sm:mt-5 sm:text-5xl md:text-6xl">
            Soak. Breathe.
            <br />
            <span className="italic text-glow">Begin again.</span>
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-white/80">
            A calming ritual with natural ingredients, made for the end of a long day.
          </p>
          <a
            href={waLink(FEATURED_SALT.orderMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-white px-7 sm:mt-10 sm:w-auto text-sm font-bold text-accent transition-colors duration-200 hover:bg-chip"
          >
            Order your ritual
          </a>
        </motion.div>
      </div>
    </section>
  );
}

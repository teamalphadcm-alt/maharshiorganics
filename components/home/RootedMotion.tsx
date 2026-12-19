"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* Motion helpers for the Rooted brand section. Kept separate so the section itself stays a server component. */

const ease = [0.22, 1, 0.36, 1] as const;
const viewport = { once: true, margin: "-60px" } as const;

/** Fades and lifts a block into place when it scrolls into view. */
export function Rise({
  children,
  delay = 0,
  className,
  style,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className} style={style}>{children}</div>;
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reveals one half of the plant. The shoot grows up from the ground line;
 * the roots spread down from it.
 */
export function PlantDraw({
  part,
  children,
  className,
}: {
  part: "shoot" | "roots";
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const isShoot = part === "shoot";
  return (
    <motion.div
      className={className}
      initial={{ clipPath: isShoot ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={viewport}
      transition={{ duration: isShoot ? 1.4 : 1.8, delay: isShoot ? 0.2 : 0.5, ease }}
    >
      {children}
    </motion.div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { GALLERY, type GalleryCategory } from "@/lib/site";

const CATS = ["All", ...Array.from(new Set(GALLERY.map((g) => g.category)))] as const;

export default function GalleryGrid() {
  const [active, setActive] = useState<GalleryCategory | "All">("All");
  const [open, setOpen] = useState<number | null>(null);

  const list = useMemo(() => GALLERY.filter((g) => active === "All" || g.category === active), [active]);

  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + list.length) % list.length)),
    [list.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, step]);

  const current = open === null ? null : list[open];

  return (
    <div>
      <div className="-mx-6 flex gap-6 overflow-x-auto border-b border-line px-6 pb-6 lg:mx-0 lg:flex-wrap lg:px-0">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            aria-pressed={active === c}
            className={`shrink-0 pb-1 text-sm transition-colors ${
              active === c ? "border-b border-leaf-900 text-leaf-900" : "border-b border-transparent text-ink/60 hover:text-leaf-900"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <motion.div layout className="mt-10 grid auto-rows-[220px] grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((g, i) => (
            <motion.button
              layout
              key={g.caption}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35 }}
              onClick={() => setOpen(i)}
              aria-label={`View: ${g.caption}`}
              className={`group relative overflow-hidden rounded-2xl border border-line bg-leaf-50 text-left ${g.tall ? "row-span-2" : ""}`}
            >
              {g.src ? (
                <Image
                  src={g.src}
                  alt={g.caption}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-5xl transition-transform duration-500 group-hover:scale-110" aria-hidden="true">
                  {g.emoji}
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-10 text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                {g.caption}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 md:p-10"
          >
            <button onClick={() => setOpen(null)} aria-label="Close" className="absolute right-4 top-4 rounded-full p-2 text-white/80 hover:text-white">
              <X className="h-6 w-6" />
            </button>
            {list.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous" className="absolute left-2 rounded-full p-2 text-white/80 hover:text-white md:left-6">
                  <ChevronLeft className="h-8 w-8" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next" className="absolute right-2 rounded-full p-2 text-white/80 hover:text-white md:right-6">
                  <ChevronRight className="h-8 w-8" />
                </button>
              </>
            )}
            <figure onClick={(e) => e.stopPropagation()} className="flex w-full max-w-4xl flex-col items-center">
              <div className="relative flex h-[70vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-leaf-50">
                {current.src ? (
                  <Image src={current.src} alt={current.caption} fill sizes="90vw" className="object-contain" />
                ) : (
                  <span className="text-8xl" aria-hidden="true">{current.emoji}</span>
                )}
              </div>
              <figcaption className="mt-4 text-center text-sm text-white/90">
                <span className="mr-2 text-xs font-bold uppercase tracking-[0.14em] text-white/60">{current.category}</span>
                {current.caption}
              </figcaption>
            </figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

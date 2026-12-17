import type { ReactNode } from "react";

/** Centred card used by the sign-in, sign-up and verification pages. */
export default function AuthShell({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="bg-mint py-16 sm:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-canvas p-8 shadow-soft sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{eyebrow}</p>
          <h1 className="font-display mt-2 text-3xl text-accent">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-ink/65">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}

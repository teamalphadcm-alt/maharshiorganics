import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { FadeIn } from "@/components/client";
import { SITE, waLink } from "@/lib/site";

/** Brand credibility: who we are and where to find us. Uses only facts already published on the site. */
export default function BrandStory() {
  return (
    <section className="container-x section" aria-labelledby="brand">
      <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
        <FadeIn className="rounded-3xl border border-line bg-canvas p-6 sm:p-8 md:p-14">
          <p className="eyebrow">Brand credibility</p>
          <h2 id="brand" className="display-lg mt-4">Rooted in honesty, grown with care.</h2>
          <p className="mt-6 max-w-xl leading-relaxed text-ink/60">
            Sri Maharshi Organics helps people live better, healthier lives by providing 100% certified, authentic organic food. We refuse synthetic inputs, chemical pesticides and artificial preservatives, and we answer every question about where our products come from.
          </p>
          <blockquote className="font-display mt-8 border-l-2 border-clay pl-5 text-xl sm:mt-10 sm:pl-6 sm:text-2xl italic leading-snug text-accent">
            Food the way the sages ate it.
          </blockquote>
        </FadeIn>

        <FadeIn delay={0.1} className="flex flex-col justify-between rounded-3xl bg-accent p-8 text-white sm:p-8 md:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-glow">Visit us</p>
            <p className="font-display mt-4 text-2xl leading-tight sm:text-3xl">Maharshi Organics, Rajajinagar</p>
            <address className="mt-5 space-y-1 text-sm not-italic leading-relaxed text-white/75">
              {SITE.addressLines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </address>
          </div>

          <div className="mt-8 space-y-4 sm:mt-10 sm:space-y-3">
            <a href={SITE.phoneHref} className="flex items-center gap-3 text-base font-bold text-white transition-colors hover:text-glow">
              <Phone className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              {SITE.phoneDisplay}
            </a>
            <a href={SITE.mapsLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm font-bold text-white/85 transition-colors hover:text-white">
              <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Get directions
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm font-bold text-white/85 transition-colors hover:text-white">
              Message us on WhatsApp
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

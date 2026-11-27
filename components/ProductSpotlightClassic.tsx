import Image from "next/image";
import { Flower2, Leaf, Phone, Smile, Sparkles } from "lucide-react";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { WhatsAppIcon } from "@/components/SiteChrome";
import { SITE, waLink } from "@/lib/site";

const URJA = {
  name: "Urja Revitalizing Salt",
  type: "Artisanal Bath Salts",
  tagline: "From Negative to Positive Energy",
  image: "/products/urja-revitalizing-salt.png",
  benefits: [
    { icon: Leaf, label: "100% Natural" },
    { icon: Flower2, label: "Relaxes Mind & Body" },
    { icon: Sparkles, label: "Detox & Rejuvenate" },
    { icon: Smile, label: "Mood Upliftment" },
  ],
  ingredients: ["Himalayan Pink Rock Salt", "Epsom Salt", "Dried Flower Petals (Rose, Chamomile) & Herbs", "Essential Special Blend Oil"],
  orderMessage: "Hello Maharshi Organics! I'd like to order Urja Revitalizing Salt (Artisanal Bath Salts).",
};

/** Urja spotlight, used on the home page. */
export default function ProductSpotlightClassic() {
  return (
    <div className="rounded-3xl border border-line bg-canvas p-6 md:p-12">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        {/* Poster */}
        <FadeIn className="mx-auto w-full max-w-md">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-mint">
            <Image src={URJA.image} alt={`${URJA.name} — ${URJA.type} by ${SITE.name}`} fill sizes="(min-width: 1024px) 448px, 90vw" className="object-contain" />
          </div>
        </FadeIn>

        {/* Copy */}
        <div>
          <FadeIn>
            <p className="inline-flex items-center gap-2 rounded-full bg-chip px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-surface-dark">
              <Sparkles className="h-3.5 w-3.5" /> New Launch · {URJA.type}
            </p>
            <h2 className="heading-lg mt-5">{URJA.name}</h2>
            <p className="mt-3 text-xl font-medium text-leaf-500">&ldquo;{URJA.tagline}&rdquo;</p>
          </FadeIn>

          <Stagger className="mt-7 flex flex-wrap gap-2">
            {URJA.benefits.map(({ icon: Icon, label }) => (
              <StaggerItem key={label}>
                <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3.5 py-2 text-sm font-medium text-accent">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
              </StaggerItem>
            ))}
          </Stagger>

          <FadeIn delay={0.1}>
            <p className="eyebrow mt-9">Ingredients</p>
          </FadeIn>
          <Stagger className="mt-3 grid grid-cols-2 gap-3">
            {URJA.ingredients.map((ing) => (
              <StaggerItem key={ing} className="flex items-start gap-2.5 rounded-xl border border-line p-4">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span className="text-sm leading-snug text-ink/60">{ing}</span>
              </StaggerItem>
            ))}
          </Stagger>

          <FadeIn delay={0.2}>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={waLink(URJA.orderMessage)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
              </a>
              <a href={SITE.phoneHref} className="btn-secondary">
                <Phone className="h-5 w-5" /> Call to order
              </a>
            </div>
            <p className="mt-4 text-xs text-ink/60">Marketed by {SITE.name}</p>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}

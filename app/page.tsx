import Link from "next/link";
import { ArrowRight, BadgeCheck, Ban, FlaskConicalOff, HandHeart, MapPin, Phone, Truck } from "lucide-react";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { WhatsAppIcon } from "@/components/SiteChrome";
import ProductSpotlightClassic from "@/components/ProductSpotlightClassic";
import HeroSlideshow from "@/components/HeroSlideshow";
import { SITE, waLink } from "@/lib/site";

export const metadata = {
  alternates: { canonical: "/" },
};

const TRUST = [
  { icon: BadgeCheck, title: "100% Certified", text: "Every product meets the norms of an organic certifying body." },
  { icon: FlaskConicalOff, title: "Zero Chemicals", text: "No chemical fertilizers, pesticides or synthetic inputs." },
  { icon: Ban, title: "No Preservatives", text: "Nothing artificial added during processing or packing." },
  { icon: HandHeart, title: "Ethically Sourced", text: "Partnerships with farmers who share our honesty." },
];

const PROOF = ["100% Certified Organic", "Zero Chemicals", "Rajajinagar, Bengaluru", "Order on WhatsApp"];

export default function HomePage() {
  return (
    <>
      {/* ───────── HERO ───────── */}
      <HeroSlideshow />

      {/* ───────── PROOF STRIP ───────── */}
      <div className="overflow-hidden border-y border-line bg-canvas" aria-label="Why shop with us">
        <div className="marquee flex h-10 w-max items-center">
          {[...PROOF, ...PROOF, ...PROOF, ...PROOF].map((m, i) => (
            <span key={i} className="promo-strip flex items-center gap-6 px-6 whitespace-nowrap" aria-hidden={i >= PROOF.length}>
              {m} <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* ───────── TRUST ───────── */}
      <section className="container-x section">
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <StaggerItem key={title} className="card p-6 transition-colors duration-200 hover:border-accent">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-mint text-accent">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg text-accent">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ───────── ABOUT TEASER ───────── */}
      <section className="container-x pb-16 md:pb-24">
        <div className="grid items-center gap-10 rounded-3xl border border-line bg-canvas p-6 md:p-12 lg:grid-cols-2">
          <FadeIn>
            <p className="eyebrow">Why we exist</p>
            <h2 className="heading-lg mt-4">Food today is tainted. We chose a different path.</h2>
            <p className="mt-6 leading-relaxed text-ink/60">
              So much of what we eat is grown or manufactured with chemicals and pesticides — and too often, inorganic products are sold
              disguised as organic. Maharshi Organics was created to deliver natural, pure and genuinely organic food, sourced only from
              people who share our commitment to being genuine, authentic and honest.
            </p>
            <Link href="/about" className="btn-primary mt-8">
              Read our story <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeIn>
          <Stagger className="grid grid-cols-2 gap-4">
            {[
              { k: "100%", v: "Certified organic range" },
              { k: "0", v: "Chemical pesticides or fertilizers" },
              { k: "0", v: "Artificial preservatives" },
              { k: "1", v: "Promise — honesty, always" },
            ].map((s) => (
              <StaggerItem key={s.v} className="rounded-2xl bg-mint p-6">
                <p className="text-5xl font-extrabold tracking-tight text-accent">{s.k}</p>
                <p className="mt-2 text-sm text-ink/60">{s.v}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────── PRODUCT SPOTLIGHT ───────── */}
      <section className="container-x pb-16 md:pb-24" aria-label="Product spotlight: Urja Revitalizing Salt">
        <ProductSpotlightClassic />
      </section>

      {/* ───────── HOW IT WORKS ───────── */}
      <section className="border-y border-line bg-canvas">
        <div className="container-x section">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Easy ordering</p>
            <h2 className="heading-lg mt-3">Three simple ways to shop</h2>
          </FadeIn>
          <Stagger className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { icon: WhatsAppIcon, n: "01", t: "WhatsApp us", d: "Send your list — we confirm availability and prices right away.", href: waLink(), cta: "Start chat" },
              { icon: Phone, n: "02", t: "Give us a call", d: "Speak to our team for product advice or a monthly grocery order.", href: SITE.phoneHref, cta: SITE.phoneDisplay },
              { icon: Truck, n: "03", t: "Visit the store", d: "Walk in near Bhasyam Circle, next to A2B, Rajajinagar.", href: SITE.mapsLink, cta: "Get directions" },
            ].map(({ icon: Icon, n, t, d, href, cta }) => (
              <StaggerItem key={n} className="relative rounded-2xl bg-mint p-6 md:p-8">
                <span className="absolute right-6 top-6 text-4xl font-extrabold text-leaf-100">{n}</span>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-6 text-xl text-accent">{t}</h3>
                <p className="mt-2 text-ink/60">{d}</p>
                <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="link-quiet mt-6">
                  {cta} <ArrowRight className="h-4 w-4" />
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────── VISIT / MAP ───────── */}
      <section className="container-x section">
        <div className="grid overflow-hidden rounded-3xl border border-line bg-canvas lg:grid-cols-5">
          <FadeIn className="p-6 md:p-12 lg:col-span-2">
            <p className="eyebrow">Visit us</p>
            <h2 className="heading-lg mt-3">Come say namaste.</h2>
            <address className="mt-6 space-y-1 not-italic text-ink/60">
              {SITE.addressLines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </address>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={SITE.mapsLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <MapPin className="h-4 w-4" /> Directions
              </a>
              <a href={SITE.phoneHref} className="btn-secondary">
                <Phone className="h-4 w-4" /> Call store
              </a>
            </div>
          </FadeIn>
          <div className="min-h-[340px] lg:col-span-3">
            <iframe title="Maharshi Organics on Google Maps" src={SITE.mapsEmbed} className="h-full min-h-[340px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="container-x pb-20 md:pb-28">
        <FadeIn className="mx-auto max-w-4xl rounded-3xl border border-line bg-canvas px-6 py-14 text-center md:px-16">
          <h2 className="heading-lg">Ready to eat the way nature intended?</h2>
          <p className="mx-auto mt-5 max-w-xl text-ink/60">Send us your grocery list on WhatsApp and switch your kitchen to genuine organic today.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={waLink("Hello! Here's my grocery list:")} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <WhatsAppIcon className="h-5 w-5" /> Send my list
            </a>
            <a href={SITE.phoneHref} className="btn-secondary">
              <Phone className="h-5 w-5" /> {SITE.phoneDisplay}
            </a>
          </div>
        </FadeIn>
      </section>
    </>
  );
}

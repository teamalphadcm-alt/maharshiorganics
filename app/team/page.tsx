import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { FOUNDERS, SITE, TEAM, waLink, type TeamMember } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Team — Founders & People Behind Maharshi Organics",
  description:
    "Meet the founders and team behind Sri Maharshi Organics, Rajajinagar, Bengaluru: the people who source, check and bring you certified organic food and natural bath salts.",
  alternates: { canonical: "/team" },
};

const TINTS = ["bg-chip", "bg-[#efe4d2]", "bg-[#dfe6d6]", "bg-[#e9e3d3]"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase();
}

/** Portrait, or a tinted tile with initials until a photo is added. */
function Portrait({ m, tint, sizes, big = false }: { m: TeamMember; tint: string; sizes: string; big?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${big ? "aspect-[4/5] rounded-3xl" : "aspect-square rounded-2xl"} ${m.image ? "bg-chip" : `${tint} grid-texture`}`}>
      {m.image ? (
        <Image
          src={m.image}
          alt={`${m.name}, ${m.role} at ${SITE.name}`}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <span
          className={`font-display absolute inset-0 grid place-items-center text-accent/70 ${big ? "text-7xl sm:text-8xl" : "text-4xl sm:text-5xl"}`}
          aria-hidden="true"
        >
          {initials(m.name)}
        </span>
      )}
    </div>
  );
}

function Socials({ m }: { m: TeamMember }) {
  if (!m.linkedin && !m.instagram) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-4">
      {m.linkedin && (
        <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="link-quiet">
          LinkedIn <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </a>
      )}
      {m.instagram && (
        <a href={m.instagram} target="_blank" rel="noopener noreferrer" className="link-quiet">
          Instagram <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

export default function TeamPage() {
  const [founder, ...coFounders] = FOUNDERS;

  return (
    <>
      <PageHero
        crumb="Team"
        eyebrow="Our people"
        title="The people behind Maharshi Organics."
        subtitle="A small team in Rajajinagar, Bengaluru, who source, check and stand behind everything on our shelves."
      />

      {/* Founder */}
      {founder && (
        <section className="container-x section" aria-labelledby="founder">
          <div className="group grid items-center gap-10 md:grid-cols-[5fr_7fr] md:gap-14 lg:gap-20">
            <FadeIn className="mx-auto w-full max-w-sm md:max-w-none">
              <Portrait m={founder} tint={TINTS[0]} sizes="(min-width: 768px) 40vw, 90vw" big />
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="eyebrow">{founder.role}</p>
              <h2 id="founder" className="display-lg mt-4">{founder.name}</h2>
              {founder.bio && <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/65">{founder.bio}</p>}
              <blockquote className="font-display mt-8 border-l-2 border-clay pl-5 text-xl italic leading-snug text-accent sm:pl-6 sm:text-2xl">
                Food the way the sages ate it.
              </blockquote>
              <Socials m={founder} />
            </FadeIn>
          </div>
        </section>
      )}

      {/* Co-founders */}
      {coFounders.length > 0 && (
        <section className="border-y border-line bg-canvas" aria-labelledby="co-founders">
          <div className="container-x section">
            <FadeIn className="max-w-xl">
              <p className="eyebrow">Co-founders</p>
              <h2 id="co-founders" className="display-lg mt-4">Building it together.</h2>
            </FadeIn>
            <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 md:mt-14 lg:gap-8">
              {coFounders.map((m, i) => (
                <StaggerItem key={`${m.name}-${i}`} className="h-full">
                  <article className="group grid h-full gap-6 rounded-3xl border border-line bg-mint/50 p-5 sm:p-6 lg:grid-cols-[2fr_3fr] lg:items-center">
                    <Portrait m={m} tint={TINTS[(i + 1) % TINTS.length]} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 45vw, 90vw" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{m.role}</p>
                      <h3 className="mt-2 text-2xl text-accent">{m.name}</h3>
                      {m.bio && <p className="mt-3 text-sm leading-relaxed text-ink/65">{m.bio}</p>}
                      <Socials m={m} />
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* Team */}
      {TEAM.length > 0 && (
        <section className="container-x section" aria-labelledby="team">
          <FadeIn className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">The team</p>
              <h2 id="team" className="display-lg mt-4">Faces you&apos;ll meet.</h2>
            </div>
            <p className="max-w-sm text-ink/60">From the store counter to the farms we work with, these are the people who look after your order.</p>
          </FadeIn>
          <Stagger className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:mt-14 lg:grid-cols-4">
            {TEAM.map((m, i) => (
              <StaggerItem key={`${m.name}-${m.role}`} className="group">
                <Portrait m={m} tint={TINTS[i % TINTS.length]} sizes="(min-width: 1024px) 25vw, 50vw" />
                <h3 className="mt-4 text-base text-accent sm:text-lg">{m.name}</h3>
                <p className="mt-1 text-sm text-ink/60">{m.role}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Join us */}
      <section className="container-x pb-16 md:pb-24" aria-labelledby="join">
        <FadeIn className="flex flex-col gap-6 rounded-3xl bg-accent px-6 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between md:px-14 md:py-14">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-glow">Work with us</p>
            <h2 id="join" className="font-display mt-3 text-3xl leading-tight sm:text-4xl">Care about honest, organic food?</h2>
            <p className="mt-3 text-white/75">We&apos;re always happy to hear from people who share our values: farmers, producers and future teammates.</p>
          </div>
          <a
            href={waLink("Hello Maharshi Organics! I'd like to work with your team.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-full bg-white px-7 text-sm font-bold text-accent transition-colors hover:bg-chip sm:w-auto"
          >
            Get in touch
          </a>
        </FadeIn>
      </section>

      <CtaBand />
    </>
  );
}

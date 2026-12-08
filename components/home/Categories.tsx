import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Flower2, Leaf, Smile, Sparkles } from "lucide-react";
import { FadeIn, Stagger, StaggerItem } from "@/components/client";

const BENEFITS = [
  { icon: Leaf, title: "100% Natural", text: "Built from mineral salts, flower petals and herbs." },
  { icon: Flower2, title: "Relax Mind & Body", text: "A slow, calming soak at the end of the day." },
  { icon: Sparkles, title: "Detox & Rejuvenate", text: "A simple ritual to refresh body and mind." },
  { icon: Smile, title: "Mood Upliftment", text: "A familiar, uplifting end to a busy day." },
];

/** Shop by category + wellness benefits. */
export default function Categories() {
  return (
    <section className="container-x section" aria-labelledby="shop-by-category">
      <FadeIn className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Shop by category</p>
          <h2 id="shop-by-category" className="display-lg mt-4">Begin with the bath.</h2>
        </div>
        <p className="max-w-sm text-ink/60">Bathing salt is available now. More categories are on the way.</p>
      </FadeIn>

      <Stagger className="mt-12 grid gap-5">
        <StaggerItem>
          <Link
            href="#bathing-salt"
            className="group relative flex h-full min-h-[380px] overflow-hidden rounded-3xl bg-chip transition-shadow duration-500 hover:shadow-soft"
          >
            <div className="absolute inset-0 transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]">
              <Image
                src="/hero/urja-jar.png"
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover object-[50%_40%]"
                aria-hidden="true"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-surface-dark/75 via-surface-dark/10 to-transparent" aria-hidden="true" />
            <div className="relative mt-auto flex w-full items-end justify-between gap-4 p-7 text-white md:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-glow">Available now</p>
                <p className="font-display mt-2 text-4xl leading-none">Bathing salts</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                <ArrowUpRight className="h-5 w-5" strokeWidth={1.75} />
              </span>
            </div>
          </Link>
        </StaggerItem>

      </Stagger>

      <Stagger className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <StaggerItem key={title} className="bg-canvas p-7 transition-colors duration-300 hover:bg-mint">
            <Icon className="h-6 w-6 text-clay" strokeWidth={1.5} aria-hidden="true" />
            <h3 className="mt-5 text-lg text-accent">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/60">{text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

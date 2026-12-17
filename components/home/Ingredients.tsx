import Image from "next/image";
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

/** Natural ingredients — listed exactly as printed on the Urja jar label. */
export default function Ingredients() {
  return (
    <section className="container-x section" aria-labelledby="ingredients">
      <div className="grid gap-10 md:gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <FadeIn className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Natural ingredients</p>
          <h2 id="ingredients" className="display-lg mt-4">Named plainly, nothing hidden.</h2>
          <p className="mt-6 max-w-md leading-relaxed text-ink/60">
            Every ingredient in Urja Revitalizing Bath Salt is printed on the jar label. Ask us anything about the blend on WhatsApp.
          </p>
        </FadeIn>

        <Stagger className="divide-y divide-line border-y border-line">
          {FEATURED_SALT.ingredients.map((ing, i) => (
            <StaggerItem key={ing} className="group flex items-center gap-4 py-4 transition-colors sm:gap-6 sm:py-5 duration-300 hover:bg-mint/60 md:px-4">
              <span className="font-display w-10 shrink-0 text-2xl leading-none sm:w-12 sm:text-3xl text-sage transition-colors group-hover:text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              {INGREDIENT_IMAGES[i] && (
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-canvas shadow-soft transition-transform duration-500 group-hover:scale-110 sm:h-16 sm:w-16">
                  <Image src={INGREDIENT_IMAGES[i]} alt="" fill sizes="64px" className="object-cover" />
                </span>
              )}
              <span className="text-base font-medium text-accent sm:text-lg">{ing}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

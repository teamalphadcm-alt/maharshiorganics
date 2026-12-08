import { FadeIn, Stagger, StaggerItem } from "@/components/client";
import { FEATURED_SALT } from "@/lib/site";

/** Natural ingredients — listed exactly as printed on the Urja jar label. */
export default function Ingredients() {
  return (
    <section className="container-x section" aria-labelledby="ingredients">
      <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <FadeIn className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Natural ingredients</p>
          <h2 id="ingredients" className="display-lg mt-4">Named plainly, nothing hidden.</h2>
          <p className="mt-6 max-w-md leading-relaxed text-ink/60">
            Every ingredient in Urja Revitalizing Bath Salt is printed on the jar label. Ask us anything about the blend on WhatsApp.
          </p>
        </FadeIn>

        <Stagger className="divide-y divide-line border-y border-line">
          {FEATURED_SALT.ingredients.map((ing, i) => (
            <StaggerItem key={ing} className="group flex items-center gap-6 py-6 transition-colors duration-300 hover:bg-mint/60 md:px-4">
              <span className="font-display w-12 shrink-0 text-3xl leading-none text-sage transition-colors group-hover:text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-lg font-medium text-accent">{ing}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

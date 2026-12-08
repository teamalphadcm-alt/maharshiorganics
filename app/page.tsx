import { BadgeCheck, Ban, FlaskConicalOff, HandHeart } from "lucide-react";
import { FadeIn, FaqAccordion, Stagger, StaggerItem } from "@/components/client";
import HeroSlideshow from "@/components/HeroSlideshow";
import Categories from "@/components/home/Categories";
import FeaturedSalt from "@/components/home/FeaturedSalt";
import CollectionCarousel from "@/components/home/CollectionCarousel";
import Testimonials from "@/components/home/Testimonials";
import Ingredients from "@/components/home/Ingredients";
import BrandStory from "@/components/home/BrandStory";
import LifestyleParallax from "@/components/home/LifestyleParallax";
import Newsletter from "@/components/home/Newsletter";
import ShopReels from "@/components/home/ShopReels";
import { HOME_FAQS, SITE, TRUST_POINTS } from "@/lib/site";

export const metadata = {
  alternates: { canonical: "/" },
};

const TRUST_ICONS = [BadgeCheck, FlaskConicalOff, Ban, HandHeart];
const PROOF = ["100% Certified Organic", "Zero Chemicals", "No Preservatives", "Rajajinagar, Bengaluru", "Order on WhatsApp"];

export default function HomePage() {
  return (
    <>
      {/* 1 · Hero */}
      <HeroSlideshow />

      {/* 2 · Promotional marquee */}
      <div className="overflow-hidden border-b border-line bg-canvas" aria-label="Why shop with us">
        <div className="group flex h-12 w-max items-center">
          <div className="marquee flex w-max items-center" aria-hidden="true">
            {[...PROOF, ...PROOF, ...PROOF, ...PROOF].map((m, i) => (
              <span key={i} className="promo-strip flex items-center gap-6 whitespace-nowrap px-6">
                {m}
                <span className="h-1.5 w-1.5 rounded-full bg-clay" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3 · Trust indicators */}
      <section className="container-x section !pb-12 md:!pb-16" aria-label="Trust indicators">
        <Stagger className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {TRUST_POINTS.map(({ title, text }, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <StaggerItem key={title} className="flex flex-col items-start gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-chip text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="text-lg text-accent">{title}</h3>
                <p className="text-sm leading-relaxed text-ink/60">{text}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* 4 · Shop by category / wellness benefits */}
      <Categories />

      {/* 5 · Featured bathing salt */}
      <FeaturedSalt />

      {/* 6 · Bundles & collection */}
      <CollectionCarousel />

      {/* 7 · Customer testimonials */}
      <Testimonials />

      {/* 8 · Natural ingredients */}
      <Ingredients />

      {/* 9 · FAQs */}
      <section className="container-x section" aria-labelledby="home-faq">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <FadeIn className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">Questions</p>
            <h2 id="home-faq" className="display-lg mt-4">Frequently asked.</h2>
            <p className="mt-6 max-w-md leading-relaxed text-ink/60">
              Can&apos;t find your answer? Message us on WhatsApp or call{" "}
              <a href={SITE.phoneHref} className="font-bold text-accent underline decoration-clay underline-offset-4">
                {SITE.phoneDisplay}
              </a>
              .
            </p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <FaqAccordion items={HOME_FAQS} />
          </FadeIn>
        </div>
      </section>

      {/* 10 · Brand credibility */}
      <BrandStory />

      {/* 11 · Lifestyle imagery */}
      <LifestyleParallax />

      {/* 11b · Shop our reels */}
      <div className="pt-16 md:pt-24">
        <ShopReels />
      </div>

      {/* 12 · Newsletter (footer follows from the root layout) */}
      <div className="pt-24 md:pt-32">
        <Newsletter />
      </div>
    </>
  );
}

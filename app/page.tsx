import HeroSlideshow from "@/components/HeroSlideshow";
import TrustPoints from "@/components/home/TrustPoints";
import HomeFaq from "@/components/home/HomeFaq";
import FeaturedSalt from "@/components/home/FeaturedSalt";
import ProductShowcase from "@/components/home/ProductShowcase";
import Testimonials from "@/components/home/Testimonials";
import Ingredients from "@/components/home/Ingredients";
import BrandStory from "@/components/home/BrandStory";
import LifestyleParallax from "@/components/home/LifestyleParallax";
import Newsletter from "@/components/home/Newsletter";
import ShopReels from "@/components/home/ShopReels";

export const metadata = {
  alternates: { canonical: "/" },
};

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
      <TrustPoints />

      {/* 5 · Shop: product cards with pack options */}
      <ProductShowcase />

      {/* 6 · Featured bathing salt */}
      <FeaturedSalt />

      {/* 7 · Customer testimonials */}
      <Testimonials />

      {/* 8 · Natural ingredients */}
      <Ingredients />

      {/* 9 · FAQs */}
      <HomeFaq />

      {/* 10 · Brand credibility */}
      <BrandStory />

      {/* 11 · Lifestyle imagery */}
      <LifestyleParallax />

      {/* 11b · Shop our reels */}
      <div className="pt-16 md:pt-24">
        <ShopReels />
      </div>

      {/* 12 · Newsletter (footer follows from the root layout) */}
      <div className="pt-12 md:pt-32">
        <Newsletter />
      </div>
    </>
  );
}

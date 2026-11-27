import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import GalleryGrid from "@/components/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery — Our Store, Products & Farms",
  description:
    "Photos from Maharshi Organics, Rajajinagar, Bengaluru — our store, organic millets, cold-pressed oils, spices, the farms we source from and our community.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        crumb="Gallery"
        eyebrow="A look inside"
        title="From our farms to your kitchen."
        subtitle="A glimpse of our store in Rajajinagar, the organic staples on our shelves and the growers behind them."
      />

      <section className="container-x section">
        <GalleryGrid />
      </section>

      <CtaBand title="Come see it in person" text="Visit our store near Bhasyam Circle, Rajajinagar — or message us to ask what's in stock today." />
    </>
  );
}

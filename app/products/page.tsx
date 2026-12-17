import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import ProductSpotlight from "@/components/ProductSpotlight";
import { Stagger, StaggerItem } from "@/components/client";
import ShopGrid from "@/components/shop/ShopGrid";
import { listStorefrontProducts } from "@/lib/server/storefront";
import { PRODUCTS, SITE, waLink } from "@/lib/site";

// Reads the product catalogue, so render per request (the build has no database access).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Organic Products — Millets, Oils, Dals, Spices & More",
  description:
    "Browse certified organic millets, unpolished dals, cold-pressed oils, spices, jaggery, honey, Himalayan pink rock salt, flours, dry fruits and bath salts — including our new Urja Revitalizing Salt, a Himalayan pink salt bath blend — at Maharshi Organics, Rajajinagar, Bengaluru.",
  alternates: { canonical: "/products" },
};

const itemList = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Maharshi Organics Products",
  itemListElement: PRODUCTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "Product", name: p.name, description: p.desc, category: p.category, brand: { "@type": "Brand", name: SITE.name } },
  })),
};

export default async function ProductsPage() {
  const products = await listStorefrontProducts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <PageHero
        crumb="Products"
        eyebrow="Our range"
        title="Certified organic, shelf to kitchen."
        subtitle="Millets, dals, cold-pressed oils, spices, sweeteners and more — all grown and processed without chemical fertilizers, pesticides or preservatives."
      />

      <section className="container-x pt-16" aria-label="New launch: Urja Revitalizing Salt">
        <ProductSpotlight size="compact" />
      </section>

      <section className="container-x py-16 md:py-20" aria-label="Shop online">
        <h2 className="font-display text-3xl text-leaf-900">Shop online</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/60">
          Add what you need to your cart and check out with Razorpay. Delivery charges are shown once you enter your pincode.
        </p>
        <div className="mt-10">
          {products.length > 0 ? (
            <ShopGrid products={products} />
          ) : (
            <div className="rounded-2xl border border-line bg-canvas p-8 text-center">
              <p className="text-ink/70">Our online shop is being stocked. For today&apos;s range and prices, message us on WhatsApp.</p>
              <a href={waLink("Hello Maharshi Organics! I'd like to know what is available today.")} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 inline-flex">
                Message on WhatsApp
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="container-x pb-20">
        <Stagger className="grid gap-10 border-t border-line pt-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
          {[
            { t: "Even more in store", d: "Our Rajajinagar shop stocks a wider range than we list online — just ask." },
            { t: "Monthly grocery lists", d: "Send your regular list on WhatsApp and we'll keep it ready for you." },
            { t: "Prices on request", d: "Prices change with harvests, so message us for today's rates and stock." },
          ].map(({ t, d }) => (
            <StaggerItem key={t} className="md:px-8 md:first:pl-0 md:last:pr-0">
              <h3 className="text-xl text-leaf-900">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{d}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <CtaBand title="Looking for something specific?" text="Tell us what you need — we'll check availability and share the price on WhatsApp." />
    </>
  );
}

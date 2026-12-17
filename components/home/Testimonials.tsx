"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { FadeIn } from "@/components/client";
import ScrollRow from "@/components/home/ScrollRow";
import { Stars, initials } from "@/components/home/shop-ui";
import { SHOP_PRODUCTS, SHOWN_REVIEWS, SITE, waLink, type Testimonial } from "@/lib/site";

const SHARE_MESSAGE = "Hello Maharshi Organics! I'd like to share my experience with Urja Revitalizing Bath Salt.";

const AVATAR_TINTS = ["bg-chip text-accent", "bg-[#efe4d2] text-earth-700", "bg-glow/60 text-accent", "bg-[#dfe6d6] text-accent"];

function ReviewCard({ t, tint }: { t: Testimonial; tint: string }) {
  const product = SHOP_PRODUCTS.find((p) => p.id === t.productId);

  return (
    <figure className="flex h-full flex-col rounded-3xl border border-line bg-canvas p-6 transition-shadow duration-300 hover:shadow-soft sm:p-7">
      <figcaption className="flex items-center gap-4">
        <span className={`font-display grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl ${tint}`} aria-hidden="true">
          {initials(t.name)}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-bold text-ink">{t.name}</span>
          {t.verified ? (
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/60">
              <BadgeCheck className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
              Verified customer
            </span>
          ) : (
            t.place && <span className="mt-0.5 block truncate text-xs text-ink/55">{t.place}, Bengaluru</span>
          )}
        </span>
      </figcaption>

      <div className="mt-6">
        <Stars value={t.rating ?? 5} />
      </div>
      {t.title && <p className="mt-4 text-lg font-bold leading-snug text-accent">{t.title}</p>}
      <blockquote className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{t.quote}</blockquote>

      {product && (
        <a href="#shop" className="group mt-6 flex items-center gap-3.5 border-t border-line pt-5">
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-chip">
            {product.image ? (
              <Image src={product.image} alt="" fill sizes="56px" className={`object-cover ${product.imagePos ?? ""}`} />
            ) : (
              <span className="grid h-full place-items-center text-2xl" aria-hidden="true">
                {product.emoji}
              </span>
            )}
          </span>
          <span className="min-w-0">
            <span className="line-clamp-2 text-sm font-bold leading-snug text-ink">
              {product.name}
              <span className="font-normal text-ink/55"> · {product.detail.split(" · ")[0]}</span>
            </span>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-accent underline decoration-accent/30 underline-offset-4 transition-colors group-hover:decoration-accent">
              Shop now <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </span>
          </span>
        </a>
      )}
    </figure>
  );
}

/**
 * Customer stories: topic chips over a swipeable row of review cards, each linked
 * to the product it is about. Reads SHOWN_REVIEWS from lib/site.ts.
 */
export default function Testimonials() {
  const [topic, setTopic] = useState("All");

  const topics = useMemo(
    () => ["All", ...Array.from(new Set(SHOWN_REVIEWS.map((r) => r.topic).filter((t): t is string => Boolean(t))))],
    [],
  );
  const list = useMemo(() => (topic === "All" ? SHOWN_REVIEWS : SHOWN_REVIEWS.filter((r) => r.topic === topic)), [topic]);

  const count = SHOWN_REVIEWS.length;
  const average = count ? SHOWN_REVIEWS.reduce((sum, r) => sum + (r.rating ?? 5), 0) / count : 0;

  return (
    <section className="section grid-texture overflow-hidden" aria-labelledby="stories">
      <div className="container-x">
        <FadeIn className="text-center">
          <p className="eyebrow">Customer stories</p>
          <h2 id="stories" className="display-lg mt-4">Your ritual, in your words.</h2>
          {count > 0 && (
            <p className="mt-5 inline-flex items-center gap-2.5 text-sm text-ink/60">
              <Stars value={average} />
              <span>
                <span className="font-bold text-ink">{average.toFixed(1)}</span> from {count} {count === 1 ? "review" : "reviews"}
              </span>
            </p>
          )}
        </FadeIn>

        {count === 0 ? (
          <FadeIn className="mx-auto mt-8 max-w-xl text-center">
            <p className="leading-relaxed text-ink/60">
              Tried Urja Revitalizing Bath Salt? Tell us how it fits into your evenings. Your story could be the first one here.
            </p>
          </FadeIn>
        ) : (
          <>
            {topics.length > 2 && (
              <div className="-mx-4 mt-8 overflow-x-auto px-4 [scrollbar-width:none] md:mt-10 [&::-webkit-scrollbar]:hidden">
                <div className="mx-auto flex w-max gap-2.5" role="tablist" aria-label="Filter reviews by topic">
                  {topics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={t === topic}
                      onClick={() => setTopic(t)}
                      className={`min-h-11 rounded-full border px-5 text-sm transition-colors ${
                        t === topic
                          ? "border-transparent bg-chip font-bold text-accent"
                          : "border-line bg-canvas text-ink/70 hover:border-accent/40 hover:text-accent"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 md:mt-12">
              <ScrollRow label="Customer reviews" resetKey={topic}>
                {list.map((t, i) => (
                  <div key={t.name + t.quote} className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
                    <ReviewCard t={t} tint={AVATAR_TINTS[i % AVATAR_TINTS.length]} />
                  </div>
                ))}
              </ScrollRow>
            </div>
          </>
        )}

        <FadeIn className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:mt-12">
          <a href={waLink(SHARE_MESSAGE)} target="_blank" rel="noopener noreferrer" className="btn-primary w-full sm:w-auto">
            Share your experience
          </a>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full sm:w-auto">
            Follow on Instagram
          </a>
        </FadeIn>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import PolicyTabs from "@/components/PolicyTabs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Replacement & Cancellation Policy",
  description:
    "Maharshi Organics does not accept returns. We offer free replacements for verified damaged, wrong, expired or defective products, and cancellations before dispatch.",
  alternates: { canonical: "/returns-refunds" },
};

const LAST_UPDATED = "19 December 2026";
const DOMAIN = SITE.url.replace(/^https?:\/\//, "");

type Section = { title: string; paragraphs?: string[]; items?: string[]; after?: string[] };

const SECTIONS: Section[] = [
  {
    title: "No Returns or Exchanges",
    paragraphs: [
      "We do not accept returns or exchanges once an order has been delivered. Because our products are food and personal care products, this helps protect hygiene, safety, and quality for every customer. Instead, we offer free replacements in the cases listed below.",
    ],
  },
  {
    title: "Replacement Only, for Damaged or Expired Products",
    paragraphs: [
      "We offer replacements only, and only when a product is damaged or expired, or in the other verified cases listed below.",
      `A replacement is made only after we verify that the photos and unboxing video you send are genuine and show the issue clearly. Send them on WhatsApp to ${SITE.phoneDisplay}, or by email to ${SITE.email}, with your Order ID. Claims sent in any other way cannot be verified and will not be processed.`,
    ],
  },
  {
    title: "Cancellation Before Dispatch",
    paragraphs: [
      "You may cancel your order only before it has been dispatched from our store or fulfilment partner. Once the order is dispatched and enters the courier network, it cannot usually be cancelled.",
    ],
    items: [
      `Call or WhatsApp us on ${SITE.phoneDisplay}, or email ${SITE.email}, with your Order ID, registered phone number and name.`,
      "Our team will confirm whether the order is still eligible for cancellation.",
      "For a prepaid order cancelled before dispatch, the refund will be processed to the original payment method within 5 to 7 business days after approval. Bank and payment gateway timelines may vary.",
      "For Cash on Delivery orders, a cancelled order closes with no payment due.",
    ],
  },
  {
    title: "Replacement Eligibility",
    paragraphs: ["We offer a free replacement after verification in the following cases:"],
    items: [
      "Wrong product delivered",
      "Expired product delivered",
      "Product damaged in transit",
      "Defective product",
      "Missing item or items in the shipment",
      "Leakage, tampering, broken seal, or packaging issue on arrival",
      "Verified manufacturing defect",
    ],
    after: [
      "If an approved replacement is out of stock or cannot reasonably be provided, we will contact you to arrange a suitable alternative.",
    ],
  },
  {
    title: "Not Eligible for Replacement",
    items: [
      "Change of mind or personal preference",
      "Dislike of fragrance, texture, feel, packaging appearance, or other subjective preference",
      "Product opened or used after delivery, unless a verified quality issue exists",
      "Damage caused by misuse, improper storage, mishandling, or not following the usage directions on the label",
      "Wrong or incomplete delivery details provided by the customer",
      "Customer unavailable or unreachable, or repeated failed delivery attempts",
      "Claims raised outside the reporting window or without the required evidence",
    ],
  },
  {
    title: "Reporting Window",
    paragraphs: [
      "Any damage, leakage, wrong product, missing item, expired product, or tampered package must be reported within 48 hours of delivery.",
    ],
    items: [
      `To raise a request, WhatsApp or call us on ${SITE.phoneDisplay}, or email ${SITE.email}, and say that you want a replacement, with your Order ID.`,
      "Include your registered phone number and name.",
      "Send clear photos of the outer package, the shipping label, and the product.",
      "Send an unboxing video for any damaged, missing, wrong, leaking, tampered, or empty-box claim.",
      "Add a short explanation of the issue.",
    ],
  },
  {
    title: "Mandatory Unboxing Video",
    paragraphs: [
      "An unboxing video is mandatory for claims about damaged products, missing items, wrong products, empty boxes, leakage, tampered packaging, broken seals, or opened packages. It helps us verify genuine delivery issues quickly and fairly.",
      "The video must be recorded before you open the package and must be shared within 24 hours of delivery. The claim itself must still be raised within 48 hours of delivery.",
    ],
    after: [
      "A valid unboxing video must clearly show:",
    ],
  },
  {
    title: "What the Unboxing Video Must Show",
    items: [
      "The sealed package before opening, with all sides of the outer box or packet",
      "The AWB or tracking ID and shipping label, clearly readable",
      "The Order ID or order confirmation, where available",
      "The complete opening process in one continuous, unedited recording",
      "All products received inside the package",
      "Any damage, leakage, wrong product, missing item, empty box, seal issue, or tampering, clearly visible",
      "The condition of the inner packaging",
    ],
    after: [
      "Start recording before cutting any tape or opening any flap, and open the package slowly in one continuous take. Show each product from the front and back.",
      "Claims may be rejected if no unboxing video is provided where one is required, the package was opened before recording, the video is edited, paused, cut, incomplete or unclear, the AWB or order details cannot be read, the claim is raised after the reporting window, or the issue cannot be verified from the evidence submitted.",
    ],
  },
  {
    title: "Verification and Resolution",
    items: [
      "Claims are usually reviewed within 1 to 2 business days after all required evidence is received.",
      "If approved, a replacement is shipped at no extra cost.",
      "If the issue appears to come from courier handling, we may raise a claim with the courier partner on your behalf.",
      "In most approved cases you do not need to send the product back. We may ask for a reverse pickup or additional evidence for quality or fraud checks.",
    ],
  },
  {
    title: "Delayed Delivery",
    paragraphs: [
      `If your order is more than 10 days late beyond the estimated delivery date, contact us on ${SITE.phoneDisplay} with your Order ID and tracking details. After verification, we will arrange a replacement shipment. If the order cannot be delivered, we will cancel it, and a prepaid order will be refunded to the original payment method. For Cash on Delivery orders, the order will be cancelled with no payment due.`,
    ],
  },
  {
    title: "Contact Us",
    paragraphs: [
      `For cancellation, replacement or delayed-delivery support, call or WhatsApp us on ${SITE.phoneDisplay} (${SITE.phoneIntl}), or email ${SITE.email}. This policy applies only to orders placed directly on ${DOMAIN}.`,
    ],
  },
];

export default function ReturnsRefundsPage() {
  return (
    <section className="container-x pb-16 pt-12 md:pb-24 md:pt-16">
      <PolicyTabs current="/returns-refunds" />

      <h1 className="display-lg mx-auto mt-14 max-w-3xl text-center">Replacement &amp; Cancellation Policy</h1>
      <p className="mt-4 text-center text-sm text-ink/60">Last updated {LAST_UPDATED}</p>

      <div className="mx-auto mt-12 max-w-3xl space-y-10 rounded-3xl border border-line bg-canvas p-6 leading-relaxed text-ink/70 sm:p-10 md:p-14">
        <p className="text-center">
          This policy applies only to orders placed directly on {DOMAIN}. Maharshi Organics is owned and operated by {SITE.legalName},
          Rajajinagar, Bengaluru.
        </p>

        {SECTIONS.map((s, i) => (
          <div key={s.title} className="space-y-4">
            <h2 className="heading-lg text-xl sm:text-2xl">
              {i + 1}. {s.title}
            </h2>
            {s.paragraphs?.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.items && (
              <ul className="list-disc space-y-2 pl-5">
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            )}
            {s.after?.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        ))}

        <div className="space-y-2 border-t border-line pt-8 text-sm">
          <p className="font-semibold text-accent">{SITE.legalName}</p>
          <p>{SITE.addressLines.join(", ")}</p>
          <p>
            Phone and WhatsApp:{" "}
            <a className="font-semibold text-accent underline underline-offset-4" href={SITE.phoneHref}>
              {SITE.phoneDisplay}
            </a>
          </p>
          <p>
            Email:{" "}
            <a className="font-semibold text-accent underline underline-offset-4" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import PolicyTabs from "@/components/PolicyTabs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the Maharshi Organics website or place an order with us.",
  alternates: { canonical: "/terms" },
};

const LAST_UPDATED = "19 December 2026";
const DOMAIN = SITE.url.replace(/^https?:\/\//, "");
const ADDRESS = SITE.addressLines.join(", ");

type Section = { title: string; paragraphs?: string[]; items?: string[]; after?: string[] };

const SECTIONS: Section[] = [
  {
    title: "Legal and E-Commerce Disclosures",
    paragraphs: [
      "These Terms are prepared with reference to applicable Indian laws, including the Indian Contract Act, 1872, the Consumer Protection Act, 2019, the Consumer Protection (E-Commerce) Rules, 2020, the Information Technology Act, 2000, and applicable data protection laws, to the extent applicable.",
    ],
    items: [
      `Legal name: ${SITE.gst.legalName} (proprietorship)`,
      `Trade name: ${SITE.gst.tradeName}`,
      `GSTIN: ${SITE.gst.gstin} (${SITE.gst.state})`,
      `Brand: ${SITE.name}`,
      `Website: ${DOMAIN}`,
      `Address: ${ADDRESS}`,
      `Customer support: phone and WhatsApp ${SITE.phoneDisplay} (${SITE.phoneIntl}), email ${SITE.email}`,
    ],
  },
  {
    title: "Eligibility",
    paragraphs: [
      "By using the Site, you represent that you are at least 18 years of age and legally capable of entering into a binding contract under applicable law. The Site is not intended for use by minors for purchase or submission of personal information.",
    ],
  },
  {
    title: "Online Store Terms",
    items: [
      "You must not use the Site or our products for any illegal, unauthorised, harmful, fraudulent, or abusive purpose.",
      "You must not transmit viruses, malware, worms, destructive code, scraping bots, spam, or any technology that may harm the Site or interfere with its operation.",
      "A breach of these Terms may result in cancellation of orders, restriction of access, refusal of service, or other action permitted by law.",
    ],
  },
  {
    title: "Products, Wellness Information, and No Medical Advice",
    paragraphs: [
      "Maharshi Organics products are sold as food and personal care products, as applicable. Product information on the Site, packaging, blogs, ads, emails, WhatsApp, social media, or any other communication is for general consumer information and lifestyle or wellness education only.",
      "Our products and content are not intended to diagnose, treat, cure, prevent, or manage any disease or medical condition and should not be treated as medical advice. Please read labels, ingredients, cautions, warnings, and usage directions before use. If you have any health concern, allergy, or sensitivity, are pregnant or nursing, or are under professional guidance, please consult a qualified professional before use.",
      "As with any personal care product, we recommend a small patch test before full use. Individual experiences may vary.",
    ],
  },
  {
    title: "Accuracy of Information",
    paragraphs: [
      "We make reasonable efforts to ensure that product descriptions, pricing, offers, images, colours, ingredients, usage instructions, shipping information, and availability are accurate. However, errors, omissions, typographical mistakes, or outdated information may occur. Product packaging, colour, texture, or appearance may vary slightly due to manufacturing, photography, screen settings, or packaging updates.",
      "We reserve the right to correct errors, update information, change prices, cancel orders, or refuse orders where information is inaccurate or where required by law or operational constraints.",
    ],
  },
  {
    title: "Pricing, Offers, and Availability",
    items: [
      "Prices, discounts, bundles, coupons, and offers are subject to change without notice.",
      "Offers may be valid only for a limited time, selected products, selected customers, selected locations, or selected payment methods.",
      "We may limit quantities purchased per person, household, address, phone number, payment method, or order.",
      "Products are subject to availability and may be discontinued at any time.",
    ],
  },
  {
    title: "Orders, Billing, and Customer Information",
    paragraphs: [
      "You agree to provide accurate, complete, and current information for all orders, including name, phone number, billing details, shipping details, and payment information. We are not responsible for delivery failure or delay due to incorrect, incomplete, or unreachable customer details.",
      "We may refuse, cancel, or limit any order where we suspect fraud, misuse of offers, abnormal purchase patterns, resale activity, COD misuse, incorrect information, technical error, payment failure, or violation of these Terms.",
    ],
  },
  {
    title: "Payments",
    paragraphs: [
      "Online payments are processed by secure third-party payment gateway partners. We do not store your full card details, CVV, or net banking password on our own servers. Payment confirmation, failure, refund, and settlement timelines may depend on payment gateway and banking partners.",
    ],
  },
  {
    title: "Cash on Delivery (COD) and Refusal Abuse",
    paragraphs: [
      "COD may be available only for eligible orders and serviceable locations. Any COD handling charges will be displayed at checkout.",
      "Repeated refusal of COD orders, repeated customer unavailability, suspicious COD activity, or misuse of COD privileges may result in cancellation of orders, suspension of COD availability, or restriction of future orders, subject to applicable law.",
    ],
  },
  {
    title: "Shipping, Delivery, Cancellation, and Replacement",
    paragraphs: [
      "Shipping, delivery timelines, delayed delivery, failed delivery, cancellation before dispatch, replacement eligibility, and unboxing video requirements are governed by our Shipping Policy and our Replacement & Cancellation Policy. We do not accept returns or exchanges once an order has been delivered. Replacements are offered only for verified damaged or expired products and the other cases set out in that policy.",
    ],
  },
  {
    title: "Account, Password, and Security",
    paragraphs: [
      "If you create an account or access order information through login tools, you are responsible for maintaining the confidentiality of your login credentials, OTPs, device access, and account activity. Please notify us immediately if you suspect unauthorised use of your account.",
    ],
  },
  {
    title: "Privacy and Personal Information",
    paragraphs: [
      "Your submission of personal information through the Site is governed by our Privacy Policy. By using the Site, you acknowledge that your information may be collected, used, shared, retained, and processed as described in that policy.",
    ],
  },
  {
    title: "Third-Party Tools, Links, and Services",
    paragraphs: [
      "The Site may include third-party tools, payment gateways, analytics, advertising pixels, customer support tools, logistics tracking tools, and social media links. These third parties may have their own terms and privacy policies. We are not responsible for third-party content, policies, errors, outages, or services except as required by law.",
    ],
  },
  {
    title: "User Comments, Reviews, Feedback, and Submissions",
    paragraphs: [
      "If you submit reviews, testimonials, photos, videos, feedback, ideas, suggestions, or other content to us through the Site, social media, WhatsApp, or any other channel, you grant us permission to use, reproduce, edit, publish, translate, display, and distribute such content for business, marketing, support, product improvement, and legal purposes, subject to applicable law and privacy requirements.",
      "You must not submit content that is false, misleading, unlawful, abusive, defamatory, obscene, infringing, malicious, or that violates another person's rights.",
    ],
  },
  {
    title: "Intellectual Property",
    paragraphs: [
      `All brand names, logos, product names, text, graphics, images, videos, icons, website design, and other materials on the Site are owned by or licensed to ${SITE.legalName}, unless otherwise stated. You may not copy, reproduce, modify, distribute, sell, exploit, scrape, or misuse any part of the Site or its content without our written permission.`,
    ],
  },
  {
    title: "Prohibited Uses",
    paragraphs: ["You are prohibited from using the Site or its content:"],
    items: [
      "For any unlawful, fraudulent, misleading, harmful, or abusive purpose",
      "To violate any applicable law, regulation, or third-party right",
      "To infringe intellectual property, privacy, or publicity rights",
      "To upload or transmit viruses, malware, spam, or harmful code",
      "To scrape, crawl, mirror, data-mine, or reverse engineer the Site without permission",
      "To submit false order, payment, shipping, replacement, or complaint information",
      "To misuse promotions, coupons, COD, replacements, or customer support",
      "To interfere with Site security, payment systems, checkout, customer accounts, or logistics systems",
    ],
  },
  {
    title: "Disclaimer of Warranties",
    paragraphs: [
      "The Site and services are provided on an \u201cas is\u201d and \u201cas available\u201d basis, except as expressly stated by us in writing or required by applicable law. We do not guarantee that the Site will be uninterrupted, error-free, secure, or free from viruses or other harmful components.",
      "We do not warrant that any product will meet every personal expectation, preference, or individual result. Product experience may vary from person to person.",
    ],
  },
  {
    title: "Limitation of Liability",
    paragraphs: [
      `To the fullest extent permitted by law, ${SITE.legalName} and our owners, staff, agents, suppliers, service providers, and contractors shall not be liable for indirect, incidental, punitive, special, or consequential damages, including loss of profits, revenue, data, goodwill, or replacement costs arising from your use of the Site, products, or services.`,
      "Our total aggregate liability for any claim relating to a specific order shall not exceed the amount actually paid by you for that order.",
      "Nothing in these Terms limits or excludes any consumer rights, statutory warranties, or protections that cannot be lawfully excluded under applicable law.",
    ],
  },
  {
    title: "Indemnification",
    paragraphs: [
      `You agree to indemnify and hold harmless ${SITE.legalName} and our owners, staff, agents, suppliers, service providers, and partners from any claim, loss, liability, damage, cost, or expense arising from your breach of these Terms, misuse of the Site, violation of law, fraudulent activity, or infringement of third-party rights.`,
    ],
  },
  {
    title: "Severability",
    paragraphs: [
      "If any provision of these Terms is found to be unlawful, void, or unenforceable, that provision shall be enforced to the fullest extent permitted by law or severed, and the remaining provisions shall continue in full force and effect.",
    ],
  },
  {
    title: "Termination",
    paragraphs: [
      "These Terms remain effective unless terminated by you or us. You may terminate them by discontinuing use of the Site. We may suspend or terminate access to the Site or services where we believe you have violated these Terms or applicable law.",
    ],
  },
  {
    title: "Governing Law and Jurisdiction",
    paragraphs: [
      "These Terms and any separate agreements through which we provide services shall be governed by the laws of India. Subject to applicable law, the courts at Bengaluru, Karnataka shall have jurisdiction over disputes arising from these Terms, the Site, or our services.",
    ],
  },
  {
    title: "Consumer Grievance Redressal",
    paragraphs: [
      `For customer support or grievances, call or WhatsApp us on ${SITE.phoneDisplay} (${SITE.phoneIntl}), or email ${SITE.email}. Our address is ${ADDRESS}.`,
      "Consumer complaints received through the grievance channel will be acknowledged within 48 hours, and we will endeavour to resolve them within one month, or 30 days from receipt, subject to the nature of the complaint and the information or documents required for resolution.",
    ],
  },
  {
    title: "Changes to These Terms",
    paragraphs: [
      `We may update or change these Terms from time to time by posting the updated version on this page with a revised last updated date. This version was last updated on ${LAST_UPDATED}. Your continued use of the Site after changes are posted constitutes acceptance of the updated Terms.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <section className="container-x pb-16 pt-12 md:pb-24 md:pt-16">
      <PolicyTabs current="/terms" />

      <h1 className="display-lg mt-14 text-center">Terms &amp; Conditions</h1>
      <p className="mt-4 text-center text-sm text-ink/60">Last updated {LAST_UPDATED}</p>

      <div className="mx-auto mt-12 max-w-3xl space-y-10 rounded-3xl border border-line bg-canvas p-6 leading-relaxed text-ink/70 sm:p-10 md:p-14">
        <div className="space-y-4">
          <p>
            The domain name {DOMAIN} (&ldquo;Site&rdquo;) is owned and operated by {SITE.legalName}, Rajajinagar, Bengaluru, referred to as
            &ldquo;Maharshi Organics&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;. Address: {ADDRESS}.
          </p>
          <p>
            By accessing the Site, browsing the Site, placing an order, creating an account, contacting us, or using any part of our services,
            you agree to be bound by these Terms &amp; Conditions (&ldquo;Terms&rdquo;), including our Privacy Policy, Shipping Policy, and
            Replacement &amp; Cancellation Policy, which are incorporated by reference.
          </p>
          <p>
            Please read these Terms carefully. If you do not agree with these Terms, you must not use the Site or purchase from us.
          </p>
        </div>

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
          <p>{ADDRESS}</p>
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

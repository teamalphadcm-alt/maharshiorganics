import type { Metadata } from "next";
import PolicyTabs from "@/components/PolicyTabs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Maharshi Organics collects, uses, shares, retains and protects your personal information when you visit or buy from our website.",
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "19 December 2026";
const DOMAIN = SITE.url.replace(/^https?:\/\//, "");

type Section = { title: string; paragraphs?: string[]; items?: string[]; after?: string[] };

const SECTIONS: Section[] = [
  {
    title: "Consent and Use of the Site",
    paragraphs: [
      "By accessing or using the Site, placing an order, creating an account, contacting support, subscribing to communications, or otherwise providing personal information, you acknowledge that you have read and understood this Privacy Policy and agree to the collection, use, sharing, and processing of your information as described here.",
      "If you do not agree with this Policy, please do not use the Site or provide your personal information.",
    ],
  },
  {
    title: "Information We Collect",
    paragraphs: [],
    after: [
      "Order and contact information. When you make or attempt to make a purchase, we may collect your name, email address, phone number, billing address, shipping address, PIN code, order details, invoice details, and payment status.",
      "Payment information. Online payments are processed through secure third-party payment gateway partners. We do not store your full card number, CVV, net banking password, or complete payment credentials on our own servers. Payment gateways may process payment identifiers, transaction IDs, risk signals, and status information to complete and verify transactions.",
      "Device and usage information. When you browse the Site, we may automatically collect device and usage information such as IP address, browser type, device type, operating system, time zone, pages viewed, referring and exit pages, products viewed, cart events, checkout events, cookies, pixels, tags, web beacons, and log files.",
      "Customer support information. When you contact us through WhatsApp, phone, email, social media, website forms, or customer support channels, we may collect the information you provide, including order details, issue descriptions, and communication history. If a product arrives damaged or expired and you ask for a replacement, we may also collect photos or videos of the product.",
      "Optional marketing and preference information. If you choose to take part in surveys, reviews, feedback requests, contests, promotions, or marketing communications, we may collect your preferences, product interests, feedback, ratings, and communication choices.",
      "Sensitive personal data. We do not intentionally collect sensitive personal data such as medical records, biometric identifiers, sexual orientation, or financial passwords through the Site. If you voluntarily share health-related information during support interactions, we use it only to address your specific query and do not treat our products or content as medical advice.",
    ],
  },
  {
    title: "How We Use Personal Information",
    items: [
      "To process, confirm, fulfil, ship, deliver, replace, or cancel orders",
      "To process payments and verify transaction status through payment partners",
      "To send invoices, order confirmations, shipping updates, tracking links, service messages, and support responses",
      "To verify identity, prevent fraud, detect misuse, and protect our business and customers",
      "To operate, maintain, secure, troubleshoot, and improve the Site and customer experience",
      "To analyse browsing, product interest, cart, checkout, and purchase behaviour",
      "To run marketing, remarketing, analytics, campaign measurement, and ad performance tracking where permitted",
      "To ask for ratings, reviews, feedback, or service quality inputs",
      "To comply with legal, tax, accounting, regulatory, dispute resolution, and enforcement requirements",
      "To establish, exercise, or defend legal claims",
    ],
  },
  {
    title: "Legal Basis and Consent",
    paragraphs: [
      "We process personal information where you have provided consent, where processing is necessary to fulfil your order or request, where processing is required for compliance with law, or where processing is reasonably necessary for legitimate uses permitted under applicable law.",
      "You may withdraw consent for non-essential promotional communications at any time by using unsubscribe options where available or by contacting us. Withdrawal of consent may affect our ability to provide certain services, fulfil pending requests, or maintain your account where the information is necessary.",
    ],
  },
  {
    title: "Cookies, Pixels, Analytics, and Advertising Tools",
    paragraphs: [
      "We use cookies and similar technologies to remember preferences, support cart and checkout functionality, analyse website traffic, measure marketing performance, prevent fraud, and improve the Site.",
      "We may use third-party tools such as analytics services, Google Analytics, Meta Pixel, Meta Conversions API, advertising pixels, email, SMS and WhatsApp tools, and similar technologies. Where Meta Business Tools are enabled, data such as page views, product views, add-to-cart actions, checkout events, purchases, device and browser data, IP address, and hashed customer identifiers such as email or phone may be shared with Meta for ad measurement, optimisation, and audience creation.",
      "You can control cookies through your browser settings. You can also manage ad preferences through platform-level settings such as Google Ad Settings, Facebook/Meta Ad Preferences, and device-level advertising settings. Disabling cookies may affect some Site features, but you may still be able to place orders depending on the browser and checkout requirements.",
    ],
  },
  {
    title: "Sharing of Personal Information",
    paragraphs: [
      "We do not sell your personal information. We may share personal information with trusted third parties only for business, operational, legal, or service-related purposes, including:",
    ],
    items: [
      "Website and e-commerce platform providers",
      "Payment gateway and fraud prevention partners",
      "Courier, logistics, fulfilment, and warehouse partners",
      "Customer support, email, SMS, WhatsApp, and communication platforms",
      "Analytics, advertising, and marketing measurement platforms",
      "Cloud hosting, security, IT, and website service providers",
      "Professional advisers such as legal, tax, accounting, and audit providers",
      "Government authorities, courts, regulators, law enforcement, or other parties where required by applicable law",
      "Potential buyers, investors, successors, or transferees in connection with a business restructuring, merger, acquisition, or asset transfer, subject to appropriate safeguards",
    ],
    after: [
      "Service providers are expected to process personal information only for the purpose for which it is shared and to maintain appropriate confidentiality and security safeguards.",
    ],
  },
  {
    title: "Cross-Border Data Transfers",
    paragraphs: [
      "Some of our service providers, platforms, analytics tools, advertising tools, cloud providers, or payment and logistics partners may process or store data outside India. Such transfers will be handled in accordance with applicable Indian data protection laws, including the Digital Personal Data Protection Act, 2023 and rules or government notifications issued thereunder, to the extent applicable.",
    ],
  },
  {
    title: "Data Retention",
    paragraphs: [
      "We retain personal information only for as long as necessary for the purposes described in this Policy, unless a longer retention period is required or permitted by law.",
    ],
    after: [
      "RETENTION",
      "Where information is no longer required, we may delete, anonymise, or aggregate it in a manner that no longer identifies you.",
    ],
  },
  {
    title: "Your Rights",
    paragraphs: ["Subject to applicable law, you may have the right to:"],
    items: [
      "Request access to information about the personal data we process about you",
      "Request correction, completion, or updating of inaccurate or incomplete personal data",
      "Request erasure or deletion of personal data where retention is no longer necessary or legally required",
      "Withdraw consent for processing where processing is based on consent",
      "Nominate another individual to exercise your rights in the event of death or incapacity, where applicable",
      "Raise a grievance with us and, where applicable, approach the Data Protection Board of India after exhausting our grievance process",
    ],
    after: [
      `To exercise these rights, call or WhatsApp us on ${SITE.phoneDisplay}, or email ${SITE.email}, and tell us which right you want to use, for example: "Privacy request: access", "Privacy request: correction", "Privacy request: deletion", or "Privacy request: withdrawal of consent". You can also visit our store at the address below. We may verify your identity before processing the request. We may refuse or limit requests where permitted by law, including where retention is required for tax, accounting, fraud prevention, dispute resolution, legal claims, or compliance obligations.`,
    ],
  },
  {
    title: "Data Deletion Request Process",
    items: [
      `Call or WhatsApp us on ${SITE.phoneDisplay}, or email ${SITE.email} with the subject "Data Deletion Request".`,
      "Include your full name, the phone number or email registered with your account, and any relevant Order ID.",
      "We will verify your identity and review whether any data must be retained for legal, tax, accounting, fraud prevention, dispute, or operational reasons.",
      "Where deletion is permitted, we will process the request within a reasonable period and endeavour to complete it within 30 days.",
    ],
  },
  {
    title: "Communications and DND/NCPR",
    paragraphs: [
      "By providing your phone number or email and placing an order or submitting a request, you consent to receive service-related communications such as OTPs, order confirmations, shipping updates, delivery calls, support responses, replacement updates, and transactional notifications even if your number is registered under DND/NCPR, to the extent such communications are service-related and permitted by applicable telecom regulations.",
      "Promotional communications will be sent only where permitted by law and your preferences. You may opt out of non-essential promotional communications at any time.",
    ],
  },
  {
    title: "Minors",
    paragraphs: [
      "The Site is intended for users who are at least 18 years old and legally capable of entering into a contract. We do not knowingly collect personal information from children without appropriate consent. If we become aware that personal data of a child has been collected without required consent, we will take steps to delete it where required.",
    ],
  },
  {
    title: "Security",
    paragraphs: [
      "We use reasonable technical, administrative, and organisational safeguards to protect personal information against unauthorised access, misuse, disclosure, alteration, or destruction. However, no method of internet transmission or electronic storage is completely secure, and we cannot guarantee absolute security.",
      "In the event of a personal data breach, we will take appropriate steps to mitigate the breach and notify affected individuals and relevant authorities where required by applicable law.",
    ],
  },
  {
    title: "Third-Party Websites and Marketplaces",
    paragraphs: [
      "Our Site may contain links to third-party websites, platforms, marketplaces, payment pages, or social media pages. We are not responsible for the privacy practices, content, or policies of third-party websites. Please review their privacy policies before sharing information.",
    ],
  },
  {
    title: "Changes to This Policy",
    paragraphs: [
      `We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal obligations, or operational requirements. The updated policy will be posted on this page with a revised last updated date. This version was last updated on ${LAST_UPDATED}.`,
    ],
  },
  {
    title: "Contact and Grievance Officer",
    paragraphs: [
      `For privacy questions, complaints, requests, or grievances, call or WhatsApp us on ${SITE.phoneDisplay} (${SITE.phoneIntl}), or email ${SITE.email}.`,
    ],
    after: [
      "We will acknowledge grievance-related communications within 48 hours and will endeavour to resolve them within one month, or 30 days from the date of receipt, subject to the nature of the complaint and the information or documents required for resolution.",
    ],
  },
];

const RETENTION: { category: string; period: string }[] = [
  {
    category: "Order, invoice, transaction, tax, and accounting records",
    period: "Up to 8 years, or longer if required by law, tax, audit, dispute, or compliance obligations",
  },
  {
    category: "Customer account information",
    period: "Until an account deletion request is processed, or as required for pending orders, legal records, fraud prevention, or compliance",
  },
  {
    category: "Customer support records, photos, videos, and complaint history",
    period: "Up to 3 years, unless needed longer for dispute, legal, replacement, fraud prevention, or compliance purposes",
  },
  {
    category: "Marketing consent and communication preferences",
    period: "Until you opt out, withdraw consent, or request deletion where applicable",
  },
  {
    category: "Website analytics, cookies, and technical logs",
    period: "As per tool or platform settings and our operational, security, and analytics needs",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="container-x pb-16 pt-12 md:pb-24 md:pt-16">
        <PolicyTabs current="/privacy" />

        <h1 className="display-lg mt-14 text-center">Privacy Policy</h1>
        <p className="mt-4 text-center text-sm text-ink/60">Last updated {LAST_UPDATED}</p>

        <div className="mx-auto mt-12 max-w-3xl space-y-10 rounded-3xl border border-line bg-canvas p-6 leading-relaxed text-ink/70 sm:p-10 md:p-14">
          <div className="space-y-4">
            <p>
              This Privacy Policy explains how personal information is collected, used, shared, retained, and protected when you visit or make a
              purchase from {DOMAIN}. The Site is owned and operated by {SITE.legalName}, Rajajinagar, Bengaluru, referred to as
              &ldquo;Maharshi Organics&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;.
            </p>
            <p>
              This Policy is prepared with reference to applicable Indian laws, including the Information Technology Act, 2000, the Information
              Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, the Consumer
              Protection Act, 2019, the Consumer Protection (E-Commerce) Rules, 2020, and the Digital Personal Data Protection Act, 2023 and rules
              notified thereunder, to the extent applicable.
            </p>
            <p>
              {SITE.legalName} acts as a Data Fiduciary for personal data collected through this Site, to the extent applicable under the
              Digital Personal Data Protection Act, 2023.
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
              {s.after?.map((p) =>
                p === "RETENTION" ? (
                  <div key="retention" className="overflow-x-auto rounded-2xl border border-line">
                    <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                      <caption className="sr-only">Typical retention periods</caption>
                      <thead className="bg-chip text-accent">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-semibold">Data category</th>
                          <th scope="col" className="px-4 py-3 font-semibold">Typical retention period</th>
                        </tr>
                      </thead>
                      <tbody>
                        {RETENTION.map((r) => (
                          <tr key={r.category} className="border-t border-line align-top">
                            <td className="px-4 py-3 font-medium text-accent">{r.category}</td>
                            <td className="px-4 py-3">{r.period}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p key={p}>{p}</p>
                ),
              )}
            </div>
          ))}

          <div className="space-y-2 border-t border-line pt-8 text-sm">
            <p className="font-semibold text-accent">Contact</p>
            <p>
              {SITE.legalName}
              <br />
              {SITE.addressLines.join(", ")}
            </p>
            <p>
              Phone and WhatsApp: <a className="font-semibold text-accent underline underline-offset-4" href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
              <br />
              Email: <a className="font-semibold text-accent underline underline-offset-4" href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";

/** Pill tabs that switch between the policy pages. Pass the current page's href as `current`. */
const POLICIES = [
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/returns-refunds", label: "Replacement Policy" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export default function PolicyTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Policies" className="flex flex-wrap justify-center gap-3">
      {POLICIES.map((p) => {
        const active = p.href === current;
        return (
          <Link
            key={p.href}
            href={p.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              active ? "border-accent bg-accent text-white" : "border-line bg-canvas text-accent hover:border-accent"
            }`}
          >
            {p.label}
          </Link>
        );
      })}
    </nav>
  );
}

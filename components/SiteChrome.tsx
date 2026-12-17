"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Facebook, Instagram, Menu, X } from "lucide-react";
import { NAV, SITE, waLink } from "@/lib/site";
import AccountLink from "@/components/account/AccountLink";
import CartLink from "@/components/cart/CartLink";

/* ───────────────────────── WhatsApp icon ───────────────────────── */
export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.004 3C9.374 3 3.98 8.393 3.98 15.02c0 2.117.553 4.186 1.604 6.01L3.875 27.25l6.37-1.67a12.01 12.01 0 0 0 5.759 1.467h.005c6.628 0 12.02-5.393 12.022-12.02A11.94 11.94 0 0 0 16.004 3Zm0 21.99h-.004a9.97 9.97 0 0 1-5.08-1.39l-.364-.217-3.78.991 1.008-3.686-.237-.378a9.95 9.95 0 0 1-1.528-5.29c.002-5.51 4.487-9.993 10-9.993a9.93 9.93 0 0 1 7.068 2.93 9.93 9.93 0 0 1 2.925 7.07c-.002 5.51-4.487 9.963-9.998 9.963Zm5.484-7.482c-.3-.15-1.777-.877-2.052-.977-.275-.1-.476-.15-.676.15-.2.3-.776.977-.951 1.177-.175.2-.35.226-.65.075-.3-.15-1.267-.467-2.413-1.49-.892-.795-1.494-1.777-1.669-2.077-.175-.3-.019-.462.131-.612.135-.134.3-.35.45-.525.15-.175.2-.3.3-.5.1-.2.05-.375-.025-.525-.075-.15-.676-1.628-.926-2.229-.244-.585-.492-.506-.676-.515l-.576-.01c-.2 0-.525.075-.8.375-.275.3-1.05 1.026-1.05 2.503 0 1.477 1.075 2.904 1.225 3.104.15.2 2.116 3.231 5.126 4.531.716.309 1.275.494 1.711.632.719.229 1.373.196 1.89.119.577-.086 1.777-.727 2.027-1.428.25-.7.25-1.302.175-1.427-.075-.125-.275-.2-.575-.35Z" />
    </svg>
  );
}

/* ───────────────────────── Header ───────────────────────── */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  // The header is always its own glass bar above the page content. The hero starts directly beneath it.
  const light = false;

  // Admin panel pages have their own header. The sign-in page uses the normal site header.
  if (pathname?.startsWith("/admin") && pathname !== "/admin/login") return null;
  return (
    <header
      className="sticky top-0 z-40 border-b border-white/50"
    >
      {/* Liquid-glass layer. It sits behind the content and is not the header itself, so a backdrop
          filter here cannot trap fixed-position children such as the mobile menu. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-canvas/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_12px_32px_-16px_rgba(44,54,38,0.35)] backdrop-blur-2xl backdrop-saturate-200"
      />
      {/* Phones: menu left, logo centred, cart right. Desktop: logo left, links and actions right. */}
      <div className="container-x grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-3 xl:flex xl:justify-between xl:gap-6">
          <button
            onClick={() => setOpen((v) => !v)}
            className={`grid h-11 w-11 place-items-center justify-self-start rounded-full xl:hidden ${light ? "text-white hover:bg-white/15" : "text-accent hover:bg-mint"}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        <Link href="/" className="flex items-center justify-self-center gap-2 sm:gap-3 xl:justify-self-auto" aria-label="Maharshi Organics home">
          <Image src="/logo.png" alt="Maharshi Organics logo" width={40} height={59} className="h-11 w-auto object-contain" priority />
          <span className={`whitespace-nowrap text-lg font-bold leading-none tracking-tight sm:text-xl ${light ? "text-white" : "text-accent"}`}>
            Maharshi <span className={`font-medium ${light ? "text-glow" : "text-leaf-500"}`}>Organics</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition-colors duration-200 ${
                  light
                    ? active
                      ? "bg-white/20 font-bold text-white"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                    : active
                      ? "bg-mint font-bold text-accent"
                      : "text-surface-dark hover:bg-mint"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-self-end gap-1.5 sm:gap-3 xl:justify-self-auto">
          <CartLink light={light} />
          <AccountLink light={light} />
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Order on WhatsApp"
            className={`btn-primary hidden whitespace-nowrap !px-3 sm:inline-flex 2xl:!px-5 ${light ? "!border-white !bg-white !text-accent hover:!bg-chip" : ""}`}
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span className="hidden 2xl:inline">Order on WhatsApp</span>
          </a>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-line bg-canvas xl:hidden"
            aria-label="Mobile"
          >
            <ul className="container-x divide-y divide-line py-2">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`block py-3.5 text-base ${pathname === item.href ? "font-bold text-accent" : "text-surface-dark"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="grid grid-cols-2 gap-3 py-5">
                <a href={SITE.phoneHref} className="btn-secondary">
                  Call
                </a>
                <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  WhatsApp
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ───────────────────────── Builder credit ───────────────────────── */
export function BuiltByBadge() {
  return (
    <a
      href="https://www.sathyaenterprisesdigital.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 py-1.5 pl-1.5 pr-5 transition-colors duration-300 hover:border-white/30 hover:bg-white/10"
      aria-label="Designed and built by Sathya Enterprises Digital (opens in a new tab)"
    >
      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white">
        <Image src="/brand/sathya-enterprises-logo.png" alt="" fill sizes="40px" className="object-cover" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/55">Designed &amp; built by</span>
        <span className="text-sm font-semibold text-white transition-colors group-hover:text-chip">Sathya Enterprises Digital</span>
      </span>
    </a>
  );
}

/* ───────────────────────── Footer ───────────────────────── */
export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    {
      title: "Know us better",
      links: [
        { label: "About us", href: "/about" },
        { label: "Our team", href: "/team" },
        { label: "Gallery", href: "/gallery" },
        { label: "Products", href: "/products" },
      ],
    },
    {
      title: "Policies",
      links: [
        { label: "Shipping policy", href: "/shipping-policy" },
        { label: "Returns & refunds", href: "/returns-refunds" },
        { label: "Privacy policy", href: "/privacy" },
        { label: "Terms & conditions", href: "/terms" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Track your order", href: "/track-order" },
        { label: "Contact us", href: "/contact" },
        { label: "WhatsApp us", href: waLink(), external: true },
        { label: "Directions", href: SITE.mapsLink, external: true },
      ],
    },
  ];

  return (
    <footer className="bg-mint pb-4 pt-10 sm:pb-6">
      <div className="mx-3 overflow-hidden rounded-[2rem] bg-surface-dark text-white sm:mx-6 sm:rounded-[2.5rem] md:mx-8">
        <div className="px-6 pt-12 sm:px-10 md:px-14 md:pt-16">
          <div className="grid gap-12 md:grid-cols-[1.25fr_1fr_1fr_1fr] md:gap-10">
            <div>
              <p className="text-3xl font-bold tracking-tight text-white">
                Maharshi <span className="font-medium text-glow">Organics</span>
              </p>
              <p className="mt-5 max-w-sm text-lg leading-snug text-white/90">
                Thoughtful daily wellness, made to support your routine.
              </p>
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.12em] text-glow">#CertifiedOrganic</p>
              <address className="mt-8 space-y-1 text-sm not-italic leading-relaxed text-white/70">
                {SITE.addressLines.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </address>
            </div>

            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">{col.title}</h3>
                <ul className="mt-5 space-y-3.5 text-[15px] text-white/80">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href} className="transition-colors hover:text-white">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-white/15 px-6 py-6 sm:px-10 md:px-14">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white/85 transition-colors hover:border-white hover:text-white">
                <Instagram className="h-5 w-5" strokeWidth={1.6} />
              </a>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white/85 transition-colors hover:border-white hover:text-white">
                <Facebook className="h-5 w-5" strokeWidth={1.6} />
              </a>
            </div>
            <div className="flex w-full flex-col gap-4 text-xs text-white/55 md:w-auto md:flex-row md:items-center md:gap-8">
              <p>© {new Date().getFullYear()} {SITE.legalName}</p>
              <BuiltByBadge />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── Floating WhatsApp ───────────────────────── */
export function FloatingActions() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-md transition-colors duration-200 hover:bg-accent-hover md:bottom-8 md:right-8"
      aria-label="Chat with Maharshi Organics on WhatsApp"
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}

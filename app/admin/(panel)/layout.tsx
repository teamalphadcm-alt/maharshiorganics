import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser, hasRole } from "@/lib/server/auth";
import AccountMenu from "@/components/admin/AccountMenu";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/returns", label: "Returns" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/reports", label: "Reports" },
];
const OWNER_LINKS = [
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/users", label: "Staff & roles" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user || !hasRole(user.role, "STAFF")) redirect("/admin/login");
  const links = [...LINKS, ...(hasRole(user.role, "SUPER_ADMIN") ? OWNER_LINKS : [])];

  return (
    <div className="min-h-screen bg-mint text-ink">
      <header className="border-b border-line bg-canvas">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-display text-xl text-accent">
              Maharshi <span className="text-leaf-500">Admin</span>
            </Link>
            <nav aria-label="Admin" className="flex flex-wrap gap-1">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-full px-3 py-1.5 text-sm font-medium text-ink/75 hover:bg-chip hover:text-accent">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <AccountMenu name={user.name} email={user.email} role={user.role} />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}

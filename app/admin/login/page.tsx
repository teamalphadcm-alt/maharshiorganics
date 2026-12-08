import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser, hasRole } from "@/lib/server/auth";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const user = await getAuthUser();
  if (user && hasRole(user.role, "STAFF")) redirect("/admin");

  return (
    <div className="grid min-h-screen bg-mint md:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-accent p-12 text-white md:flex">
        <div>
          <p className="font-display text-2xl">
            Maharshi <span className="text-leaf-500">Organics</span>
          </p>
        </div>
        <div className="max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">Operations console</p>
          <h2 className="font-display mt-4 text-4xl leading-tight">Orders, stock and content, in one place.</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Staff and administrators sign in here. Customer accounts sign in on the storefront.
          </p>
        </div>
        <p className="text-xs text-white/50">Restricted access. Every action is logged.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 md:hidden">
            <p className="font-display text-2xl text-accent">
              Maharshi <span className="text-leaf-500">Admin</span>
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-canvas p-8 shadow-soft sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">Staff sign in</p>
            <h1 className="font-display mt-2 text-3xl text-accent">Welcome back</h1>
            <p className="mt-2 text-sm text-ink/60">Use the email and password on your admin account.</p>
            <div className="mt-8">
              <LoginForm />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser, hasRole } from "@/lib/server/auth";
import WhatsAppSignIn from "@/components/account/WhatsAppSignIn";
import SignOutButton from "@/components/account/SignOutButton";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const user = await getAuthUser();
  if (user && hasRole(user.role, "STAFF")) redirect("/admin");

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-mint px-5 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-canvas p-8 shadow-soft sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">Staff sign in</p>
        <h1 className="font-display mt-2 text-3xl text-accent">Welcome back</h1>
        {user ? (
          <div className="mt-6 space-y-5">
            <p className="text-sm text-ink/75">This account does not have admin access. Ask a super admin to grant a staff role.</p>
            <SignOutButton redirectTo="/admin/login" />
          </div>
        ) : (
          <div className="mt-6">
            <WhatsAppSignIn next="/admin" />
          </div>
        )}
      </div>
    </div>
  );
}

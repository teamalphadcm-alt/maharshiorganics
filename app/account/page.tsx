import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/lib/server/db";
import { getAuthUser } from "@/lib/server/auth";
import SignOutButton from "@/components/account/SignOutButton";
import MarketingToggle from "@/components/account/MarketingToggle";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const auth = await getAuthUser();
  if (!auth) redirect("/account/sign-in");
  const user = await db.user.findUniqueOrThrow({
    where: { id: auth.id },
    select: { name: true, email: true, phone: true, phoneVerifiedAt: true, marketingConsent: true },
  });

  return (
    <section className="bg-mint py-16 sm:py-20">
      <div className="container-x mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">My account</p>
            <h1 className="font-display mt-2 text-4xl text-accent">Hello, {user.name.split(" ")[0]}</h1>
          </div>
          <SignOutButton />
        </div>

        <div className="rounded-3xl border border-line bg-canvas p-6 sm:p-8">
          <h2 className="font-display text-2xl text-accent">Profile</h2>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/50">Name</dt>
              <dd className="mt-1 font-semibold text-ink">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/50">Mobile (WhatsApp)</dt>
              <dd className="mt-1 font-semibold text-ink">
                {user.phone ?? "Not added"}{" "}
                {user.phoneVerifiedAt && <span className="text-leaf-500">(verified)</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/50">Email</dt>
              <dd className="mt-1 font-semibold text-ink">{user.email ?? "Not added"}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl border border-line bg-canvas p-6 sm:p-8">
          <MarketingToggle initial={user.marketingConsent} />
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/server/auth";
import AuthShell from "@/components/account/AuthShell";
import WhatsAppSignIn from "@/components/account/WhatsAppSignIn";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Maharshi Organics account to place orders and track deliveries.",
};

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  if (await getAuthUser()) redirect("/account");
  const { ref } = await searchParams;
  const referralCode = (ref ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 32).toUpperCase() || undefined;
  return (
    <AuthShell eyebrow="Create account" title="Join Maharshi Organics" subtitle="Enter your name and mobile number. We'll send a one-time code on WhatsApp.">
      <WhatsAppSignIn next="/account" referralCode={referralCode} />
    </AuthShell>
  );
}

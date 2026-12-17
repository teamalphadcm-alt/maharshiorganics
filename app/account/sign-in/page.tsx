import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/server/auth";
import AuthShell from "@/components/account/AuthShell";
import WhatsAppSignIn from "@/components/account/WhatsAppSignIn";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Maharshi Organics account with a WhatsApp code.",
};

/** Only same-site relative paths are allowed as a post-sign-in destination. */
function safeNext(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const destination = safeNext(next);
  if (await getAuthUser()) redirect(destination);
  return (
    <AuthShell eyebrow="Welcome back" title="Sign in with WhatsApp" subtitle="Enter your mobile number. We'll send a one-time code on WhatsApp.">
      <WhatsAppSignIn next={destination} />
    </AuthShell>
  );
}

import { redirect } from "next/navigation";

// Convenience alias. The real pages live under /account.
export default function Page() {
  redirect("/account/sign-up");
}

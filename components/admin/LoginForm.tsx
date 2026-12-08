"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { btnCls, inputCls } from "@/components/admin/ui";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = new FormData(e.currentTarget);
    try {
      const { user } = await api<{ user: { role: string } }>("POST", "/api/auth/login", {
        email: String(f.get("email") ?? "").trim(),
        password: String(f.get("password") ?? ""),
      });
      if (user.role === "CUSTOMER") {
        // Customers have a storefront account but no admin access. Drop the session we just created.
        await api("POST", "/api/auth/logout").catch(() => undefined);
        setError("This account does not have admin access. Ask a super admin to grant a staff role.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="block text-sm font-semibold text-ink">
          Work email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoFocus
          autoComplete="username"
          inputMode="email"
          placeholder="name@example.com"
          className={`${inputCls} mt-2 py-2.5`}
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="admin-password" className="block text-sm font-semibold text-ink">
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="text-xs font-semibold text-leaf-500 hover:text-accent"
            aria-controls="admin-password"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <input
          id="admin-password"
          name="password"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="current-password"
          className={`${inputCls} mt-2 py-2.5`}
        />
      </div>

      {error && (
        <div role="alert" className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <span aria-hidden className="mt-0.5 font-bold">!</span>
          <p>{error}</p>
        </div>
      )}

      <button type="submit" disabled={busy} className={`${btnCls} w-full py-3`}>
        {busy ? "Signing in…" : "Sign in to admin"}
      </button>
    </form>
  );
}

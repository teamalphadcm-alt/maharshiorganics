"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { inputCls } from "@/components/admin/ui";

export default function RoleSelect({ id, role, disabled }: { id: string; role: string; disabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div>
      <select
        className={`${inputCls} w-40`}
        value={role}
        disabled={disabled || busy}
        onChange={async (e) => {
          setBusy(true);
          setErr(null);
          try {
            await api("PATCH", `/api/admin/users/${id}/role`, { role: e.target.value });
            router.refresh();
          } catch (error) {
            setErr(error instanceof Error ? error.message : "Failed");
          } finally {
            setBusy(false);
          }
        }}
      >
        <option value="ADMIN">Admin</option>
        <option value="STAFF">Staff</option>
        <option value="CUSTOMER">Customer (remove access)</option>
        {role === "SUPER_ADMIN" && <option value="SUPER_ADMIN">Super admin</option>}
      </select>
      {err && <p role="alert" className="mt-1 text-xs text-red-700">{err}</p>}
    </div>
  );
}

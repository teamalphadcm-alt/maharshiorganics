"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { btnCls, btnGhostCls } from "@/components/admin/ui";

export default function ModerationButtons({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function set(next: "APPROVED" | "REJECTED" | "PENDING") {
    setBusy(true);
    await api("PATCH", `/api/admin/reviews/${id}`, { status: next }).catch(() => undefined);
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="flex gap-2">
      {status !== "APPROVED" && <button className={btnCls} disabled={busy} onClick={() => set("APPROVED")}>Approve</button>}
      {status !== "REJECTED" && <button className={btnGhostCls} disabled={busy} onClick={() => set("REJECTED")}>Reject</button>}
    </div>
  );
}

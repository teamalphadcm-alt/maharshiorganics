"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import type { FieldDef } from "@/lib/admin-cms-fields";
import { btnCls, btnDangerCls, btnGhostCls, inputCls } from "@/components/admin/ui";

type Item = Record<string, unknown> & { id: string };

export default function ContentManager(props: {
  type: string;
  fields: FieldDef[];
  labelKey: string;
  toggleKey?: string;
  toggleLabel?: string;
  items: Item[];
}) {
  const { type, fields, labelKey, toggleKey, toggleLabel, items } = props;
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const base = `/api/admin/cms/${type}`;

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  function parseValue(f: FieldDef, raw: FormDataEntryValue | null): unknown {
    if (f.kind === "bool") return raw === "on";
    const s = String(raw ?? "").trim();
    if (f.kind === "number") return s === "" ? 0 : Number(s);
    if (s === "") return f.required ? s : undefined;
    return s;
  }

  return (
    <div className="space-y-8">
      {items.length > 0 && (
        <ul className="divide-y divide-line">
          {items.map((it) => (
            <li key={it.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="truncate font-semibold">{String(it[labelKey] ?? "")}</p>
                {toggleKey && <p className="text-xs text-ink/50">{toggleLabel}: {it[toggleKey] ? "yes" : "no"}</p>}
              </div>
              <div className="flex gap-2">
                {toggleKey && (
                  <button className={btnGhostCls} disabled={busy} onClick={() => act(() => api("PATCH", `${base}/${it.id}`, { [toggleKey]: !it[toggleKey] }))}>
                    {it[toggleKey] ? "Turn off" : "Turn on"}
                  </button>
                )}
                <button className={btnDangerCls} disabled={busy} onClick={() => { if (confirm("Delete this item?")) act(() => api("DELETE", `${base}/${it.id}`)); }}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form
        className="grid gap-4 rounded-2xl border border-dashed border-line p-5 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const body: Record<string, unknown> = {};
          for (const field of fields) {
            const v = parseValue(field, f.get(field.name));
            if (v !== undefined) body[field.name] = v;
          }
          act(async () => {
            await api("POST", base, body);
            (e.target as HTMLFormElement).reset();
          });
        }}
      >
        <p className="md:col-span-2 font-display text-xl text-accent">Add new</p>
        {fields.map((f) => (
          <label key={f.name} className={`text-sm font-semibold ${f.kind === "textarea" ? "md:col-span-2" : ""}`}>
            {f.label}{f.required && " *"}
            {f.kind === "textarea" ? (
              <textarea name={f.name} required={f.required} rows={4} className={`${inputCls} mt-1`} />
            ) : f.kind === "bool" ? (
              <span className="mt-2 flex items-center gap-2 font-normal"><input type="checkbox" name={f.name} /> Yes</span>
            ) : (
              <input name={f.name} required={f.required} type={f.kind === "number" ? "number" : f.kind === "url" ? "url" : f.kind === "datetime" ? "datetime-local" : "text"} className={`${inputCls} mt-1`} />
            )}
          </label>
        ))}
        {err && <p role="alert" className="md:col-span-2 text-sm text-red-700">{err}</p>}
        <div className="md:col-span-2">
          <button className={btnCls} disabled={busy}>{busy ? "Saving…" : "Add"}</button>
        </div>
      </form>
    </div>
  );
}

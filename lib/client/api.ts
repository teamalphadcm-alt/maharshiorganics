/**
 * Browser-side call to our own API. Cookies are sent automatically (same origin).
 * Throws an Error carrying the server's safe, user-facing message.
 */
export async function api<T = unknown>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: body !== undefined ? { "content-type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const json = (await res.json().catch(() => null)) as { data?: T; error?: { message?: string; details?: unknown } } | null;
  if (!res.ok) {
    const details = Array.isArray(json?.error?.details)
      ? (json!.error!.details as { message: string }[]).map((d) => d.message).join(". ")
      : "";
    throw new Error(details || json?.error?.message || "Something went wrong. Please try again.");
  }
  return json?.data as T;
}

/** Rupees typed by a person → integer paise. */
export const toPaise = (rupees: string) => Math.round(Number(rupees) * 100);
/** Integer paise → rupees for inputs. */
export const fromPaise = (paise: number | null | undefined) => (paise == null ? "" : String(paise / 100));

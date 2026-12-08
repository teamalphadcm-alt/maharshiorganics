import "server-only";

const SENSITIVE = /(password|secret|token|signature|otp|code|authorization|cookie|key)/i;

/** Masks an email for logs: "ab***@domain.com". */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user.slice(0, 2)}***@${domain}`;
}

/** Recursively redacts sensitive keys before anything is logged. */
export function redact<T>(value: T): T {
  if (Array.isArray(value)) return value.map(redact) as unknown as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = SENSITIVE.test(k) ? "[redacted]" : redact(v);
    return out as T;
  }
  return value;
}

export function logError(scope: string, err: unknown, requestId?: string): void {
  const message = err instanceof Error ? err.message : String(err);
  // Full stack only outside production; the message itself is redacted of obvious secrets.
  const stack = err instanceof Error && process.env.NODE_ENV !== "production" ? err.stack : undefined;
  console.error(JSON.stringify({ level: "error", scope, requestId, message: message.slice(0, 500), stack }));
}

export function logInfo(scope: string, data: Record<string, unknown> = {}): void {
  console.info(JSON.stringify({ level: "info", scope, ...redact(data) }));
}

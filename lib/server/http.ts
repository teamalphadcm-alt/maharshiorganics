import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { ConfigError, env, siteUrl } from "@/lib/server/env";
import { logError } from "@/lib/server/log";

/** An error with a safe, client-facing message. Anything else becomes a generic 500. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const errors = {
  badRequest: (msg = "Invalid request", details?: unknown) => new ApiError(400, "BAD_REQUEST", msg, details),
  unauthorized: (msg = "Please sign in to continue") => new ApiError(401, "UNAUTHORIZED", msg),
  forbidden: (msg = "You do not have permission to do this") => new ApiError(403, "FORBIDDEN", msg),
  notFound: (what = "Resource") => new ApiError(404, "NOT_FOUND", `${what} not found`),
  conflict: (msg: string) => new ApiError(409, "CONFLICT", msg),
  tooMany: (msg = "Too many attempts. Please try again later.", retryAfter?: number) =>
    new ApiError(429, "RATE_LIMITED", msg, retryAfter ? { retryAfter } : undefined),
  unprocessable: (msg: string, details?: unknown) => new ApiError(422, "UNPROCESSABLE", msg, details),
};

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json({ data }, { status: 200, ...init });
}

export function created<T>(data: T): NextResponse {
  return NextResponse.json({ data }, { status: 201 });
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

/** Maps any thrown value to a JSON response. Stack traces and internals never reach the client. */
export function toErrorResponse(err: unknown, requestId: string): NextResponse {
  if (err instanceof ApiError) {
    const body: Record<string, unknown> = { error: { code: err.code, message: err.message, requestId } };
    if (err.details !== undefined) (body.error as Record<string, unknown>).details = err.details;
    return NextResponse.json(body, { status: err.status });
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      { error: { code: "VALIDATION_FAILED", message: "Some fields are invalid", requestId, details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })) } },
      { status: 422 },
    );
  }
  // Prisma unique-constraint violation (duplicate SKU or slug) → 409 naming the field only.
  if (typeof err === "object" && err !== null && (err as { code?: unknown }).code === "P2002") {
    const target = (err as { meta?: { target?: unknown } }).meta?.target;
    const field = Array.isArray(target) ? String(target[0]) : "value";
    return NextResponse.json({ error: { code: "CONFLICT", message: `That ${field} is already in use`, requestId } }, { status: 409 });
  }
  if (err instanceof ConfigError) {
    logError("config", err, requestId);
    return NextResponse.json({ error: { code: "SERVICE_NOT_CONFIGURED", message: "This feature is not available right now", requestId } }, { status: 503 });
  }
  logError("unhandled", err, requestId);
  return NextResponse.json({ error: { code: "INTERNAL", message: "Something went wrong. Please try again.", requestId } }, { status: 500 });
}

type Ctx = { params: Promise<Record<string, string>> };
type Handler = (req: Request, ctx: Ctx) => Promise<Response>;

/** Wraps a route handler so every error is converted to a safe response with a request id. */
export function route(handler: Handler): (req: Request, ctx: Ctx) => Promise<Response> {
  return async (req, ctx) => {
    const requestId = crypto.randomUUID();
    try {
      return await handler(req, ctx);
    } catch (err) {
      return toErrorResponse(err, requestId);
    }
  };
}

/** Parses and validates a JSON body against a Zod schema. */
export async function readBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) throw errors.badRequest("Send the request as JSON");
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw errors.badRequest("Malformed JSON body");
  }
  return schema.parse(raw);
}

/** Parses query parameters against a Zod schema. */
export function readQuery<T>(req: Request, schema: ZodType<T>): T {
  const params = Object.fromEntries(new URL(req.url).searchParams.entries());
  return schema.parse(params);
}

/**
 * CSRF defence for state-changing requests. Auth cookies are SameSite=Lax and JSON bodies
 * force a CORS preflight, so a cross-site page cannot submit them. We also reject any
 * request whose Origin header is not this site.
 */
export function assertSameOrigin(req: Request): void {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser clients (webhooks, server-to-server) send no Origin
  const allowed = new Set([new URL(siteUrl()).origin]);
  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }
  if (!allowed.has(origin)) throw errors.forbidden("Request origin is not allowed");
}

export function clientIp(req: Request): string | undefined {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || undefined;
}

export { env };

import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { enquiries, emailOutbox } from "@/db/schema";
import {
  enquirySchema,
  idempotencySchema,
  type ValidEnquiry,
} from "@/lib/validation/enquiry";
import type { EnquiryEnv } from "@/lib/server/types";
import { captureMessage } from "@sentry/cloudflare";

const MAX_BODY = 8192;
const WINDOW_SECONDS = 600;
const MAX_REQUESTS = 8;

function response(status: number, message: string, id?: string) {
  return Response.json(
    { message, ...(id ? { id } : {}) },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

export async function digest(value: string) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

async function readBody(request: Request): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && Number(length) > MAX_BODY) throw new Error("too_large");
  if (!request.body) throw new Error("invalid");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();
      throw new Error("too_large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

export function payloadFingerprint(data: ValidEnquiry) {
  return digest(
    JSON.stringify([
      data.name,
      data.phone,
      data.service,
      data.locality,
      data.description,
      data.callback,
    ]),
  );
}

export async function verifyTurnstile(
  token: string,
  secret: string,
  hostname: string,
  ip?: string,
) {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const result = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!result.ok) throw new Error("verification_unavailable");
  const data = (await result.json()) as {
    success?: boolean;
    hostname?: string;
    action?: string;
  };
  return (
    data.success === true &&
    data.hostname === hostname &&
    data.action === "enquiry"
  );
}

export async function handleEnquiry(
  request: Request,
  env: EnquiryEnv,
  verify = verifyTurnstile,
): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== "POST") return response(405, "Method not allowed.");
  if (request.headers.get("origin") !== url.origin)
    return response(403, "Request origin is not allowed.");
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    return response(415, "Expected JSON.");
  const key = idempotencySchema.safeParse(
    request.headers.get("idempotency-key"),
  );
  if (!key.success) return response(400, "Invalid request identifier.");
  let raw: unknown;
  try {
    raw = await readBody(request);
  } catch (error) {
    return response(
      error instanceof Error && error.message === "too_large" ? 413 : 400,
      "Invalid request body.",
    );
  }
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success)
    return response(400, "Please check the enquiry details.");
  const data = parsed.data;
  if (data.website) return response(400, "Invalid request.");
  if (!env.DB || !env.TURNSTILE_SECRET_KEY || !env.RATE_LIMIT_SALT)
    return response(503, "Enquiries are temporarily unavailable.");
  try {
    const db = drizzle(env.DB);
    const fingerprint = await payloadFingerprint(data);
    const existing = await db
      .select({ id: enquiries.id, fingerprint: enquiries.fingerprint })
      .from(enquiries)
      .where(eq(enquiries.idempotencyKey, key.data))
      .get();
    if (existing)
      return existing.fingerprint === fingerprint
        ? response(200, "Enquiry received.", existing.id)
        : response(409, "Request identifier was already used.");
    const ip = request.headers.get("CF-Connecting-IP") || "local";
    const now = Math.floor(Date.now() / 1000);
    const bucket = Math.floor(now / WINDOW_SECONDS);
    const rateKey = await digest(`${env.RATE_LIMIT_SALT}:${ip}:${bucket}`);
    const count = await env.DB.prepare(
      `INSERT INTO rate_limits (key, count, expires_at) VALUES (?, 1, ?)
      ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count`,
    )
      .bind(rateKey, (bucket + 2) * WINDOW_SECONDS)
      .first<{ count: number }>();
    if (!count || count.count > MAX_REQUESTS)
      return response(429, "Too many attempts. Please try again later.");
    if (
      !(await verify(
        data.turnstileToken,
        env.TURNSTILE_SECRET_KEY,
        url.hostname,
        ip === "local" ? undefined : ip,
      ))
    )
      return response(400, "Verification failed. Please try again.");
    const id = crypto.randomUUID();
    try {
      await db.batch([
        db.insert(enquiries).values({
          id,
          idempotencyKey: key.data,
          fingerprint,
          name: data.name,
          phone: data.phone,
          service: data.service,
          locality: data.locality,
          description: data.description,
          callback: data.callback,
          createdAt: now,
        }),
        db
          .insert(emailOutbox)
          .values({ id, enquiryId: id, nextAttemptAt: now }),
      ]);
    } catch {
      // Concurrent retries can race the unique key. Only acknowledge a matching saved record.
      const saved = await db
        .select({ id: enquiries.id, fingerprint: enquiries.fingerprint })
        .from(enquiries)
        .where(eq(enquiries.idempotencyKey, key.data))
        .get();
      if (saved?.fingerprint === fingerprint)
        return response(200, "Enquiry received.", saved.id);
      throw new Error("persistence_failed");
    }
    return response(201, "Enquiry received.", id);
  } catch {
    console.error("enquiry_processing_failed");
    captureMessage("enquiry_processing_failed", "error");
    return response(
      503,
      "Enquiries are temporarily unavailable. Please try again.",
    );
  }
}

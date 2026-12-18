import { before, after, beforeEach, test, mock } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { getPlatformProxy, type PlatformProxy } from "wrangler";
import type { D1Database } from "@cloudflare/workers-types";
import { handleEnquiry, verifyTurnstile } from "../../lib/server/enquiries";
import { claimDue, processOutbox, MAX_ATTEMPTS } from "../../lib/server/outbox";
import type { EnquiryEnv, EmailEnv } from "../../lib/server/types";

let proxy: PlatformProxy<{ DB: D1Database }>;
let env: EnquiryEnv;
const base = {
  name: "Test Customer",
  phone: "9876543210",
  service: "plumbing",
  locality: "Adyar",
  description: "Kitchen tap has a slow leak",
  callback: "",
  website: "",
  turnstileToken: "test-token",
};
const verify = async () => true;
function request(data: unknown = base, key = crypto.randomUUID()) {
  return new Request("https://example.com/api/enquiries", {
    method: "POST",
    headers: {
      origin: "https://example.com",
      "content-type": "application/json",
      "idempotency-key": key,
      "CF-Connecting-IP": "127.0.0.1",
    },
    body: JSON.stringify(data),
  });
}
async function count(table: "enquiries" | "email_outbox") {
  return (await env.DB.prepare(`SELECT COUNT(*) AS count FROM ${table}`).first<{
    count: number;
  }>())!.count;
}
function emailEnv(): EmailEnv {
  return {
    DB: env.DB,
    RESEND_API_KEY: "test",
    NOTIFICATION_FROM: "test@example.com",
    NOTIFICATION_TO: "owner@example.com",
  };
}
before(async () => {
  proxy = await getPlatformProxy<{ DB: D1Database }>({
    configPath: "wrangler.jsonc",
    persist: false,
    remoteBindings: false,
    envFiles: [],
  });
  env = {
    DB: proxy.env.DB,
    TURNSTILE_SECRET_KEY: "test",
    RATE_LIMIT_SALT: "test-salt",
  };
  const files = (await readdir("db/migrations"))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const migration = await readFile(`db/migrations/${file}`, "utf8");
    await env.DB.batch(
      migration
        .split("--> statement-breakpoint")
        .map((sql) => sql.trim())
        .filter(Boolean)
        .map((sql) => env.DB.prepare(sql)),
    );
  }
});
after(async () => {
  await proxy?.dispose();
});
beforeEach(async () => {
  await env.DB.batch(
    [
      "DELETE FROM email_outbox",
      "DELETE FROM enquiries",
      "DELETE FROM rate_limits",
    ].map((sql) => env.DB.prepare(sql)),
  );
});

test("valid submission atomically persists enquiry and outbox; retry is idempotent", async () => {
  const key = crypto.randomUUID();
  const first = await handleEnquiry(request(base, key), env, verify);
  assert.equal(first.status, 201);
  const id = ((await first.json()) as { id: string }).id;
  const retry = await handleEnquiry(request(base, key), env, verify);
  assert.equal(retry.status, 200);
  assert.equal(((await retry.json()) as { id: string }).id, id);
  assert.equal(await count("enquiries"), 1);
  assert.equal(await count("email_outbox"), 1);
  assert.equal(
    (
      await handleEnquiry(
        request({ ...base, description: "A different problem here" }, key),
        env,
        verify,
      )
    ).status,
    409,
  );
});
test("rejects missing fields, phone, service, honeypot and invalid verification", async () => {
  for (const data of [
    {},
    { ...base, phone: "123" },
    { ...base, service: "other" },
    { ...base, website: "spam" },
  ]) {
    assert.equal((await handleEnquiry(request(data), env, verify)).status, 400);
  }
  assert.equal(
    (await handleEnquiry(request(), env, async () => false)).status,
    400,
  );
  assert.equal(await count("enquiries"), 0);
});
test("Turnstile requires a matching hostname and action", async () => {
  const stub = mock.method(globalThis, "fetch", async () =>
    Response.json({
      success: true,
      hostname: "wrong.example",
      action: "enquiry",
    }),
  );
  try {
    assert.equal(
      await verifyTurnstile("token", "secret", "example.com"),
      false,
    );
  } finally {
    stub.mock.restore();
  }
});
test("rejects cross-origin and oversized requests", async () => {
  const cross = request();
  cross.headers.set("origin", "https://evil.example");
  assert.equal((await handleEnquiry(cross, env, verify)).status, 403);
  assert.equal(
    (
      await handleEnquiry(
        request({ ...base, description: "x".repeat(9000) }),
        env,
        verify,
      )
    ).status,
    413,
  );
});
test("database failure never returns success", async () => {
  const broken = {
    ...env,
    DB: {
      prepare() {
        throw new Error("unavailable");
      },
    } as unknown as D1Database,
  };
  assert.equal((await handleEnquiry(request(), broken, verify)).status, 503);
});
test("outbox failure rolls back the enquiry insert", async () => {
  await env.DB.prepare(
    "CREATE TRIGGER reject_outbox BEFORE INSERT ON email_outbox BEGIN SELECT RAISE(ABORT, 'test failure'); END",
  ).run();
  try {
    assert.equal((await handleEnquiry(request(), env, verify)).status, 503);
    assert.equal(await count("enquiries"), 0);
    assert.equal(await count("email_outbox"), 0);
  } finally {
    await env.DB.prepare("DROP TRIGGER reject_outbox").run();
  }
});
test("untrusted markup is stored as text without execution", async () => {
  const description = "<script>alert('test')</script> leaking tap";
  assert.equal(
    (await handleEnquiry(request({ ...base, description }), env, verify))
      .status,
    201,
  );
  const row = await env.DB.prepare("SELECT description FROM enquiries").first<{
    description: string;
  }>();
  assert.equal(row?.description, description);
});
test("rate limit rejects excessive attempts", async () => {
  for (let i = 0; i < 8; i++)
    assert.equal(
      (await handleEnquiry(request(), env, async () => false)).status,
      400,
    );
  assert.equal((await handleEnquiry(request(), env, verify)).status, 429);
});
test("concurrent retries do not duplicate records", async () => {
  const key = crypto.randomUUID();
  const responses = await Promise.all(
    [1, 2, 3].map(() => handleEnquiry(request(base, key), env, verify)),
  );
  assert.ok(responses.every((r) => r.ok));
  assert.equal(await count("enquiries"), 1);
  assert.equal(await count("email_outbox"), 1);
});
test("failed delivery retains enquiry and retry can succeed", async () => {
  await handleEnquiry(request(), env, verify);
  const now = Math.floor(Date.now() / 1000);
  const unavailable = (async () =>
    new Response(null, { status: 503 })) as typeof fetch;
  await processOutbox(emailEnv(), unavailable, now);
  const pending = await env.DB.prepare(
    "SELECT status, attempts, next_attempt_at FROM email_outbox",
  ).first<{ status: string; attempts: number; next_attempt_at: number }>();
  assert.equal(pending?.status, "pending");
  assert.equal(pending?.attempts, 1);
  assert.equal(pending?.next_attempt_at, now + 60);
  await processOutbox(
    emailEnv(),
    (async () => new Response(null, { status: 200 })) as typeof fetch,
    now + 60,
  );
  assert.equal(
    (
      await env.DB.prepare("SELECT status FROM email_outbox").first<{
        status: string;
      }>()
    )?.status,
    "sent",
  );
  assert.equal(await count("enquiries"), 1);
});
test("retry limit records permanent failure", async () => {
  await handleEnquiry(request(), env, verify);
  await env.DB.prepare("UPDATE email_outbox SET attempts = ?")
    .bind(MAX_ATTEMPTS - 1)
    .run();
  await processOutbox(emailEnv(), (async () => {
    throw new Error("network");
  }) as typeof fetch);
  assert.equal(
    (
      await env.DB.prepare("SELECT status FROM email_outbox").first<{
        status: string;
      }>()
    )?.status,
    "failed",
  );
  assert.equal(await count("enquiries"), 1);
});
test("concurrent claims lease each row once", async () => {
  await handleEnquiry(request(), env, verify);
  const now = Math.floor(Date.now() / 1000);
  const claims = await Promise.all([
    claimDue(env.DB, now, "a"),
    claimDue(env.DB, now, "b"),
  ]);
  assert.equal(claims.flat().length, 1);
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  enquirySchema,
  normalizeIndianPhone,
} from "../../lib/validation/enquiry";
import { phoneHref, whatsappHref } from "../../lib/content";
import { retryDelay } from "../../lib/server/outbox";
import { sanitizeEvent } from "../../lib/analytics/sentry-sanitize";
import { jsonLd, pageMetadata } from "../../lib/seo";

test("normalizes Indian mobile numbers and rejects invalid input", () => {
  assert.equal(normalizeIndianPhone("98765 43210"), "+919876543210");
  assert.equal(normalizeIndianPhone("+91 9876543210"), "+919876543210");
  assert.equal(normalizeIndianPhone("1234"), null);
  assert.equal(
    enquirySchema.safeParse({ name: "A", phone: "123", service: "other" })
      .success,
    false,
  );
});
test("contact links validate numbers and encode messages", () => {
  assert.equal(phoneHref("+91 98765 43210"), "tel:+919876543210");
  assert.equal(phoneHref("invalid"), null);
  assert.equal(
    whatsappHref("919876543210", "AC & repairs"),
    "https://wa.me/919876543210?text=AC%20%26%20repairs",
  );
});
test("retry delay grows and is capped", () => {
  assert.equal(retryDelay(1), 60);
  assert.equal(retryDelay(3), 240);
  assert.equal(retryDelay(20), 3600);
});
test("error reporting drops request data and messages", () => {
  const event = sanitizeEvent({
    type: undefined,
    message: "private",
    request: { url: "https://example.com/?phone=private" },
    user: { email: "private" },
  });
  assert.equal(event.message, "Application error");
  assert.equal(event.request, undefined);
  assert.equal(event.user, undefined);
});
test("structured data escapes script markup", () => {
  const encoded = jsonLd({ name: "</script><script>alert(1)</script>" });
  assert.equal(encoded.includes("<"), false);
  assert.equal(JSON.parse(encoded).name, "</script><script>alert(1)</script>");
});
test("canonical metadata uses the configured origin", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = "https://example.test";
  try {
    assert.equal(
      pageMetadata("/services/", "Services", "Description").alternates
        ?.canonical,
      "https://example.test/services/",
    );
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
});

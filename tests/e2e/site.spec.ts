import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("unknown routes return a useful 404", async ({ page }) => {
  const response = await page.goto("/missing-service-page/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Page not found",
  );
  await expect(
    page.getByRole("link", { name: "Return to homepage" }),
  ).toBeVisible();
});

test("navigation and layout work at representative widths", async ({
  page,
}) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Home repairs",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
    if (width <= 800) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(
        page.getByRole("navigation", { name: "Main navigation" }),
      ).toBeVisible();
      await page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "Services", exact: true })
        .click();
    } else {
      await page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "Services", exact: true })
        .click();
    }
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Home services",
    );
  }
});

test("homepage accessibility and desktop capture", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("enquiry keeps data after failure and reports success only after response", async ({
  page,
}) => {
  await page.route("**/turnstile/v0/api.js*", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile = {
      render: function(el, options) { window.testWidget = options; setTimeout(function(){ options.callback("test-token"); }, 30); return "widget"; },
      reset: function() { setTimeout(function(){ window.testWidget.callback("new-token"); }, 30); },
      remove: function() {}
    };`,
    }),
  );
  let attempts = 0;
  const keys: string[] = [];
  await page.route("**/api/enquiries", async (route) => {
    keys.push(route.request().headers()["idempotency-key"]);
    attempts++;
    await route.fulfill({
      status: attempts === 1 ? 503 : 201,
      json:
        attempts === 1 ? { message: "Please try again." } : { id: "saved-id" },
    });
  });
  await page.addInitScript(() => {
    localStorage.setItem("analytics-consent", "granted");
    window.dataLayer = [];
  });
  await page.goto("/contact/?service=plumbing");
  await page.getByLabel("Your name").fill("Test Customer");
  await page.getByLabel("Phone number").fill("9876543210");
  await page.getByLabel("Locality", { exact: true }).fill("Adyar");
  await page
    .getByLabel("Describe the issue")
    .fill("Kitchen tap has a slow leak");
  await expect(page.getByLabel("Service", { exact: true })).toHaveValue(
    "plumbing",
  );
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(
    page.getByText("Please try again. Your entries have been kept."),
  ).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveValue("Test Customer");
  expect(
    await page.evaluate(() =>
      window.dataLayer?.some((e) => e.event === "enquiry_submit_success"),
    ),
  ).toBeFalsy();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(
    page.getByRole("heading", { name: "Enquiry received" }),
  ).toBeVisible();
  expect(keys[0]).toBe(keys[1]);
  const event = await page.evaluate(() =>
    window.dataLayer?.find((e) => e.event === "enquiry_submit_success"),
  );
  expect(event).toEqual({
    event: "enquiry_submit_success",
    service: "plumbing",
    locality: "Adyar",
  });
});

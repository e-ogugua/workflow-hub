import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  test("homepage loads successfully", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/./); // Has some title
  });

  test("page is responsive", async ({ page }) => {
    await page.goto("/");

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator("body")).toBeVisible();

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator("body")).toBeVisible();
  });
});

test("Content Hub filters and opens a resource with Enter", async ({
  page,
}) => {
  await page.goto("/");
  const hub = page.getByRole("region", { name: "Content Hub" });
  await hub.getByRole("button", { name: "Ethics", exact: true }).click();
  await expect(hub.getByRole("article")).toHaveCount(1);
  const link = hub.getByRole("link", { name: /AI Ethics in Content Creation/ });
  await expect(link).toBeVisible();
  await link.press("Enter");
  await expect(page).toHaveURL(/\/content\/2$/);
});

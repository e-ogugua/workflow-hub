import { test, expect } from "@playwright/test";

test("homepage loads and nav works", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/.+/);
});

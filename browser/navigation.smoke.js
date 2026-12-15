import { test, expect } from "@playwright/test";

test("anonymous dashboard visits redirect to the login form", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
  await expect(page.locator('input[type="tel"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});

test("a broken link offers keyboard recovery to login", async ({ page }) => {
  await page.goto("/missing/page");
  await expect(page.getByRole("heading", { name: "404 Page not found" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Go home" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/login");
});

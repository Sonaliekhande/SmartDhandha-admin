import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function check(builder) {
  const { violations } = await builder.analyze();
  expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
}

for (const path of ["/login", "/missing/page"]) {
  test("accessibility " + path, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await check(new AxeBuilder({ page }));
  });
}

test("mobile navigation supports Escape and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.addInitScript(() => localStorage.setItem("sdSession", "active"));
  await page.route("**/api/auth/refresh", route => route.fulfill({ json: { token: "test" } }));
  await page.route("**/api/profile", route => route.fulfill({ json: {
    role: "user", fullName: "Test Owner", email: "owner@example.com", isApproved: true,
  } }));
  await page.goto("/profile");
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  await toggle.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("link", { name: "Dashboard" })).toBeVisible();
  await check(new AxeBuilder({ page }).include("#mobile-nav"));
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(toggle).toBeFocused();
});

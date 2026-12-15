import { expect, test } from "@playwright/test";
import { env } from "node:process";

for (const [size, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
  test("visual evidence " + size, async ({ page, browserName }, info) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem("sdSession", "active"));
    await page.route("**/api/**", route => {
      const path = new URL(route.request().url()).pathname;
      const json = path.endsWith("/refresh") ? { token: "fixture" }
        : path.endsWith("/profile") ? { role: "user", fullName: "Demo Owner",
          businessName: "Sample Store", email: "demo@example.invalid", isApproved: true }
        : path.endsWith("/stats") ? { salesToday: 4200, profitToday: 950, totalReceivables: 860, inventoryValue: 12450, expensesThisMonth: 600, lowStockCount: 0 }
        : path.endsWith("-chart") ? { labels: ["Mon", "Tue", "Wed"], datasets: [{ label: "Demo", data: [1, 3, 2] }] }
        : [];
      return route.fulfill({ json });
    });
    const capture = async label => {
      const name = browserName + "-" + size + "-" + label + ".png";
      const path = env.SD_EVIDENCE_DIR ? env.SD_EVIDENCE_DIR + "/" + name : info.outputPath(name);
      await page.screenshot({ path, animations: "disabled" });
      await info.attach(label, { path, contentType: "image/png" });
    };
    for (const [path, selector, label] of [["/login", "#mobile", "login"],
      ["/contact", "textarea", "contact"], ["/missing", "h1", "404"], ["/dashboard", "#workspace", "dashboard"]]) {
      await page.goto(path);
      await expect(page.locator(selector).first()).toBeVisible();
      if (label === "dashboard") {
        await expect(page.getByText("Sales Today", { exact: true })).toBeVisible();
        await page.waitForFunction(() => document.querySelectorAll("canvas").length >= 2);
        await page.waitForTimeout(1100); // Allow Chart.js to finish its initial animation.
      }
      await capture(label);
    }
    if (size === "mobile") {
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await capture("menu");
    }
  });
}

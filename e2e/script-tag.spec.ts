import { expect, test } from "@playwright/test";

test("one script line adds snow, the menu, and can be stopped", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/examples/plain-html/index.html");

  await expect(page.locator("[data-rlis-root] canvas")).toHaveCount(1);
  await page.getByRole("button", { name: "Snow controls" }).click();
  await expect(page.getByRole("menuitem", { name: "Gust of wind" })).toBeVisible();

  // The page's own button still works under the snow.
  await page.getByRole("button", { name: "Click me" }).click();
  await expect(page.getByText("Clicked!")).toBeVisible();

  const version = await page.evaluate(() => (window as unknown as { LetItSnow: { version: string } }).LetItSnow.version);
  expect(version).toMatch(/^\d+\.\d+\.\d+/);

  await page.evaluate(() => (window as unknown as { LetItSnow: { stop: () => void } }).LetItSnow.stop());
  await expect(page.locator("[data-rlis-root]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

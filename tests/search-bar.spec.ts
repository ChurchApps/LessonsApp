import type { Page } from "@playwright/test";
import { browseTest as test, expect } from "./helpers/test-fixtures";

const RESULTS = [
  { id: "s1", type: "study", name: "Peace Study", programSlug: "ark", studySlug: "peace", age: "Elementary", programName: "Ark" },
  { id: "l1", type: "lesson", name: "Peace Lesson", programSlug: "ark", studySlug: "peace", lessonSlug: "one", age: "Elementary" }
];

const searchFor = async (page: Page, text: string) => {
  await page.route("**/api/search?*", route => route.fulfill({ json: { results: RESULTS, count: RESULTS.length } }));
  await page.goto("/faq");
  const input = page.getByRole("combobox", { name: "Search curriculum" });
  // The button does nothing until the page hydrates.
  await expect(async () => {
    await page.getByRole("button", { name: "Search curriculum" }).click({ timeout: 2000 });
    await expect(input).toBeVisible({ timeout: 2000 });
  }).toPass();
  await input.fill(text);
  await expect(page.getByRole("option")).toHaveCount(RESULTS.length);
  return input;
};

test.describe("Header search", () => {
  for (const width of [320, 390, 768]) {
    test(`opens without pushing the page sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const box = await (await searchFor(page, "peace")).boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test("suggestions can be chosen with the keyboard", async ({ page }) => {
    const input = await searchFor(page, "peace");
    await input.press("ArrowDown");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(page).toHaveURL(/\/ark\/peace\/one$/);
  });

  test("Enter without a chosen suggestion opens the results page", async ({ page }) => {
    const input = await searchFor(page, "peace");
    await input.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=peace$/);
  });
});

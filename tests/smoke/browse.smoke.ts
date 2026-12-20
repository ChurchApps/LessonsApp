import { test, expect, openPage, childLinks } from "./fixtures";

// Walks the public catalog from the home page down to one lesson. The pages are rendered
// on the server from LessonsApi, so a page that lists its children proves the data loaded.

test("home page lists programs and studies", async ({ page }) => {
  await openPage(page, "/");
  await expect(page.locator('#aboutSection iframe, #navbar a[href^="/login"]')).toHaveCount(0);
  await expect(page.locator("#aboutSection h2")).toBeVisible();
  await page.locator('a[href="#freeplay"]').click();
  await expect(page.locator("#freeplay h2")).toBeInViewport();
  await expect(page.locator('#freeplay a[href="https://freeplay.church/#download"]')).toBeVisible();
  const tour = page.locator("#freeplay video");
  await expect(tour).toHaveAttribute("preload", "none");
  await page.getByRole("button", { name: /Watch the FreePlay tour/ }).click();
  await expect.poll(() => tour.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
  const studies = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") || "").filter((h) => /^\/[\w-]+\/[\w-]+$/.test(h)));
  expect(studies.length, "study links on the home page").toBeGreaterThan(0);
});

test("program, study and lesson pages render", async ({ page }) => {
  await openPage(page, "/");
  const study = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") || "").find((h) => /^\/[\w-]+\/[\w-]+$/.test(h)));
  expect(study, "a study link on the home page").toBeTruthy();
  const program = "/" + study!.split("/")[1];

  await openPage(page, program);
  const studies = await childLinks(page, program);
  expect(studies.length, `study links on ${program}`).toBeGreaterThan(0);

  await openPage(page, studies[0]);
  await page.getByRole("button", { name: "Find in FreePlay" }).click();
  await expect(page.getByRole("dialog").getByRole("listitem")).toHaveCount(2);
  await page.getByRole("button", { name: "Close" }).click();
  const lessons = await childLinks(page, studies[0]);
  expect(lessons.length, `lesson links on ${studies[0]}`).toBeGreaterThan(0);

  await openPage(page, lessons[0]);
  await page.getByRole("button", { name: "Find in FreePlay" }).click();
  await expect(page.getByRole("dialog").getByRole("listitem").nth(2)).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Share to B1 Group" }).click();
  await expect(page.getByRole("dialog")).toContainText(lessons[0]);
  await page.getByRole("button", { name: "Close" }).click();
  const sections = page.getByRole("navigation", { name: "Lesson sections" }).getByRole("link");
  if (await sections.count() > 1) {
    await sections.nth(1).click();
    await expect(sections.nth(1)).toHaveAttribute("aria-current", "location");
  }
});

test("search renders results and the autocomplete API returns matches", async ({ page, request }) => {
  await openPage(page, "/search?q=jesus");
  await expect(page.locator("main a h2").first()).toBeVisible();
  await page.getByLabel("Resource type").selectOption("lesson");
  const input = page.getByRole("combobox", { name: "Search curriculum" });
  await input.fill("love");
  await expect(page.getByRole("option").filter({ hasText: "lesson ·" }).first()).toBeVisible();
  await input.press("Escape");
  await page.getByRole("search").getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/q=love.*type=lesson/);
  const res = await request.get("/api/search?q=jesus&limit=8");
  expect(res.status()).toBeLessThan(400);
  expect(((await res.json()).results || []).length, "search results for 'jesus'").toBeGreaterThan(0);
});

test("login page renders and reaches the API", async ({ page }) => {
  const providers = page.waitForResponse((r) => /\/membership\/users\/sso\/providers/.test(r.url()), { timeout: 30000 });
  await page.goto("/login");
  await expect(page.locator('input[type="email"]')).toBeVisible();
  expect((await providers).status()).toBeLessThan(400);
});

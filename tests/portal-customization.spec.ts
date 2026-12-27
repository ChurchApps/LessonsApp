import { portalTest as test, expect } from "./helpers/test-fixtures";
import { gotoAuthenticated } from "./helpers/navigation";
import { SEED } from "./helpers/fixtures";

test.describe("Lesson customization (portal)", () => {
  test("renders the venue page with the seeded structure", async ({ page }) => {
    // Route through /login to avoid client-side auth bounce to /portal.
    await gotoAuthenticated(
      page,
      `/portal/venue/VEN00000001?classroomId=${SEED.CLASSROOMS.PRESCHOOL.id}`
    );

    await expect(page.getByText("Welcome").first()).toBeVisible({ timeout: 30000 });
    await expect(page.getByText("Bible Story").first()).toBeVisible();
  });

  // Production: a lesson that is no longer public comes back empty, and the page then asked for /studies/public/undefined.
  test("does not look up a study when the lesson is not available", async ({ page }) => {
    const studyRequests: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/studies/public/")) studyRequests.push(new URL(r.url()).pathname); });
    await page.route("**/lessons/public/*", (route) => route.fulfill({ json: {} }));
    const lesson = page.waitForResponse((r) => r.url().includes("/lessons/public/"), { timeout: 60000 });
    await gotoAuthenticated(page, `/portal/venue/VEN00000001?classroomId=${SEED.CLASSROOMS.PRESCHOOL.id}`);
    await lesson;
    await expect(page.getByText("Bible Story").first()).toBeVisible({ timeout: 30000 });
    expect(studyRequests).toEqual([]);
  });
});

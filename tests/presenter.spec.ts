import type { Page } from "@playwright/test";
import { browseTest as test, expect } from "./helpers/test-fixtures";

const LESSON = "/old-testament-heroes/genesis-stories/creation";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const file = (name: string, extra = {}) => ({ name, url: `https://media.test/${name}`, seconds: 10, loopVideo: false, ...extra });

const playlist = {
  messages: [
    { name: "Welcome", files: [file("one.png"), file("countdown.mp4", { loopVideo: true })] },
    { name: "Bible Story", files: [file("three.png")] }
  ]
};

const present = async (page: Page, reply: { status?: number; json?: unknown }) => {
  await page.route("https://media.test/**", route => route.fulfill({ contentType: "image/png", body: PNG }));
  await page.route("**/venues/playlist/**", route => route.fulfill({ status: reply.status ?? 200, json: reply.json ?? {}, headers: { "Access-Control-Allow-Origin": "*" } }));
  await page.goto(LESSON);
  await page.getByText("Play in browser").first().click();
};

test.describe("Browser presenter", () => {
  test("steps with a clicker or space, loops looping uploads and names the section", async ({ page }) => {
    await present(page, { json: playlist });
    const position = page.getByTestId("presenter-position");
    await expect(position).toHaveText("1 of 3 · Welcome");
    await page.keyboard.press("PageDown");
    await expect(position).toHaveText("2 of 3 · Welcome");
    await expect(page.locator("#presenter video")).toHaveJSProperty("loop", true);
    await page.keyboard.press("Space");
    await expect(position).toHaveText("3 of 3 · Bible Story");
    await page.keyboard.press("PageDown");
    await expect(position).toHaveText("3 of 3 · Bible Story");
    await page.keyboard.press("PageUp");
    await expect(position).toHaveText("2 of 3 · Welcome");
    // Space still advances after an arrow was clicked.
    await page.getByRole("button", { name: "Previous slide" }).click();
    await page.keyboard.press("Space");
    await expect(position).toHaveText("2 of 3 · Welcome");
  });

  test("says so when a lesson cannot be loaded or has nothing to play", async ({ page }) => {
    await present(page, { status: 500 });
    await expect(page.locator("#presenter").getByRole("alert")).toContainText("could not be loaded");
    await present(page, { json: { messages: [] } });
    await expect(page.locator("#presenter")).toContainText("nothing to play");
    await page.getByRole("button", { name: "Close presenter" }).click();
    await expect(page.locator("#presenter")).toHaveCount(0);
  });
});

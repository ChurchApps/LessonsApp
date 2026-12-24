import { browseTest as test, expect } from "./helpers/test-fixtures";
import { SEED } from "./helpers/fixtures";

const SITE = "https://lessons.church";
const programPath = `/${SEED.PROGRAMS.OT.slug}`;
const studyPath = `${programPath}/${SEED.STUDIES.GENESIS.slug}`;
const lessonPath = `${studyPath}/${SEED.LESSONS.CREATION.slug}`;

const linkHref = (html: string, rel: string) => [...html.matchAll(new RegExp(`<link[^>]*rel="${rel}"[^>]*>`, "g"))].map((m) => /href="([^"]*)"/.exec(m[0])?.[1]);
// Each script is either one node or an @graph of nodes; flatten to the nodes.
const jsonLd = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].flatMap((m) => { const data = JSON.parse(m[1]); return data["@graph"] ?? [data]; });
const metaContent = (html: string, property: string) => [...html.matchAll(new RegExp(`<meta[^>]*property="${property}"[^>]*>`, "g"))].map((m) => /content="([^"]*)"/.exec(m[0])?.[1]);

test.describe("SEO", () => {
  for (const path of [programPath, studyPath, lessonPath]) {
    test(`${path} has its own canonical and og:url`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(linkHref(html, "canonical")).toEqual([SITE + path]);
      expect(metaContent(html, "og:url")).toEqual([SITE + path]);
    });
  }

  test("home page canonical stays on the root", async ({ request }) => {
    const html = await (await request.get("/")).text();
    expect(linkHref(html, "canonical")).toEqual([SITE]);
    const catalog = jsonLd(html).find(node => node["@type"] === "CollectionPage");
    expect(catalog.mainEntity.itemListElement).toContainEqual(expect.objectContaining({ url: SITE + programPath }));
    expect(html).toContain(`href="${programPath}"`);
    expect(metaContent(html, "og:image")).toEqual([SITE + "/images/og-image.png"]);
  });

  for (const [label, parent] of [["program", ""], ["study", programPath], ["lesson", studyPath]]) {
    test(`unknown ${label} is a real 404`, async ({ request }) => {
      // Unique per run: the pages cache their API answer, so a reused slug could replay an older result.
      const response = await request.get(`${parent}/missing-${Date.now()}`, { timeout: 30000 });
      expect(response.status()).toBe(404);
    });
  }

  test("content sitemap lists programs, studies and lessons", async ({ request }) => {
    const response = await request.get("/sitemap-content.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("xml");
    const xml = await response.text();
    const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toContain(SITE + programPath);
    expect(locs).toContain(SITE + studyPath);
    expect(locs).toContain(SITE + lessonPath);
    expect(locs.every((l) => l.startsWith(SITE + "/"))).toBe(true);
  });

  test("a lesson describes itself as a learning resource in its study and program", async ({ request }) => {
    const html = await (await request.get(lessonPath)).text();
    const lesson = jsonLd(html).find((d) => d["@type"] === "LearningResource");
    expect(lesson).toBeTruthy();
    expect(html).toContain(`<title>${lesson.name} | Free ${SEED.PROGRAMS.OT.name} Lesson</title>`);
    expect(lesson.url).toBe(SITE + lessonPath);
    expect(lesson.isPartOf).toMatchObject({ "@type": "Course", url: SITE + studyPath, isPartOf: { "@type": "Course", url: SITE + programPath } });
  });

  test("a comparison page has its own canonical and social preview", async ({ request }) => {
    const path = "/compare/answers-in-genesis";
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(linkHref(html, "canonical")).toEqual([SITE + path]);
    expect(metaContent(html, "og:url")).toEqual([SITE + path]);
    expect(metaContent(html, "og:image")[0]).toMatch(/^https:\/\//);
  });

  test("an unknown comparison is a real 404", async ({ request }) => {
    const response = await request.get(`/compare/missing-${Date.now()}`);
    expect(response.status()).toBe(404);
  });

  // Embeds are iframed on church sites and should not show up in search.
  for (const path of ["/embed/action/ACT00000001", "/embed/section/SEC00000001", "/embed/addon/ADD00000001", "/embed/external/provider/action/ACT00000001"]) {
    test(`${path} is noindex`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      expect(html).toMatch(/<meta name="robots" content="noindex/);
    });
  }

  // Both render only in the browser behind a generic title; their lessons are indexed on their own pages.
  for (const path of ["/classroom/CLS00000001", "/external/provider/program"]) {
    test(`${path} is noindex`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
    });
  }

  // Both are in the sitemap but render in the browser, so these tags and the h1 come from their layouts.
  for (const [path, title] of [["/tools/olf", "Open Lesson Format Builder"], ["/tools/oll", "Open Lesson List Builder"]]) {
    test(`${path} describes itself`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      expect(html).toContain(`<title>${title} - Lessons.church</title>`);
      expect(/<meta name="description" content="([^"]{50,})"/.test(html)).toBe(true);
      expect(linkHref(html, "canonical")).toEqual([SITE + path]);
      expect(metaContent(html, "og:url")).toEqual([SITE + path]);
      expect([...html.matchAll(/<h1[\s>]/g)].length).toBe(1);
      expect(html).toMatch(new RegExp(`<h1[^>]*>${title}</h1>`));
    });
  }

  // Crawlers and visitors follow these pages' sign-up buttons; every internal link must land on a real page.
  for (const path of ["/faq", "/compare/answers-in-genesis"]) {
    test(`${path} links only to pages that exist`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      const hrefs = [...new Set([...html.matchAll(/href="(\/[^"#]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))]
        .filter((href) => !href.startsWith("/_next/") && !/\.(png|jpe?g|webp|svg|ico|css|woff2?|json|xml)$/.test(href));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) {
        const response = await request.get(href, { maxRedirects: 0 });
        expect(response.status(), href).toBeLessThan(400);
      }
    });
  }

  test("search results are noindex", async ({ request }) => {
    const html = await (await request.get("/search?q=noah")).text();
    expect(html).toMatch(/<meta name="robots" content="noindex/);
  });

  test("signed-in areas refuse framing while embeds allow it", async ({ request }) => {
    const admin = await request.get("/login");
    expect(admin.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(admin.headers()["x-content-type-options"]).toBe("nosniff");
    const embed = await request.get("/embed/action/ACT00000001");
    expect(embed.headers()["content-security-policy"] || "").not.toContain("frame-ancestors");
  });
});

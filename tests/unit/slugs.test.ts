import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findSlugConflict } from "../../src/helpers/slugConflict.ts";
import { canonicalRedirect, slugPath } from "../../src/helpers/slugPath.ts";

describe("canonicalRedirect", () => {
  // A dash or quote mark in a slug arrives as %E2%80%93, which used to redirect to itself forever.
  it("does not redirect a slug with special characters to itself", () => {
    const slug = "an-ode-–-part-2-“hope”";
    const redirected = slugPath("kids", "study", slug);
    assert.equal(canonicalRedirect(redirected.split("/").slice(1), ["kids", "study", slug]), null);
    assert.equal(canonicalRedirect(["kids", "study", slug], ["kids", "study", slug]), null);
  });

  it("sends a case variant to the canonical path once", () => {
    assert.equal(canonicalRedirect(["Kids", "study"], ["kids", "study"]), "/kids/study");
    assert.equal(canonicalRedirect(["kids", "study"], ["kids", "study"]), null);
  });

  it("copes with a malformed escape", () => {
    assert.equal(canonicalRedirect(["100%"], ["100%"]), null);
  });
});

describe("findSlugConflict", () => {
  const siblings = [{ id: "a", slug: "week-1", name: "Week 1" }, { id: "b", slug: "week-2" }, {}];

  it("finds another record with the same slug", () => {
    assert.equal(findSlugConflict({ slug: "Week-1" }, siblings)?.id, "a");
    assert.equal(findSlugConflict({ id: "b", slug: "week-1" }, siblings)?.id, "a");
  });

  it("ignores the record itself, new slugs and blank slugs", () => {
    assert.equal(findSlugConflict({ id: "a", slug: "week-1" }, siblings), undefined);
    assert.equal(findSlugConflict({ slug: "week-3" }, siblings), undefined);
    assert.equal(findSlugConflict({ slug: "" }, siblings), undefined);
  });
});

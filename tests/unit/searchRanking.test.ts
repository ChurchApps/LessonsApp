import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { rankDocuments, type SearchDocument } from "../../src/helpers/searchRanking.ts";

const doc = (id: string, name: string, extra: Partial<SearchDocument> = {}): SearchDocument => ({ id, type: "lesson", name, description: "", slug: id, image: "", age: "", programName: "Kids", programSlug: "kids", studyName: "", studySlug: "study", lessonSlug: id, categories: "", ...extra });

const docs = [
  doc("ruth", "The Story of Ruth", { studyName: "The Book of Ruth", programName: "Tales of the Bible", description: "The kindness of the Lord to Ruth." }),
  doc("spirit", "Filled with the Spirit", { description: "Who the Spirit is." }),
  doc("fruit", "Growing Good Fruit", { description: "The fruit of the Spirit is love, joy and peace." }),
  doc("fruit-study", "Fruit of the Spirit", { type: "study" }),
  doc("son", "The Son of God", { description: "The life of the Son." }),
  doc("prodigal", "Welcome Home", { description: "The prodigal son returns to his father.", verse: "Luke 15:11-32" }),
  doc("timothy", "Stay Strong", { description: "A letter about faith.", verse: "1 Timothy 3:16" }),
  doc("first-john", "Real Love", { verse: "1 John 3:16" }),
  doc("john-study", "John the Baptist", { description: "John prepares the way. Session 3 of 16." }),
  doc("john-range", "Born Again", { verse: "John 3:1-21 (NIrV)" }),
  doc("john-other", "Following", { verse: "John 3:30" }),
  doc("john-chapter", "Night Visitor", { description: "Read John 3 together." }),
  doc("advent", "Advent: The Arrival", { type: "study" }),
  doc("advent-lesson", "Worth the Wait", { studyName: "Advent: The Arrival" }),
  doc("adventure", "Adventures of the Ark", { studyName: "Adventure Series", categories: "Adventure" })
];
const search = (query: string) => rankDocuments(docs, query).map(d => d.id);

describe("rankDocuments", () => {
  it("fruit of the spirit: every real word must match, and the exact title leads", () => {
    assert.deepEqual(search("fruit of the spirit"), ["fruit-study", "fruit"]);
  });

  it("the prodigal son: ignores 'the' and lessons that only say 'son'", () => {
    assert.deepEqual(search("the prodigal son"), ["prodigal"]);
  });

  it("john 3:16: finds the verse, inside a range too, and not 1 John or 1 Timothy", () => {
    assert.deepEqual(search("john 3:16"), ["john-range", "john-chapter"]);
    assert.deepEqual(search("1 john 3:16"), ["first-john"]);
    assert.deepEqual(search("Luke 15"), ["prodigal"]);
  });

  it("advent: whole words outrank words that only start the same way", () => {
    assert.deepEqual(search("advent"), ["advent", "advent-lesson", "adventure"]);
  });

  it("still suggests from a partly typed word", () => {
    assert.ok(search("prodi").includes("prodigal"));
  });

  it("matches singular and plural", () => {
    assert.ok(search("fruits").includes("fruit"));
  });

  it("falls back to the closest matches when nothing has every word", () => {
    assert.deepEqual(search("prodigal zebra"), ["prodigal"]);
    assert.deepEqual(search("zebra"), []);
  });

  it("reads only the first 200 characters of a query", () => {
    assert.deepEqual(search("zzz ".repeat(10) + "prodigal"), ["prodigal"]);
    assert.deepEqual(search("zzz ".repeat(50) + "prodigal"), []);
  });
});

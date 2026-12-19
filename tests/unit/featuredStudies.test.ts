import assert from "node:assert/strict";
import { it } from "node:test";
import { featuredStudies } from "../../src/helpers/featuredStudies.ts";

const programs = ["kids", "teens", "adults"].map(age => ({ age, id: age, slug: age }));
const studies = ["kids", "kids", "teens", "adults"].map((programId, i) => ({ programId, id: String(i), slug: String(i), image: "cover.jpg" }));

it("fills available age groups and respects ordered editorial picks", () => {
  const ids = (pins?: string) => featuredStudies(programs, studies, pins).map(({ study }) => study.id);
  assert.deepEqual(ids(), ["0", "2", "3"]);
  assert.deepEqual(ids("3, missing, 1,1"), ["3", "1", "2"]);
  assert.deepEqual(ids("1,0"), ["1", "0", "2", "3"]);
});

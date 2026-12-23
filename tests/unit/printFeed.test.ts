import assert from "node:assert/strict";
import { it } from "node:test";
import { groupActions, supplyList } from "../../src/helpers/printFeed.ts";

it("combines section materials into one supply list", () => {
  const sections = [{ name: "Welcome", materials: "Name tags" }, { name: "Story" }, { name: "Craft", materials: "Paper, glue" }, { name: "Goodbye", materials: " Name tags " }];
  assert.deepEqual(supplyList({ lessonId: "l1", sections }), [
    { sections: "Welcome, Goodbye", materials: "Name tags" },
    { sections: "Craft", materials: "Paper, glue" }
  ]);
  assert.deepEqual(supplyList({ lessonId: "l1" }), []);
});

it("starts a new block when the action type or the role changes", () => {
  const actions = [
    { actionType: "say", role: "Leader", content: "1" },
    { actionType: "say", content: "2" },
    { actionType: "say", role: "Helper", content: "3" },
    { actionType: "do", content: "4" }
  ];
  assert.deepEqual(groupActions(actions).map(g => [g.role, g.actions.map(a => a.content)]), [["Leader", ["1", "2"]], ["Helper", ["3"]], [undefined, ["4"]]]);
  assert.deepEqual(groupActions(), []);
});

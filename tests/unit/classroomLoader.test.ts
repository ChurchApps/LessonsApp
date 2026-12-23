import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { loadClassroom } from "../../src/helpers/classroomLoader.ts";

const respond = (status: number, body = "{}") => mock.method(globalThis, "fetch", async () => new Response(body, { status }));

describe("loadClassroom", () => {
  it("returns the classroom", async () => {
    respond(200, JSON.stringify({ id: "c1" }));
    assert.deepEqual(await loadClassroom("http://api", "c1"), { id: "c1" });
  });

  it("returns null for a classroom that does not exist", async () => {
    respond(404);
    assert.equal(await loadClassroom("http://api", "nope"), null);
  });

  it("throws on any other failure so an outage is not reported as a bad link", async () => {
    respond(503);
    await assert.rejects(loadClassroom("http://api", "c1"));
  });
});

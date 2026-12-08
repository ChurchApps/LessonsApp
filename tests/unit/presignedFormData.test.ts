import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPresignedFormData } from "../../src/helpers/presignedFormData.ts";

const PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
const file = new File(["deck"], "deck.pptx", { type: PPTX });
const names = (fd: FormData) => [...fd.keys()];

describe("buildPresignedFormData", () => {
  it("keeps the old fields for a server that returns no acl or Content-Type (apihelper 0.7)", () => {
    const fd = buildPresignedFormData({ key: "files/lesson/l1/r1/deck.pptx", Policy: "p", "X-Amz-Signature": "s" }, file);
    assert.deepEqual(names(fd), ["acl", "Content-Type", "key", "Policy", "X-Amz-Signature", "file"]);
    assert.equal(fd.get("acl"), "public-read");
    assert.equal(fd.get("Content-Type"), PPTX);
  });

  it("sends each field once, with the server's values, when the server returns acl and Content-Type (apihelper 1.x)", () => {
    const fd = buildPresignedFormData({ key: "files/lesson/l1/r1/deck.pptx", "Content-Type": "application/octet-stream", acl: "public-read", Policy: "p" }, file);
    assert.deepEqual(fd.getAll("Content-Type"), ["application/octet-stream"]);
    assert.deepEqual(fd.getAll("acl"), ["public-read"]);
    assert.equal(names(fd).filter((n) => n === "key").length, 1);
    assert.equal(names(fd).at(-1), "file");
  });

  it("does not add an acl the server left out (a private upload's policy has no acl condition)", () => {
    const fd = buildPresignedFormData({ key: "k", "Content-Type": "application/octet-stream" }, file);
    assert.deepEqual(fd.getAll("Content-Type"), ["application/octet-stream"]);
    assert.equal(fd.get("acl"), null);
  });

  it("handles missing fields", () => {
    const fd = buildPresignedFormData(undefined, file);
    assert.deepEqual(names(fd), ["acl", "Content-Type", "file"]);
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import { formatBytes } from "../../src/helpers/formatBytes.ts";

test("shows a file size in the largest sensible unit", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(340 * 1024), "340 KB");
  assert.equal(formatBytes(48.25 * 1024 * 1024), "48.3 MB");
  assert.equal(formatBytes(2.5 * 1024 ** 3), "2.5 GB");
});

test("shows nothing for a size that is unknown", () => {
  assert.equal(formatBytes(undefined), "");
  assert.equal(formatBytes(0), "");
});

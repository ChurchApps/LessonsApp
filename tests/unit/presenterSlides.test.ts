import assert from "node:assert/strict";
import { it } from "node:test";
import { keyStep, moveSlide, presenterSlides } from "../../src/helpers/presenterSlides.ts";

const file = (name: string) => ({ name, url: name + ".png", seconds: 10, loopVideo: false });

it("lists every file in order with the section it came from", () => {
  const slides = presenterSlides({ messages: [{ name: "Welcome", files: [file("a"), file("b")] }, { name: "Empty", files: [] }, { name: "Story", files: [file("c")] }] } as never);
  assert.deepEqual(slides.map(s => [s.name, s.section]), [["a", "Welcome"], ["b", "Welcome"], ["c", "Story"]]);
  assert.deepEqual(presenterSlides({} as never), []);
  assert.deepEqual(presenterSlides(null), []);
});

it("steps with arrows, clicker keys and space, and ignores other keys", () => {
  assert.deepEqual(["ArrowRight", "PageDown", " "].map(keyStep), [1, 1, 1]);
  assert.deepEqual(["ArrowLeft", "PageUp"].map(keyStep), [-1, -1]);
  assert.equal(keyStep("Enter"), 0);
});

it("stops at both ends", () => {
  assert.equal(moveSlide(0, -1, 3), 0);
  assert.equal(moveSlide(1, 1, 3), 2);
  assert.equal(moveSlide(2, 1, 3), 2);
  assert.equal(moveSlide(0, 1, 0), 0);
});

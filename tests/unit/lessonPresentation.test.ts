import assert from "node:assert/strict";
import { it } from "node:test";
import { countLabel, lessonPresentation, previewFiles } from "../../src/helpers/lessonPresentation.ts";

const media = (url: string) => ({ actionType: "play", files: [{ url }] });
const say = { actionType: "say", content: "Welcome!" };
const video = media("intro.mp4");

it("only emphasizes a single opening image or video in place", () => {
  for (const first of [video, media("slide.jpg?x=2")]) {
    const sections = [{ actions: [first, say] }];
    const original = structuredClone(sections);
    assert.equal(lessonPresentation(sections).emphasized, first);
    assert.deepEqual(sections, original);
  }
  for (const actions of [[say, video], [video, media("a.png")], [media("file.pdf")],
    [{ actionType: "play" }], [{ actionType: "play", files: [{ url: "a.mp4", loop: true }] }],
    [video, { actionType: "do" }], [{ actionType: "play", files: [{ url: "slide.png", fileType: "video/mp4" }] }]]) {
    assert.equal(lessonPresentation([{ actions }]).emphasized, undefined);
  }
});

it("retains source indexes for duplicate headings and ignores empty navigation stops", () => {
  const sections = [{ name: "Intro", actions: [video] }, { name: "Intro" }, { name: "Intro", materials: "Paper" }];
  const { navigation, emphasized } = lessonPresentation(sections);
  assert.deepEqual(navigation.map(item => item.index), [0, 2]);
  assert.equal(emphasized, undefined);
});

it("counts and lists every slide of a set, skipping files with no preview", () => {
  const files = [{ url: "1.png" }, { url: "2.jpg" }, { url: "notes.pdf" }, { url: "3.png" }];
  const slides = previewFiles({ actionType: "play", files });
  assert.deepEqual(slides.map(f => f.url), ["1.png", "2.jpg", "3.png"]);
  assert.equal(countLabel(slides), "3 slides");
  assert.equal(countLabel([{ url: "1.png" }, { url: "2.mp4" }]), "2 items");
  assert.equal(countLabel([{ url: "1.png" }]), "");
});

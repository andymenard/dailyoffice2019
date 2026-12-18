// @vitest-environment jsdom
import { expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { written } from "./repertoire";
import BigStaff from "./BigStaff.vue";
it("names every note in the large accompaniment staff", () => {
  // Wesley's chant for Psalm 1, in F: melody C C C D | B♭ A F E D C.
  const view = mount(BigStaff, { props: { score: written("cp02220") } });
  const names = view.findAll("text").map((t) => t.text());
  expect(names).toContain("B♭");
  // Four voices, two staves: the bass clef is drawn and every chord has
  // its alto, tenor and bass named.
  expect(view.findAll("circle").length).toBe(3);
  expect(names.length).toBeGreaterThanOrEqual(10 * 3);
  // The tenor's B natural in the cadence is named as plain B.
  expect(names).toContain("B");
});
it("draws a reciting note as a long box", () => {
  const view = mount(BigStaff, { props: { score: written("cp02220") } });
  expect(view.findAll("rect").length).toBeGreaterThanOrEqual(2);
});

// @vitest-environment jsdom
import { expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { prepare } from "./music";
import { pitches } from "./repertoire";
import { kyrieNotes, readResponses } from "./responses";
import { musicPrefs } from "./settings";
import MusicOptions from "./MusicOptions.vue";
import { phrase } from "./localSinger";

const dialogue = (v, r) => [
  { line_type: "leader_dialogue", content: v },
  { line_type: "congregation_dialogue", content: r },
];
const prayers = [
  ...dialogue(
    "O Lord, open our lips;",
    "And our mouth shall proclaim your praise.",
  ),
  ...dialogue(
    "O God, make speed to save us;",
    "O Lord, make haste to help us.",
  ),
  ...dialogue(
    "Glory be to the Father, and to the Son, and to the Holy Spirit;",
    "As it was in the beginning, is now, and ever shall be, world without end. Amen.",
  ),
  ...dialogue("Praise the Lord.", "The Lord’s Name be praised."),
  ...dialogue("The Lord be with you.", "And with your spirit."),
  { line_type: "leader_dialogue", content: "Let us pray." },
  { line_type: "heading", content: "The Suffrages" },
  ...dialogue(
    "O Lord, show your mercy upon us;",
    "And grant us your salvation.",
  ),
  { line_type: "congregation", content: "Amen." },
];
const render = (responses, role = "leader", lines = prayers) =>
  prepare([{ name: "Prayers", lines }], role, { responses })[0].lines;
it("keeps Hopkins’s first exchange on C and moves the other exchanges as a unit", () => {
  const rows = render({
    preces: "ferial",
    sal: "merbecke",
    suffrages: "ferial",
    amen: "merbecke",
  });
  expect(rows.filter((r) => r.score).map((r) => pitches(r.formula))).toEqual([
    [-72],
    [-72, 74, 74, 72],
    [64, -67, 69, -67],
    [-67, 69, 67, -67],
    [-67],
    [-67, 66, 67, -67, 0, 66, 67],
    [-67, 69],
    [-67, 64, -62],
    [69, -72],
    [69, -72],
    [-72],
    [-67, 64, 66],
    [-67, 67, 64],
    [69, 71],
  ]);
  for (const row of rows.filter((r) => r.score)) {
    const part = row.localLines[0];
    expect(part.notes).toEqual(pitches(row.formula).filter(Boolean));
    expect(phrase(part.text, part.notes, 0, part).length).toBeGreaterThan(0);
    expect(row.formula.halves.flat().filter((g) => g.cue)).toHaveLength(
      row.marks.filter((m) => m.accent).length,
    );
  }
  const book = render({ preces: "centred", suffrages: "centred" }, "book");
  expect(book.map((r) => r.content)).toEqual(prayers.map((r) => r.content));
  expect(
    book
      .filter((r) => r.line_type === "leader_dialogue")
      .every((r) => !r.score),
  ).toBe(true);
  expect(book[1].localLines[0].notes).toEqual([-72, 74, 74, 72]);
  expect(book[3].localLines[0].notes).toEqual([-72, 74, 72, -72]);
  expect(book[13].localLines[0].notes).toEqual([-72, 72, 69]);
  expect(book[13].content.slice(book[13].marks[0].start)).toBe("vation.");
});
it("changes Easter responses without losing words or retaining stale points", () => {
  const pair = dialogue(
    "Let us bless the Lord. Alleluia, alleluia.",
    "Thanks be to God. Alleluia, alleluia.",
  );
  for (const r of render({ dismiss: "plain" }, "leader", pair)) {
    expect(r.localLines[0].text).toBe(r.content);
    expect(r.marks).toHaveLength(1);
    expect(pitches(r.formula)).toEqual([-72]);
  }
  expect(render({}, "leader", pair)[0].localLines).toHaveLength(2);
});
it("keeps three seven-syllable Kyrie phrases", () => {
  const k = kyrieNotes("merbecke");
  expect(k.slice(0, 7)).toEqual([72, 72, 72, 72, 72, 69, 71]);
  expect(k.slice(8, 15)).toEqual(Array(7).fill(72));
  expect(k.slice(16)).toEqual(k.slice(0, 7));
});
it("retains response selections across canticle changes and rejects unsupported saved values", async () => {
  const view = mount(MusicOptions);
  try {
    await view
      .get('select[aria-label="Opening Preces setting"]')
      .setValue("ferial");
    await view.get('select[aria-label="Kyrie setting"]').setValue("merbecke");
    const book = view.findAll("select")[1];
    await book.setValue(book.findAll("option").at(-1).element.value);
    const saved = JSON.parse(localStorage.getItem("office-music-v1"));
    expect(
      readResponses({ ...saved.responses, amen: "unknown", other: "plain" }),
    ).toEqual({ preces: "ferial", kyrie: "merbecke" });
    await view
      .findAll("button")
      .find((b) => b.text() === "Reset responses")
      .trigger("click");
    expect(musicPrefs.responses).toEqual({});
  } finally {
    view.unmount();
    musicPrefs.responses = {};
    musicPrefs.book = "mixed";
  }
});

import { readFileSync } from "node:fs";
it.runIf(process.env.OFFICE_DIR)(
  "switches the actual exchanges of all four daily offices for both roles",
  () => {
    for (const office of [
      "morning_prayer",
      "evening_prayer",
      "midday_prayer",
      "compline",
    ]) {
      const { modules } = JSON.parse(
        readFileSync(process.env.OFFICE_DIR + "/" + office, "utf8"),
      );
      for (const role of ["leader", "book"]) {
        const lines = prepare(modules, role, {
          responses: {
            preces: "ferial",
            sal: "merbecke",
            suffrages: "centred",
            dismiss: "plain",
            hear: "plain",
            amen: "ferial",
          },
        }).flatMap((m) => m.lines);
        expect(
          lines.find((r) => r.score === "pre2-book")?.localLines[0].notes,
        ).toEqual([-67, 69, 67, -67]);
        expect(lines.some((r) => r.score === "pre2-leader")).toBe(
          role === "leader",
        );
        expect(
          lines.find((r) => r.score === "dismiss-book")?.localLines[0].notes,
        ).toEqual([-72]);
        if (["morning_prayer", "evening_prayer"].includes(office)) {
          expect(
            lines.find(
              (r) =>
                r.score === "merbecke" &&
                r.line_type === "congregation_dialogue",
            )?.localLines[0].notes,
          ).toEqual([-72, 72, 69]);
        } else
          expect(
            lines.find((r) => r.score === "hear-book")?.localLines[0].notes,
          ).toEqual([-72]);
      }
    }
  },
);

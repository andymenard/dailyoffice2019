import { expect, it } from "vitest";
import { prepare } from "./music";
import { printedPointing, psalterLetters } from "./psalterPointing";

function sourceFor(text, marked) {
  const letters = psalterLetters(text);
  const styles = [..."r".repeat(letters.length)];
  for (const [word, style] of marked) {
    const at = letters.indexOf(word);
    styles.splice(at, word.length, ...style.repeat(word.length));
  }
  return { text: letters, styles: styles.join("") };
}

it("uses printed psalm cues and an optional note together", () => {
  const a = "But his delight is in the law of the LORD, *";
  const b = "and on his law will he meditate day and night.";
  const text = sourceFor(b, [
    ["di", "b"],
    ["day", "i"],
  ]);
  const rows = prepare(
    [
      {
        name: "Psalms",
        lines: [
          { line_type: "heading", content: "Psalm 1" },
          { line_type: "leader", preface: 2, content: a },
          { line_type: "leader", content: b },
        ],
      },
    ],
    "leader",
    { gregorian: true, commonRecitation: false, psalter: [text] },
  )[0].lines;
  expect(
    rows[2].marks.map((m) => [b.slice(m.start, m.end), m.slur, m.optional]),
  ).toEqual([
    ["di", false, false],
    ["day", true, false],
    ["and", false, true],
  ]);
  const line = rows[1].localLines[1];
  expect(
    line.anchors
      .slice(-5)
      .map((anchor) => [b.slice(anchor.at).split(" ")[0], anchor.group]),
  ).toEqual([
    ["ditate", [67]],
    ["tate", [65]],
    ["day", [67, 69]],
    ["and", [67]],
    ["night.", [67]],
  ]);
});

it("rejects ambiguous or changed text in the imported psalter", () => {
  const a = sourceFor("The Lord is my shepherd.", [["lord", "b"]]);
  const b = sourceFor("The Lord is my shepherd.", [["shepherd", "b"]]);
  expect(printedPointing([a, b], "The Lord is my shepherd.")).toBeNull();
  expect(printedPointing([a], "The Lord is our shepherd.")).toBeNull();
});

it("allows two intervening syllables on one printed passing note", () => {
  const a =
    "Blessed is the man who has not walked in the counsel of all the ungodly, *";
  const b =
    "nor stood in the way of sinners, and has not sat in the seat of the scornful;";
  const source = sourceFor(a, [["god", "b"]]);
  const of = source.text.indexOf("ofalltheungodly");
  source.styles =
    source.styles.slice(0, of) + "bb" + source.styles.slice(of + 2);
  const rows = prepare(
    [
      {
        name: "Psalms",
        lines: [
          { line_type: "heading", content: "Psalm 1" },
          { line_type: "leader", preface: 1, content: a },
          { line_type: "leader", content: b },
        ],
      },
    ],
    "leader",
    { gregorian: true, commonRecitation: false, psalter: [source] },
  )[0].lines;
  expect(rows[1].marks.map((m) => a.slice(m.start, m.end))).toEqual([
    "of",
    "all",
    "the",
    "god",
  ]);
  const line = rows[1].localLines[0];
  expect(line.notes.slice(-6)).toEqual([[70], [69], [69], [69], [67], [69]]);
  expect(line.notes.at(-5)).toBe(line.notes.at(-4));
});

import { readFileSync } from "node:fs";
import { staffLayout } from "./staffLayout";
import { mapLocalLinesToLayout } from "./noteMap";
import { underlay } from "./localSinger";
it.runIf(process.env.PSALTER_INDEX && process.env.PSALMS)(
  "checks imported printed cues and playback across all 150 psalms",
  () => {
    const source = JSON.parse(readFileSync(process.env.PSALTER_INDEX, "utf8"));
    const psalms = JSON.parse(readFileSync(process.env.PSALMS, "utf8"));
    expect(new Set(source.map((page) => page.psalm)).size).toBe(150);
    let matched = 0,
      total = 0;
    for (const psalm of psalms) {
      const lines = [
        { line_type: "heading", content: `Psalm ${psalm.number}` },
        ...psalm.verses.flatMap((verse) => [
          {
            line_type: "leader",
            preface: verse.number,
            content: verse.first_half.trim() + " *",
          },
          { line_type: "leader", content: verse.second_half.trim() },
        ]),
      ];
      const prepared = prepare([{ name: "Psalms", lines }], "leader", {
        gregorian: true,
        psalter: source,
      })[0].lines;
      matched += prepared.filter((row) => row.pointingSource).length;
      total += prepared.filter((row) => row.sung).length;
      for (const row of prepared.filter((row) => row.formula)) {
        const maps = mapLocalLinesToLayout(
          row.localLines,
          staffLayout(row.formula),
        );
        for (const [i, line] of row.localLines.entries()) {
          expect(maps[i], `Psalm ${psalm.number}: ${line.text}`).toBeTruthy();
          expect(underlay(line).groups.flat().every(Number.isFinite)).toBe(
            true,
          );
        }
      }
    }
    console.log(
      `${matched} of ${total} half-verses matched compatible printed cues`,
    );
    expect(matched).toBeGreaterThan(2000);
  },
  20000,
);

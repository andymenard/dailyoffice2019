import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { prepare } from "./music";
import { planWords } from "./sampled";
import { phrase } from "./localSinger";
import { psalmModes, choices } from "./repertoire";
import { wordsOf } from "./alignment";
import index from "./voiceIndex.json";
const path = process.env.OFFICE_DIR;
function check(lines) {
  for (const l of lines) {
    if (!l.score) continue;
    expect(l.localLines?.length, l.score + " " + l.content).toBeGreaterThan(0);
    for (const part of l.localLines) {
      const events = phrase(part.text, part.notes, 0, part);
      expect(
        events.every((e) => Number.isFinite(e.midi) && Number.isFinite(e.size)),
        part.text,
      ).toBe(true);
      const groups = planWords(part);
      if (groups)
        expect(
          groups.flatMap((g) => g.tones.flat()).every(Number.isFinite),
        ).toBe(true);
      else for (const w of wordsOf(part.text)) if (!index[w]) missing.add(w);
    }
  }
}
const missing = new Set();
it.runIf(path)("covers four offices, both roles and all psalm tones", () => {
  for (const name of [
    "morning_prayer",
    "evening_prayer",
    "midday_prayer",
    "compline",
  ]) {
    const { modules } = JSON.parse(readFileSync(path + "/" + name));
    for (const role of ["leader", "book"])
      for (const mode of [null, ...psalmModes]) {
        const rows = prepare(modules, role, {
          gregorian: !!mode,
          mode,
        }).flatMap((m) => m.lines);
        check(rows);
        if (!mode && role === "leader")
          console.log(
            name,
            rows
              .filter((x) => x.score)
              .map((x) => x.score)
              .join(" "),
          );
      }
  }
  expect([...missing]).toEqual([]);
});
it.runIf(process.env.CANTICLE_FIXTURE)(
  "checks the vocal allocation for every canticle setting",
  () => {
    for (const c of JSON.parse(readFileSync(process.env.CANTICLE_FIXTURE))
      .canticles) {
      const id = c.slug.replaceAll("-", "");
      for (const lines of Object.values(c.texts))
        for (const choice of choices(id))
          check(
            prepare([{ name: c.slug, lines }], "leader", {
              overrides: { [id]: choice },
            })[0].lines,
          );
    }
    expect([...missing]).toEqual([]);
  },
);
it("keeps the two sides of the Preces separate", () => {
  const lines = [
    { line_type: "leader_dialogue", content: "O Lord, open our lips;" },
    {
      line_type: "congregation_dialogue",
      content: "And our mouth shall proclaim your praise.",
    },
  ];
  const get = (role) => prepare([{ name: "Preces", lines }], role)[0].lines;
  expect(get("book")[0].localLines).toBeUndefined();
  const pair = get("leader");
  expect(pair.map((l) => l.localLines[0].text)).toEqual(
    lines.map((l) => l.content),
  );
  expect(pair[1].localLines[0].notes).toEqual([-60, 62, 62, 60]);
});

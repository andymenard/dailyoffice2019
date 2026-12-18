import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { prepare } from "./music";
import { planWords } from "./sampled";
import { phrase } from "./localSinger";
import {
  psalmModes,
  choices,
  anglicanChants,
  anglicanFor,
  cathedralFor,
  catalog,
  written,
} from "./repertoire";
import { cathedralPsalms } from "./cathedralPsalter";
import { buildPlan } from "./player";
const path = process.env.OFFICE_DIR;
function check(lines) {
  for (const l of lines) {
    if (!l.score) continue;
    expect(l.localLines?.length, l.score + " " + l.content).toBeGreaterThan(0);
    for (const part of l.localLines) {
      const events = phrase(part.text, part.notes, 0, part);
      expect(events.length, part.text).toBeGreaterThan(0);
      expect(
        events.every((e) => Number.isFinite(e.midi) && Number.isFinite(e.size)),
        part.text,
      ).toBe(true);
      const groups = planWords(part);
      if (groups)
        expect(
          groups.flatMap((g) => g.tones.flat()).every(Number.isFinite),
        ).toBe(true);
      // The recorded sample bank is optional; both current instruments use
      // the local phoneme voice and its timing for every word.
      const organ = buildPlan([part], 0, 0);
      expect(organ.notes.length, part.text).toBeGreaterThan(0);
      expect(
        organ.notes.every(
          (note) =>
            Number.isFinite(note.midi) &&
            Number.isFinite(note.start) &&
            note.end > note.start,
        ),
        part.text,
      ).toBe(true);
    }
  }
}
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
  const get = (role) =>
    prepare([{ name: "Preces", lines }], role, {
      responses: { preces: "ferial" },
    })[0].lines;
  expect(get("book")[0].localLines).toBeUndefined();
  const pair = get("leader");
  expect(pair.map((l) => l.localLines[0].text)).toEqual(
    lines.map((l) => l.content),
  );
  expect(pair[1].localLines[0].notes).toEqual([-60, 62, 62, 60]);
});
it.runIf(path)("sings every psalm to each Anglican chant in four parts", () => {
  for (const name of ["morning_prayer", "evening_prayer"]) {
    const { modules } = JSON.parse(readFileSync(path + "/" + name));
    const psalms = modules.filter((m) => m.name === "Psalms");
    expect(psalms.length, name).toBeGreaterThan(0);
    for (const role of ["leader", "book"])
      for (const chant of ["auto", ...anglicanChants]) {
        const rows = prepare(psalms, role, {
          anglican: true,
          chant,
          fourPart: true,
        }).flatMap((m) => m.lines);
        check(rows);
        const staves = rows.filter((r) => r.formula);
        expect(staves.length, name + " " + chant).toBeGreaterThan(0);
        for (const r of staves) {
          if (chant !== "auto") expect(r.score).toBe(chant);
          else expect(anglicanChants).toContain(r.score);
          expect(
            r.formula.halves
              .flat()
              .flatMap((g) => g.notes)
              .every((n) => n.harmony?.length === 3),
            r.score,
          ).toBe(true);
        }
        // Every verse of every psalm is sung.
        const verses = rows.filter(
          (r) => ["leader", "congregation"].includes(r.line_type) && r.content,
        );
        expect(
          verses.every((r) => r.sung),
          name + " " + chant,
        ).toBe(true);
      }
  }
});

it.runIf(path)("sings Psalms 1–29 to the Cathedral Psalter's chants", () => {
  // Psalm 18 changes chant at verses 7, 16, 25, 37 and 47; a double chant
  // alternates its parts verse by verse.
  expect(cathedralFor(18, 6)).toBe("cp02243");
  expect(cathedralFor(18, 7)).toBe("cp02244");
  expect(cathedralFor(18, 47)).toBe("cp12918");
  expect(cathedralFor(1, 1)).toBe("cp02220");
  expect(cathedralFor(1, 2)).toBe("cp02220b");
  expect(cathedralFor(22, 23)).toBe("cp02260");
  expect(cathedralFor(22, 24)).toBe("cp02260b");
  expect(cathedralFor(30)).toBe(anglicanFor(30));
  for (let n = 1; n <= 29; n++) {
    const parts = cathedralPsalms[n];
    expect(parts?.length, "psalm " + n).toBeGreaterThan(0);
    for (const { chant } of parts) {
      for (const id of [chant, chant + "b"].filter((id) => catalog[id])) {
        const { halves } = written(id);
        const sung = (half) => half.filter((g) => !g.optional).length;
        expect(sung(halves[0]), id).toBe(4);
        expect(sung(halves[1]), id).toBe(6);
        expect(
          halves
            .flat()
            .flatMap((g) => g.notes)
            .every((n) => n.harmony?.length === 3),
          id,
        ).toBe(true);
      }
    }
  }
});
// Psalm 18 as the office gives it: a heading, then each verse in two halves.
it.runIf(process.env.PSALMS)(
  "changes chant within Psalm 18 and alternates double chants",
  () => {
    const data = JSON.parse(readFileSync(process.env.PSALMS));
    const module = (number) => {
      const { verses } = data.find((p) => p.number === number);
      return {
        name: "Psalms",
        lines: [
          { line_type: "heading", content: "Psalm " + number },
          ...verses.flatMap((v, i) => [
            {
              line_type: i % 2 ? "congregation" : "leader",
              preface: v.number,
              content: v.first_half.trim() + " *",
              id: number + "-" + v.number + "a",
            },
            {
              line_type: i % 2 ? "congregation" : "leader",
              indented: "indent",
              content: v.second_half.trim(),
              id: number + "-" + v.number + "b",
            },
          ]),
        ],
      };
    };
    const sing = (number) =>
      prepare([module(number)], "book", {
        anglican: true,
        chant: "cathedral",
        fourPart: true,
      }).flatMap((m) => m.lines);
    const scores = (rows) => rows.filter((r) => r.formula).map((r) => r.score);
    expect(scores(sing(18))).toEqual([
      "cp02243",
      "cp02244",
      "cp02245",
      "cp02246",
      "cp02248",
      "cp12918",
    ]);
    // Psalm 1 shows the double chant's two parts in turn.
    const one = sing(1);
    check(one);
    expect(scores(one).slice(0, 2)).toEqual(["cp02220", "cp02220b"]);
    expect(
      one
        .filter((r) => r.content && r.line_type !== "heading")
        .every((r) => r.sung),
    ).toBe(true);
  },
);

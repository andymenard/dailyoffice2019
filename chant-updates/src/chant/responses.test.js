// @vitest-environment jsdom
import { expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { prepare } from "./music";
import { pitches } from "./repertoire";
import { kyrieNotes, readResponses } from "./responses";
import { musicPrefs } from "./settings";
import MusicOptions from "./MusicOptions.vue";
import { phrase, underlay } from "./localSinger";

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
    [-60],
    [-60, 62, 62, 60],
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
    [-67, 64],
    [72, 72],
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
  expect(book[13].localLines[0].notes).toEqual([-72, 69]);
  expect(book[13].content.slice(book[13].marks[0].start)).toBe("tion.");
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
          ).toEqual([-72, 69]);
        } else
          expect(
            lines.find((r) => r.score === "hear-book")?.localLines[0].notes,
          ).toEqual([-72]);
      }
    }
  },
);

import ChantParts from "./ChantParts.vue";
import { mapLocalLinesToLayout } from "./noteMap";
import { staffLayout } from "./staffLayout";
it("prints the 1912 Kyrie in G and the alternate dismissal response in C", () => {
  expect(kyrieNotes()).toEqual([
    71, 69, 67, 67, 67, 66, 67, 0, 71, 72, 71, 69, 67, 69, 71, 0, 71, 69, 67,
    67, 67, 66, 67,
  ]);
  expect(
    render(
      { dismiss: "elhb" },
      "leader",
      dialogue("Let us bless the Lord.", "Thanks be to God."),
    )[1].localLines[0].notes,
  ).toEqual([67, 64, 62, 60]);
  expect(render({})[5].formula.key).toBe(1);
  expect(render({ preces: "centred" })[5].formula.key).toBe(0);
});
it("sings Palmer’s printed dismissal syllable by syllable, including at Easter", () => {
  const words = ["Let us bless the Lord.", "Thanks be to God."];
  const melodies = [
    [67, 67, 67, 64, 66],
    [67, 67, 64, 66],
  ];
  for (const season of ["ordinary", "before", "after"]) {
    const text = words.map((line) =>
      season === "before"
        ? "Alleluia, alleluia. " + line
        : season === "after"
          ? line + " Alleluia, alleluia."
          : line,
    );
    const rows = render({ dismiss: "palmer" }, "leader", dialogue(...text));
    rows.forEach((row, i) => {
      expect(row.formula.key).toBe(1);
      const melody = melodies[i];
      const expected =
        season === "before"
          ? [-67, 0, ...melody]
          : season === "after"
            ? [...melody, 0, -66]
            : melody;
      expect(pitches(row.formula)).toEqual(expected);
      const maps = mapLocalLinesToLayout(
        row.localLines,
        staffLayout(row.formula),
      );
      expect(maps.every(Boolean)).toBe(true);
      const index = season === "before" ? 1 : 0;
      const local = row.localLines[index];
      const sung = underlay(local);
      expect(sung.groups.flat()).toEqual(melody);
      expect(sung.groupSources.map((group) => group[0].entry)).toEqual(
        melody.map((_, n) => n),
      );
      expect(
        row.formula.halves.flat().every((group) => !group.notes[0].harmony),
      ).toBe(true);
    });
    const people = render({ dismiss: "palmer" }, "book", dialogue(...text));
    expect(people[0].score).toBeUndefined();
    expect(pitches(people[1].formula)).toEqual(pitches(rows[1].formula));
  }
  expect(readResponses({ dismiss: "palmer" })).toEqual({ dismiss: "palmer" });
});
it("uses the 1901 call and all four 1918 reply parts with the printed note values", () => {
  const words = ["Let us bless the Lord.", "Thanks be to God."];
  const call = [67, 69, 72, 71, 69, 71];
  const harmonized = [
    [67, 62, 59, 55],
    [67, 64, 60, 55],
    [67, 65, 62, 55],
    [67, 64, 60, 48],
  ];
  for (const season of ["ordinary", "before", "after"]) {
    const text = words.map((line) =>
      season === "before"
        ? "Alleluia, alleluia. " + line
        : season === "after"
          ? line + " Alleluia, alleluia."
          : line,
    );
    const [leader, reply] = render({}, "leader", dialogue(...text));
    const index = season === "before" ? 1 : 0;
    const sungCall = leader.localLines[index];
    expect(underlay(sungCall).groups).toEqual([
      [67],
      [69],
      [72, 71],
      [69],
      [71],
    ]);
    const callGroups = leader.formula.halves[index];
    expect(
      callGroups.flatMap((group) => group.notes.map((n) => n.midi)),
    ).toEqual(call);
    expect(callGroups[2].notes).toHaveLength(2);
    expect(leader.formula.key).toBe(1);
    expect(reply.formula.key).toBe(0);
    const groups = reply.formula.halves[index];
    expect(
      groups.map((g) => [
        g.notes[0].midi,
        ...g.notes[0].harmony.map((n) => n.midi),
      ]),
    ).toEqual(harmonized);
    expect(groups.map((group) => Boolean(group.long))).toEqual([
      true,
      false,
      false,
      true,
    ]);
    expect(underlay(reply.localLines[index]).groups).toEqual([
      [67],
      [67],
      [67],
      [67],
    ]);
    for (const row of [leader, reply]) {
      expect(
        mapLocalLinesToLayout(row.localLines, staffLayout(row.formula)).every(
          Boolean,
        ),
      ).toBe(true);
    }
    expect(
      reply.formula.halves
        .flat()
        .every((group) => group.notes[0].harmony.length === 3),
    ).toBe(true);
    expect(pitches(render({}, "book", dialogue(...text))[1].formula)).toEqual(
      pitches(reply.formula),
    );
  }
  expect(readResponses({ dismiss: "csb" })).toEqual({ dismiss: "csb" });
});
it("points the collect by clause and carries the note map to the Amen", () => {
  const lines = [
    {
      id: "v",
      line_type: "leader",
      content:
        "O God, the author of peace: Defend us from our foes; through Jesus Christ our Lord.",
    },
    { id: "r", line_type: "congregation", content: "Amen." },
  ];
  const [call, reply] = render({}, "leader", lines);
  expect(call.formula.key).toBe(-1);
  expect(call.localLines.map((l) => l.notes)).toEqual([
    [-70, 69, 67, 70],
    [-70, 69],
    [-70],
  ]);
  expect(call.localLines.map((l) => l.text).join("")).toBe(lines[0].content);
  expect(
    mapLocalLinesToLayout(call.localLines, staffLayout(call.formula)).every(
      Boolean,
    ),
  ).toBe(true);
  expect(reply.localLines[0].notes).toEqual([-70]);
  expect(render({}, "book", lines)[0].score).toBeUndefined();
  expect(render({ collect: "office" }, "leader", lines)[0].score).toBe("rise");
});
it.runIf(process.env.OFFICE_DIR)(
  "lets the reader enable only the psalms without losing words in any office",
  async () => {
    const view = mount(ChantParts);
    try {
      await view
        .findAll("button")
        .find((b) => b.text() === "All off")
        .trigger("click");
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
          const rows = prepare(modules, role, musicPrefs).flatMap(
            (m) => m.lines,
          );
          expect(
            rows
              .filter((l) => l.score || l.sung || l.inKyrie || l.kyrieLines)
              .map((l) => l.content.slice(0, 24)),
            office,
          ).toEqual([]);
          expect(rows.map((l) => l.content)).toEqual(
            modules.flatMap((m) =>
              m.lines
                .filter((l) => l.line_type !== "speaker")
                .map((l) => l.content),
            ),
          );
          const only = prepare(modules, role, {
            disabled: musicPrefs.disabled.filter((id) => id !== "psalms"),
          });
          expect(
            only.filter((m) => m.lines.some((l) => l.score)).map((m) => m.name),
          ).toEqual(["Psalms"]);
        }
      }
      await view
        .findAll("button")
        .find((b) => b.text() === "All on")
        .trigger("click");
      expect(musicPrefs.disabled).toEqual([]);
    } finally {
      musicPrefs.disabled = [];
      view.unmount();
    }
  },
);

it.each([
  ["ferial", 67, 64],
  ["centred", 72, 69],
])(
  "preserves the two closing notes of inheritance in %s",
  (suffrages, recite, finish) => {
    const rows = render({ suffrages }, "leader", [
      { line_type: "heading", content: "Suffrages" },
      ...dialogue("O Lord, save your people", "And bless your inheritance."),
    ]);
    expect(pitches(rows[1].formula)).toEqual([-recite, finish]);
    const r = rows[2];
    expect(pitches(r.formula)).toEqual([-recite, finish, finish]);
    expect(r.content.slice(r.marks[0].start, r.marks[0].end)).toBe("ri");
    const line = r.localLines[0];
    expect(underlay(line).groups.flat().slice(-4)).toEqual([
      recite,
      recite,
      finish,
      finish,
    ]);
    expect(line.anchors.map((a) => a.source)).toEqual([1, 2]);
  },
);
it("keeps the last syllable of salvation on the lower note", () => {
  const line = render({ suffrages: "ferial" })[13].localLines[0];
  expect(underlay(line).groups.flat().slice(-3)).toEqual([67, 67, 64]);
});
it("condenses the flex and metrum while preserving held syllables", () => {
  const row = render({}, "leader", [
    {
      line_type: "leader",
      content:
        "O God, the author of freedom: Grant us your mercy; through Jesus Christ our Lord.",
    },
    { line_type: "congregation", content: "Amen." },
  ])[0];
  const [address, petition] = row.localLines;
  expect(address.notes).toEqual([-70, 69, 67, 70]);
  expect(petition.notes).toEqual([-70, 69]);
  expect(underlay(address).groups.flat().slice(-4)).toEqual([69, 67, 70, 70]);
  expect(underlay(petition).groups.flat().slice(-3)).toEqual([70, 69, 69]);
  expect(row.content.slice(row.marks[1].start, row.marks[1].end)).toBe("mer");
  expect(pitches(row.formula)).toEqual([-70, 69, 67, 70, 0, -70, 69, 0, -70]);
});

it("retains Hopkins's distinct suffrage endings and the final Spirit cadence", () => {
  const lines = [
    { line_type: "heading", content: "The Suffrages" },
    ...dialogue("O Lord, save your people", "And bless your inheritance."),
    ...dialogue(
      "Create in us clean hearts, O God",
      "And take not your Holy Spirit from us.",
    ),
  ];
  const rendered = render({ suffrages: "ferial" }, "leader", lines).slice(1);
  expect(rendered.map((row) => row.localLines[0].notes)).toEqual([
    [-67, 64],
    [-67, 64, 64],
    [-67, 64, 66],
    [-67, 67, 67, 64, 66],
  ]);
  expect(rendered[1].marks[0].start).toBe(lines[2].content.indexOf("ritance"));
  expect(underlay(rendered[3].localLines[0]).groups.slice(-4)).toEqual([
    [67],
    [67],
    [64],
    [66],
  ]);
});

it("shows the Hopkins officiant in treble clef one octave above the printed bass line", () => {
  const rows = render({ preces: "ferial", sal: "ferial" });
  expect(rows[0].formula.halves[0][0].notes[0]).toEqual({ step: 0, midi: 60 });
  expect(rows[1].formula.halves[0][0].notes[0]).toMatchObject({
    step: 0,
    midi: 60,
  });
  expect(rows[2].localLines[0].notes).toEqual([64, -67, 69, -67]);
  expect(rows[3].localLines[0].notes).toEqual([-67, 69, 67, -67]);
  expect(rows[8].localLines[0].notes).toEqual([-67]);
});

it("sings Barnby's 1938 suffrage answers with two long final notes", () => {
  const lines = [
    { line_type: "heading", content: "The Suffrages" },
    ...dialogue(
      "O Lord, show your mercy upon us;",
      "And grant us your salvation.",
    ),
    ...dialogue(
      "O Lord, guide those who govern us;",
      "And lead us in the way of justice and truth.",
    ),
    ...dialogue(
      "Clothe your ministers with righteousness;",
      "Let your people sing with joy.",
    ),
  ];
  const rows = render({ suffrages: "modern" }, "leader", lines).slice(1);
  const [salvation, truth, joy] = [rows[1], rows[3], rows[5]];
  expect(pitches(salvation.formula)).toEqual([-67, 67, 64]);
  const at = (row) => row.content.slice(row.marks[0].start, row.marks[0].end);
  expect(at(salvation)).toBe("va");
  expect(at(joy)).toBe("with");
  expect(pitches(truth.formula)).toEqual([-67, 64, 66]);
  for (const row of [salvation, truth, joy]) {
    const groups = row.formula.halves.flat();
    expect(groups.map((g) => Boolean(g.long))).toEqual([false, true, true]);
    expect(groups[1].notes[0].harmony).toHaveLength(3);
  }
  // The recitation chord repeats on “va”, then falls to E minor.
  expect(
    salvation.formula.halves[0].map((g) => g.notes[0].harmony[0].midi),
  ).toEqual([64, 64, 59]);
  // Hopkins keeps the shorter answer.
  const hop = render({ suffrages: "ferial" }, "leader", lines).slice(1);
  expect(pitches(hop[1].formula)).toEqual([-67, 64]);
});

it.each(["modern", "ferial"])(
  "holds “be” at the Gloria barline and breathes before “world” (%s)",
  async (preces) => {
    const { buildPlan } = await import("./player");
    const { staffLayout } = await import("./staffLayout");
    const { mapLocalLinesToLayout } = await import("./noteMap");
    const row = render({ preces }).find((r) => r.score === "pre3-book");
    const layout = staffLayout(row.formula);
    // A barline after “be”, besides the one before the Amen.
    expect(layout.bars).toHaveLength(2);
    const [map] = mapLocalLinesToLayout(row.localLines, layout);
    const plan = buildPlan([{ ...row.localLines[0], noteMap: map }], 12, 0);
    const notes = plan.notes;
    const be = notes[2];
    expect(be.midi).toBe(67);
    expect(be.end - be.start).toBeCloseTo(0.81, 2);
    // The breath: silence between “be” and the recitation.
    expect(notes[3].start - be.end).toBeCloseTo(0.25, 2);
    if (preces === "modern") {
      // “world without” recited, “end” held on its own chord, then Amen.
      expect(notes.map((n) => n.midi)).toEqual([67, 66, 67, 67, 67, 66, 67]);
      expect(notes[4].end - notes[4].start).toBeCloseTo(1.08, 2);
    }
  },
);

it("lights each word with its note, not after its consonants", async () => {
  const { prepare } = await import("./music");
  const { buildPlan } = await import("./player");
  const { staffLayout } = await import("./staffLayout");
  const { mapLocalLinesToLayout } = await import("./noteMap");
  const lines = [
    {
      id: "a",
      line_type: "leader_dialogue",
      content: "O God, make speed to save us;",
    },
    {
      id: "b",
      line_type: "congregation_dialogue",
      content: "O Lord, make haste to help us.",
    },
  ];
  const row = prepare([{ name: "P", lines }], "leader", {
    responses: { preces: "modern" },
  })[0].lines[0];
  const [map] = mapLocalLinesToLayout(row.localLines, staffLayout(row.formula));
  const plan = buildPlan([{ ...row.localLines[0], noteMap: map }], 0, 0);
  const word = (w) =>
    plan.cues.find((c) => row.content.slice(c.start, c.end) === w).time;
  const noteAt = (group) =>
    plan.noteCues.find((c) => c.target?.group === group).time;
  expect(word("God")).toBeCloseTo(noteAt(1), 5);
  expect(word("speed")).toBeCloseTo(noteAt(2), 5);
});

const closingWords = [
  "Glory to God whose power, working in us, can do infinitely more than we can ask or imagine: Glory to him from generation to generation in the Church, and in Christ Jesus for ever and ever.",
  "Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that worketh in us; unto him be glory in the Church by Christ Jesus throughout all ages, world without end.",
];
const graceWords = [
  "The grace of our Lord Jesus Christ, and the love of God, and the fellowship of the Holy Spirit, be with us all evermore.",
  "The Grace of the Lord Jesus Christ, and the Love of God, and the Communion of the Holy Ghost, be with you all.",
];
const closingRows = (content, role = "leader", responses = {}, disabled = []) =>
  prepare(
    [
      {
        name: "Dismissal",
        lines: [
          { id: "closing", line_type: "leader", content },
          { id: "amen", line_type: "congregation", content: "Amen." },
        ],
      },
    ],
    role,
    { responses, disabled },
  )[0].lines;
it("points the 1905 Gregory closing doxology with all its printed chords", () => {
  const expected = [
    [67, 62, 59, 55],
    [66, 62, 60, 57],
    [67, 62, 59, 55],
    [69, 66, 62, 50],
    [69, 66, 62, 50],
    [71, 67, 62, 55],
    [69, 64, 60, 48],
    [67, 62, 59, 50],
    [66, 62, 57, 50],
    [67, 62, 59, 55],
  ];
  closingWords.forEach((text, index) => {
    const [row] = closingRows(text);
    expect(row.formula.name).toBe("Gregory · 1905");
    expect(row.formula.key).toBe(1);
    expect(
      row.formula.halves
        .flat()
        .map((g) => [
          g.notes[0].midi,
          ...g.notes[0].harmony.map((n) => n.midi),
        ]),
    ).toEqual(expected);
    expect(row.localLines).toHaveLength(index ? 8 : 4);
    expect(row.localLines.map((l) => l.text).join("")).toBe(text);
    const maps = mapLocalLinesToLayout(
      row.localLines,
      staffLayout(row.formula),
    );
    expect(maps.every(Boolean)).toBe(true);
    for (let i = 0; i < row.localLines.length; i++) {
      const local = row.localLines[i];
      const sung = underlay(local);
      expect(sung.groups.length).toBeGreaterThan(0);
      const actual = sung.groups
        .flat()
        .filter((n, j, notes) => j === 0 || n !== notes[j - 1]);
      const printed = row.formula.halves[i % 2]
        .map((g) => g.notes[0].midi)
        .filter((n, j, notes) => j === 0 || n !== notes[j - 1]);
      expect(actual).toEqual(printed);
      expect(local.rowSpans[0].rowStart).toBe(text.indexOf(local.text));
      expect(
        phrase(local.text, local.notes, 12, { ...local, noteMap: maps[i] })
          .length,
      ).toBeGreaterThan(0);
    }
    expect(closingRows(text, "book")[0].score).toBeUndefined();
    expect(closingRows(text, "leader", {}, ["grace"])[0].score).toBeUndefined();
    expect(closingRows(text, "leader", { grace: "early" })[0].score).toBe(
      "rise",
    );
  });
});
it("chants the 1901 Grace and Amen in G with the printed cadence and final minim", () => {
  for (const text of graceWords) {
    const [row, amen] = closingRows(text);
    expect(row.formula.name).toBe("Grace · Archer & Reed 1901");
    expect(pitches(row.formula)).toEqual([-67, 66, 64, 67, 0, -67, 60]);
    expect(row.formula.repeatFirst).toBe(3);
    expect(
      row.localLines.map((line) => [...new Set(line.notes.flatMap((n) => n))]),
    ).toEqual([
      [-67, 66, 64, 67],
      [-67, 66, 64, 67],
      [-67, 66, 64, 67],
      [-67, 60],
    ]);
    expect(row.localLines.map((l) => l.text).join("")).toBe(text);
    const layout = staffLayout(row.formula);
    const maps = mapLocalLinesToLayout(row.localLines, layout);
    expect(maps.every(Boolean)).toBe(true);
    expect(layout.groups.at(-1).notes[0].open).toBe(false);
    expect(layout.groups[3].notes[0].open).toBe(true);
    expect(underlay(row.localLines[3]).groups.at(-1)).toEqual([60]);
    const sung = underlay(row.localLines[2]);
    expect(sung.groups.slice(-3).flat()).toEqual(
      text.includes("Spirit") ? [64, 67, 67] : [66, 64, 67],
    );
    expect(amen.formula.name).toBe("Amen · Archer & Reed 1901");
    expect(pitches(amen.formula)).toEqual([67, 67]);
    expect(
      staffLayout(amen.formula).groups.map((g) => g.notes[0].open),
    ).toEqual([true, false]);
    expect(closingRows(text, "book")[0].score).toBeUndefined();
    expect(closingRows(text, "leader", {}, ["grace"])[0].score).toBeUndefined();
    expect(
      closingRows(text, "leader", { grace: "early" })[0].localLines[0].notes,
    ).toEqual([-67, 71, 69, 67]);
    expect(
      closingRows(text, "leader", { amen: "modern" })[1].formula.name,
    ).toBe("Barnby · Canada 1938");
  }
});

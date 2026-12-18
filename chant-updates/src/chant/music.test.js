import { expect, it } from "vitest";
import { prepare } from "./music";
import { tunes } from "./player";
const modules = [
  {
    name: "Preces",
    lines: [
      { line_type: "leader_dialogue", content: "O Lord, open our lips;" },
      {
        line_type: "congregation_dialogue",
        content: "And our mouth shall proclaim your praise.",
      },
    ],
  },
];
it("keeps the words and attaches the score to the correct speaker", () => {
  const people = prepare(modules, "book")[0].lines;
  const leader = prepare(modules, "leader")[0].lines;
  expect(people[0].score).toBeUndefined();
  expect(people[1].score).toBe("pre1-book");
  expect(leader[0].score).toBe("pre1-leader");
  expect(leader[1].score).toBe("pre1-book");
  expect(tunes["pre1-leader"]).toEqual([-72]);
  expect(people.map((x) => x.content)).toEqual(leader.map((x) => x.content));
  expect(modules[0].lines[1].score).toBeUndefined();
});
it("points both halves and repeats the Simple Tone at a new psalm", () => {
  const ps = [
    {
      name: "Psalms",
      lines: [1, 2].flatMap((n) => [
        { line_type: "heading", content: "Psalm " + n },
        {
          line_type: "leader",
          preface: 1,
          content: "Awake, my soul; awake, lute and harp; *",
        },
        { line_type: "leader", content: "I myself will awaken the dawn." },
      ]),
    },
  ];
  const rows = prepare(ps, "book")[0].lines;
  expect(rows.filter((l) => l.score === "simple")).toHaveLength(2);
  expect(
    rows
      .filter((l) => l.marks)
      .map((l) => l.content.slice(l.marks[0].start, l.marks[0].end)),
  ).toEqual(["harp", "dawn", "harp", "dawn"]);
  expect(tunes.simple).toEqual([-65, 67, 0, -65, 62]);
});
it("has a local staff for every preview", () => {
  const files = import.meta.glob("./*.png");
  for (const name of Object.keys(tunes))
    expect(files["./" + name + ".png"]).toBeDefined();
});
it("points the short prayers and keeps the invitation in the officiant score only", () => {
  const lines = [
    "O Lord, hear our prayer",
    "And let our cry come to you.",
    "Let us pray.",
  ].map((content, i) => ({
    content,
    line_type: i === 1 ? "congregation_dialogue" : "leader_dialogue",
  }));
  const read = (role) =>
    prepare([{ name: "The Prayers", lines }], role)[0].lines;
  const full = read("leader"),
    people = read("book");
  expect(full.map((l) => l.score)).toEqual([
    "hear-leader",
    "hear-book",
    "pray",
  ]);
  expect(people.map((l) => l.score)).toEqual([
    undefined,
    "hear-book",
    undefined,
  ]);
  expect(people.map((l) => l.content)).toEqual([
    "O Lord, hear our prayer;",
    "And let our cry come to you.",
    "Let us pray.",
  ]);
  expect(
    full.map((l) => l.content.slice(l.marks[0].start, l.marks[0].end)),
  ).toEqual(["our", "to", "us"]);
  expect(tunes["hear-leader"]).toEqual([-69, 67, 69]);
  expect(tunes["hear-book"]).toEqual([-69, 67, 69]);
  expect(tunes.pray).toEqual([69, 67, 69]);
});
it("keeps the salutation, answer and invitation separate", () => {
  const lines = [
    "The Lord be with you.",
    "And with your spirit.",
    "Let us pray.",
  ].map((content, i) => ({
    content,
    line_type: i === 1 ? "congregation_dialogue" : "leader_dialogue",
  }));
  const scores = (role) =>
    prepare([{ name: "Prayers", lines }], role)[0].lines.map((l) => l.score);
  expect(scores("leader")).toEqual(["sal-leader", "sal-book", "sal-pray"]);
  expect(scores("book")).toEqual([undefined, "sal-book", undefined]);
  expect(tunes["sal-book"]).toEqual([-72]);
});
it("groups only a complete Kyrie and retains the three line identities", () => {
  const lines = ["Lord", "Christ", "Lord"].map((word, id) => ({
    id,
    line_type: id === 1 ? "congregation" : "leader",
    content: word + ", have mercy upon us.",
  }));
  const rows = prepare([{ name: "Prayers", lines }], "book")[0].lines;
  expect(rows.filter((l) => !l.inKyrie)).toHaveLength(1);
  expect(rows[0].kyrieLines).toEqual(lines);
  expect(tunes.kyrie.filter(Boolean)).toHaveLength(21);
  expect(
    prepare([{ name: "Prayers", lines: lines.slice(0, 2) }], "leader")[0]
      .lines[0].kyrieLines,
  ).toBeUndefined();
});
it("uses one recitation for the Lord’s Prayer without affecting later prayers", () => {
  for (const content of [
    "Our Father, who art in heaven,",
    "Our Father in heaven,",
  ]) {
    const lines = [
      content,
      "for ever and ever. Amen.",
      "",
      "Another prayer.",
    ].map((content, i) => ({
      line_type: i === 2 ? "spacer" : "congregation",
      content,
    }));
    const result = prepare([{ name: "Prayers", lines }], "book")[0].lines;
    expect(tunes.father).toEqual([-69]);
    expect(result[0].marks[0]).toMatchObject({ start: 0, end: 3 });
    expect(result[1].marks[0].recite).toBe(true);
    expect(result[3].sung).toBeUndefined();
  }
});
it("cues both Gloria changes before the seasonal Alleluia", () => {
  const lines = [
    {
      line_type: "leader_dialogue",
      content:
        "Glory be to the Father, and to the Son, and to the Holy Spirit;",
    },
    {
      line_type: "congregation_dialogue",
      content:
        "As it was in the beginning, is now, and ever shall be, world without end. Amen. Alleluia.",
    },
  ];
  const [call, reply] = prepare([{ name: "Preces", lines }], "leader")[0].lines;
  expect(call.marks).toHaveLength(1);
  expect(reply.marks.map((m) => reply.content.slice(m.start, m.end))).toEqual([
    "shall",
    "A",
  ]);
});
import endings from "./endings.json";
import { sides } from "./booklet";
import { changePitch, transpose } from "./player";
it("keeps the Goodson reattack and accounts for every cadential note", () => {
  // Hymnal 1940 no. 609 in its printed C major: G | C B | A ‖ A | D C | C B | C.
  expect(pitches(written("venite"))).toEqual([
    -67, 72, 71, 69, 0, -69, 74, 72, 72, 71, 72,
  ]);
  // Sung by default in F on middle C, the octave below the common recitation.
  expect(tunes.venite).toEqual([-67, 72, 71, 69, 0, -69, 74, 72, 72, 71, 72]);
  for (const key of ["venite", "te", "ben", "mag", "nunc", "phos"]) {
    const notes = tunes[key],
      split = notes.indexOf(0);
    endings[key].forEach((groups, i) => {
      const cadence = i % 2 ? notes.slice(split + 2) : notes.slice(1, split);
      expect(
        groups.reduce((n, g) => n + (g.startsWith("*") ? 2 : 1), 0),
      ).toEqual(cadence.length);
    });
  }
});
it("preserves the engraving when changing playback pitch", () => {
  const copy = [...tunes.venite];
  changePitch(-7);
  expect(transpose.value).toBe(-7);
  expect(tunes.venite).toEqual(copy);
  changePitch(0);
});
it("keeps both Easter dismissal orders and labels their acclamations", () => {
  for (const before of [true, false]) {
    const lines = ["Let us bless the Lord.", "Thanks be to God."].map(
      (s, i) => ({
        line_type: i ? "congregation_dialogue" : "leader_dialogue",
        content: before
          ? "Alleluia, alleluia. " + s
          : s + " Alleluia. Alleluia.",
      }),
    );
    const out = prepare([{ name: "Dismissal", lines }], "leader")[0].lines;
    for (const row of out) {
      expect(tunes[row.score]).toBeDefined();
      expect(row.marks).toHaveLength(2);
    }
  }
});
it("folds legal sheets with blanks at the back", () => {
  expect(sides(6)).toEqual([
    [7, 0],
    [1, 6],
    [5, 2],
    [3, 4],
  ]);
});
it("sets the evening songs independently from the psalms in both roles", () => {
  const cases = [
    ["Magnificat", "My soul magnifies the Lord, *", "mag", "fies"],
    [
      "Nunc Dimittis",
      "Lord, now let your servant depart in peace, *",
      "nunc",
      "part",
    ],
    [
      "Phos Hilaron",
      "pure brightness of the everliving Father in heaven, *",
      "phos",
      "in",
    ],
    [
      "Jubilate",
      "O be joyful in the Lord, all you lands; *",
      "champneys",
      "all",
    ],
  ];
  for (const role of ["leader", "book"])
    for (const [title, content, score, cue] of cases) {
      const row = prepare(
        [
          {
            name: "First Canticle",
            lines: [
              { line_type: "heading", content: title },
              { line_type: "congregation", content },
            ],
          },
        ],
        role,
      )[0].lines[1];
      expect(row.score).toBe(score);
      expect(content.slice(row.marks[0].start, row.marks[0].end)).toBe(cue);
    }
});
it("keeps both suffrage roles on the Preces reciting pitch and preserves the intervals", () => {
  expect(tunes.merbecke).toEqual([tunes["pre1-leader"][0], 69, 71]);
  // Merbecke's C–A–B, at the printed pitch.
  expect(tunes.merbecke.map(Math.abs)).toEqual([72, 69, 71]);
});
import {
  songs,
  choices,
  books,
  selection,
  pattern,
  written,
  pitches,
  bernard,
  catalog,
  RECITE,
  HIGHEST,
} from "./repertoire";
it("keeps the original pitches in the new notation", () => {
  for (const key of ["mag", "nunc", "phos", "te", "venite", "ben", "champneys"])
    expect(pitches(pattern(key))).toEqual(tunes[key]);
});
it("sets every song from every book and respects individual overrides", () => {
  for (const book of Object.keys(books))
    for (const [, id] of songs) {
      const key = selection(id, { book });
      expect(catalog[key]).toBeDefined();
      expect(choices(id)).toContain(key);
      for (const valid of choices(id))
        expect(selection(id, { book, overrides: { [id]: valid } })).toBe(valid);
      if (id !== "magnificat")
        expect(selection(id, { book, overrides: { [id]: "mag" } })).toBe(key);
    }
  expect(bernard(109)).toBe("IV.4");
  expect(bernard(119)).toBe("VI");
  expect(bernard(1)).toBe("I.1");
});
it("ties short sung syllables to the same slurs in the staff and preserves the pitches", () => {
  const lines = ["Praise God *", "sing praise."].map((content) => ({
    content,
    line_type: "congregation",
  }));
  for (const [title, id] of songs)
    for (const key of choices(id)) {
      const result = prepare([{ name: title, lines }], "book", {
        overrides: { [id]: key },
      })[0].lines;
      const score = result[0].formula;
      expect(pitches(score)).toEqual(
        pitches(pattern(key === "goss660" ? "goss660b" : key)),
      );
      result.forEach((line, i) => {
        expect(line.marks.filter((m) => m.slur)).toHaveLength(
          score.halves[i].filter((g) => g.notes.length > 1).length,
        );
        expect(line.marks[0].accent).toBe(true);
      });
    }
});

it("uses the hymn for O gladsome Light and marks the opening recitation separately", () => {
  const lines = [
    "O gladsome light,",
    "pure brightness of the everliving Father in heaven, *",
    "O Jesus Christ, holy and blessed!",
  ].map((content) => ({ line_type: "congregation", content }));
  const rows = prepare([{ name: "Phos Hilaron", lines }], "leader", {
    book: "1940",
    overrides: { phoshilaron: "venite" },
  })[0].lines;
  expect(rows[0].marks[0].recite).toBe(true);
  expect(rows[0].score).toBe("bourgeois");
  expect(pitches(rows[0].formula)).toEqual([
    -72, 74, 72, 70, 69, 67, 0, -70, 69, 65, 67, 67, 65,
  ]);
  expect(
    rows.slice(1).map((l) => l.content.slice(l.marks[0].start, l.marks[0].end)),
  ).toEqual(["Fa", "ho"]);
});
it("uses distinct sources for the evening canticles in the 1940 collection", () => {
  expect(
    ["magnificat", "nuncdimittis", "cantatedomino", "deusmisereatur"].map(
      (id) => selection(id, { book: "1940" }),
    ),
  ).toEqual(["monk651", "corfe", "goss660", "aldrich"]);
  expect(pitches(written("goss660"))).toEqual([
    -67, 71, 67, 64, 0, -66, 67, 69, 71, 73, 74,
  ]);
});
it("uses the printed keys and upper lines for the 1940 alternatives", () => {
  for (const [id, key, notes] of [
    ["brown", -1, [-69, 67, 72, 70, 0, -65, 69, 67, 65, 64, 65]],
    ["monk651", 0, [-72, 64, 65, 67, 0, -69, 71, 72, 72, 71, 72]],
    ["corfe", -1, [-69, 67, 65, 67, 0, -69, 70, 69, 67, 67, 65]],
    ["aldrich", 1, [-71, 69, 71, 72, 0, -71, 69, 67, 67, 66, 67]],
    ["goss", 1, [-67, 71, 69, 72, 0, -71, 69, 67, 67, 66, 67]],
  ]) {
    expect(written(id).key).toBe(key);
    expect(pitches(written(id))).toEqual(notes);
  }
});

it("keeps the canticle prints at their own pitch independently of psalm models", () => {
  // Signature (negative for flats), recitations, then final pitch.
  for (const [ids, key, first, second, end] of [
    ["c14 s185 s261", 3, 69, 69, 64],
    ["c18", 0, 69, 69, 64],
    ["s11 s254", 1, 69, 69, 69],
    ["s213", -2, 70, 70, 69],
    ["s237", 3, 69, 69, 68],
    ["VIII.1", 1, 67, 67, 62],
    ["IV.4", -2, 67, 67, 62],
    ["IV.2", -2, 67, 67, 67],
    ["III.4", 1, 67, 67, 66],
    ["VII.7", -1, 67, 67, 67],
  ]) {
    for (const id of ids.split(" ")) {
      const score = written(id);
      expect(score.key, id).toBe(key);
      const notes = pitches(score);
      expect(
        notes.filter((n) => n < 0),
        id,
      ).toEqual([-first, -second]);
      expect(notes.at(-1), id).toBe(end);
    }
  }
});

it("sings every chant with its first recitation on C and keeps its shape", () => {
  const drop = [];
  for (const id of Object.keys(catalog)) {
    const before = pitches(written(id)).filter((n) => n),
      after = pitches(pattern(id, { commonRecitation: true })).filter((n) => n);
    // A double chant's second part moves with its first.
    if (!(id.endsWith("b") && catalog[id.slice(0, -1)]))
      expect([RECITE, RECITE - 12], id).toContain(-after[0]);
    if (-after[0] < RECITE && !/^cp/.test(id)) drop.push(id);
    expect(Math.max(...after.map(Math.abs)), id).toBeLessThanOrEqual(HIGHEST);
    const shift = Math.abs(after[0]) - Math.abs(before[0]);
    expect(
      after.map((n) => Math.abs(n) - shift),
      id,
    ).toEqual(before.map(Math.abs));
  }
  expect(drop.sort()).toEqual([
    "bcp1",
    "bcp45",
    "bourgeois2",
    "goodson16",
    "goss660",
    "goss660b",
    "nunc",
    "venite",
  ]);
  expect(pattern("V.3", { commonRecitation: true }).key).toBe(-1);
});
it("shows each chant in its printed key when the common reciting note is off", () => {
  for (const id of Object.keys(catalog))
    expect(pattern(id, { commonRecitation: false }), id).toEqual(written(id));
  const lines = ["My soul doth magnify the Lord, *", "and my spirit."].map(
    (content) => ({ content, line_type: "congregation" }),
  );
  const formula = (commonRecitation) =>
    prepare([{ name: "Magnificat", lines }], "book", {
      overrides: { magnificat: "mag" },
      commonRecitation,
    })[0].lines[0].formula;
  expect(formula(false).key).toBe(written("mag").key);
  expect(pitches(formula(true))[0]).toBe(-RECITE);
});

it("sings all six Bourgeois phrases in a single key with the 2019 prose", () => {
  const lines = [
    "O gladsome light,",
    "pure brightness of the everliving Father in heaven, *",
    "O Jesus Christ, holy and blessed!",
    "Now as we come to the setting of the sun,",
    "and our eyes behold the vesper light, *",
    "we sing your praises, O God: Father, Son, and Holy Spirit.",
    "You are worthy at all times to be praised by happy voices, *",
    "O Son of God, O Giver of Life,",
    "and to be glorified through all the worlds.",
  ].map((content) => ({ line_type: "congregation", content }));
  const rows = prepare([{ name: "Phos Hilaron", lines }], "book", {
    book: "1940",
  })[0].lines;
  const staffs = rows.filter((row) => row.formula);
  expect(staffs.map((row) => row.score)).toEqual([
    "bourgeois",
    "bourgeois2",
    "bourgeois3",
  ]);
  expect(staffs.map((row) => row.formula.key)).toEqual([-1, -1, -1]);
  expect(staffs.map((row) => pitches(row.formula))).toEqual([
    [-72, 74, 72, 70, 69, 67, 0, -70, 69, 65, 67, 67, 65],
    [-65, 72, 72, 74, 72, 70, 69, 0, -72, 69, 70, 69, 67, 65],
    [-65, 62, 64, 65, 62, 60, 0, -65, 67, 69, 70, 69, 67, 65],
  ]);
});

it("prints the Canada 1938 chants as in The Book of Common Praise", () => {
  // Woodward (no. 1) in B flat, Medley (no. 83) in G, Farrant (no. 45) in F.
  expect(pitches(written("bcp1"))).toEqual([
    -65, 67, 69, 70, 0, -72, 74, 72, 70, 69, 70,
  ]);
  expect(pitches(written("bcp83"))).toEqual([
    -71, 71, 69, 67, 0, -67, 69, 72, 71, 69, 67,
  ]);
  expect(pitches(written("bcp45"))).toEqual([
    -65, 65, 67, 69, 0, -72, 70, 69, 67, 67, 65,
  ]);
  expect(selection("venite", { book: 1938 })).toBe("bcp1");
  expect(selection("nuncdimittis", { book: 1938 })).toBe("peregrinus");
  for (const id of ["bcp1", "bcp83", "bcp45"])
    for (const note of written(id)
      .halves.flat()
      .flatMap((g) => g.notes))
      expect(note.harmony, id).toHaveLength(3);
});
it("reads an accidental with the letter it stands before", () => {
  // Turle in D minor: the closing slur is D, then C sharp.
  const end = written("cp02235").halves[1].at(-1).notes;
  expect(end.map((n) => n.midi)).toEqual([74, 73]);
  expect(end.map((n) => n.sharp)).toEqual([false, true]);
  // Tallis: two crotchets to one syllable.
  const pair = written("cp02231").halves[1][2].notes;
  expect(pair.every((n) => n.short)).toBe(true);
  // Both parts of a double chant keep one key on the common reciting note.
  expect(pattern("cp02220b", { commonRecitation: true }).key).toBe(
    pattern("cp02220", { commonRecitation: true }).key,
  );
});

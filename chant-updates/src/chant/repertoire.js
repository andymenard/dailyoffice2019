import {
  printedHarmony,
  harmonyPitch,
  harmonyAccidental,
} from "./printedHarmony";
import {
  cathedralChants,
  cathedralHarmony,
  cathedralPsalms,
} from "./cathedralPsalter";
// Each group is one syllable. The first pitch of a half is its recitation.
// ! marks a departure or accent, ? an optional pitch, n a natural, # a
// sharp, - a flat. _ marks the notes of a group as halves of one beat (two
// crotchets sung to one syllable in place of a minim). Letters run from
// C (middle C) to a (A an octave and a sixth above).
export const songs = [
  ["Venite", "venite"],
  ["Jubilate", "jubilate"],
  ["Pascha nostrum", "paschanostrum"],
  ["Phos hilaron", "phoshilaron"],
  ["Te Deum laudamus", "tedeum"],
  ["Benedictus es, Domine", "benedictusesdomine"],
  ["Benedictus", "benedictus"],
  ["Magnificat", "magnificat"],
  ["Nunc dimittis", "nuncdimittis"],
  ["Magna et mirabilia", "magnaetmirabilia"],
  ["Surge, illuminare", "surgeilluminare"],
  ["Kyrie Pantokrator", "kyriepantokrator"],
  ["Quaerite Dominum", "quaeritedominum"],
  ["Cantemus Domino", "cantemusdomino"],
  ["Dignus es", "dignuses"],
  ["Cantate Domino", "cantatedomino"],
  ["Ecce, Deus", "eccedeus"],
  ["Deus misereatur", "deusmisereatur"],
  ["Benedicite, omnia opera Domini", "benedicite"],
  ["Gloria in excelsis", "gloriainexcelsis"],
];
export const books = {
  mixed: "Current selections",
  1916: "The Hymnal 1916",
  1940: "The Hymnal 1940",
  1938: "Canada 1938 · Book of Common Praise",
  1979: "US 1979 · Hymnal 1982 modes",
};
// Only settings attested for the named text. No cross-canticle defaults.
// Mixed selections prioritize the hand-pointed versions.
export const sources = {
  venite: { 1940: "venite", 1916: "goodson16", 1938: "bcp1", 1979: "s3" },
  jubilate: { 1916: "champneys", 1938: "bcp83", 1940: "brown", 1979: "s11" },
  paschanostrum: { 1916: "humphreys", 1940: "goss", 1979: "s46" },
  phoshilaron: { other: "phos", 1940: "bourgeois" },
  tedeum: { 1940: "te", 1916: "c14", 1979: "s205" },
  benedictusesdomine: { 1940: "turton", 1979: "s231" },
  benedictus: { 1940: "ben", 1916: "c24", 1979: "s190" },
  magnificat: {
    1916: "mag",
    1940: "monk651",
    1938: "bcp45",
    1979: "s185",
    alternate: "s242",
  },
  nuncdimittis: {
    1916: "nunc",
    1938: "peregrinus",
    1940: "corfe",
    1979: "s254",
  },
  magnaetmirabilia: { 1979: "s267" },
  surgeilluminare: { 1979: "s223" },
  kyriepantokrator: { 1979: "s237" },
  quaeritedominum: { 1979: "s217" },
  cantemusdomino: { 1979: "s208" },
  dignuses: { 1979: "s261" },
  cantatedomino: { 1916: "c44", 1940: "goss660" },
  eccedeus: { 1979: "s213" },
  deusmisereatur: { 1916: "jones", 1940: "aldrich" },
  benedicite: { 1916: "c18", 1979: "s177" },
  gloriainexcelsis: { 1979: "scottish" },
};
export const preferred = {
  venite: "venite",
  phoshilaron: "phos",
  tedeum: "te",
  benedictus: "ben",
  magnificat: "mag",
  nuncdimittis: "nunc",
  benedictusesdomine: "turton",
};
export function choices(id) {
  return Object.values(sources[id] || {});
}
export function selection(id, options = {}) {
  const override = options.overrides?.[id];
  if (choices(id).includes(override)) return override;
  return sources[id]?.[options.book] || preferred[id] || choices(id)[0];
}
export const catalog = {
  gregory1905: ["Gregory · 1905", 1, "G !F G A", "A !B A G F G"],
  venite: ["1940 · 609 Goodson", 0, "G !c B A", "A !d c c B c"],
  te: ["1940 · 613A Monk", -2, "B !D E F", "G !A B B A B"],
  ben: ["1940 · 640 Novello", -4, "A !c B A", "A !F d c B A"],
  mag: ["1916 · C30 Elvey", -2, "B !d c B", "G !A B B A B"],
  nunc: ["1916 · C54 Anonymous", -1, "F !A B c", "B !G F F E F"],
  champneys: ["1916 · C26 Champneys", 1, "B !G c A", "d !c A G F G"],
  phos: ["1917 · Sebaste · Stainer adapted", -3, "G !A B G", "c !B E G F F"],
  // The Book of Common Praise (1938), by its chant numbers. Notes and
  // harmony from the 1909 edition's printing of the same chants.
  bcp1: ["1938 · 1 Woodward", -2, "F !G A B", "c !d c B A B"],
  bcp83: ["1938 · 83 Medley", 1, "B !B A G", "G !A c B A G"],
  bcp45: ["1938 · 45 Farrant", -1, "F !F G A", "c !B A G G F"],
  "I.1": ["I.1", -1, "A !B ?A A !G ?A A", "A !G F !GA ?G G"],
  "II.1": ["II.1", 1, "G !A ?G G", "G !F D ?E !E"],
  "III.4": ["III.4", 1, "G !A ?G G ?G !FE G", "G !E G ?G !F"],
  "IV.2": ["IV.2", -2, "G !F G !A ?G G", "G !F G A !F ?F G"],
  "IV.4": ["IV.4", -2, "G !F G !A ?G G", "G !F G A !F ?D D"],
  "V.1": ["V.1", 3, "A !B ?A A", "A !B ?G G !A ?F F"],
  "V.3": ["V.3", 3, "A !B ?A A", "A !F nG !E ?D D"],
  VI: ["VI", 0, "A !G A ?F !F", "A !F GA !G ?F F"],
  "VII.7": ["VII.7", -1, "G !B ?A A !G ?A A", "G !A ?G G !F ?F G"],
  "VIII.1": ["VIII.1", 1, "G !A ?G G", "G !F G !E ?D D"],
  "VIII.2": ["VIII.2", 1, "G !A ?G G", "G !E G A ?G !G"],
  peregrinus: ["Tonus peregrinus", -1, "A !G B A !G ?F F", "G !D F ?F ED"],
  goodson16: ["1916 · C6 Goodson", 0, "G !c B A", "A !d c c B c"],
  humphreys: ["1916 · C65 Humphreys", 0, "c !c c B", "B !c c c B c"],
  jones: ["1916 · C58 Jones", 2, "A !G F E", "B !c d F E D"],
  c24: [
    "1916 · C24 VII.5 · adapted",
    1,
    "A !c ?B B !A ?G B",
    "A !B ?A A !G A ?G G",
  ],
  bourgeois: [
    "1940 · 176 Bourgeois · adapted",
    -1,
    "c !d c B A G",
    "B !A F G G F",
  ],
  // The remaining four lines of the six-line Bourgeois tune (F major).
  bourgeois2: [
    "1940 · 176 Bourgeois · II",
    -1,
    "F !c c d c B A",
    "c !A B A G F",
  ],
  bourgeois3: [
    "1940 · 176 Bourgeois · III",
    -1,
    "F !D E F D C",
    "F !G A B A G F",
  ],
  brown: ["1940 · 643 Brown", -1, "A !G c B", "F !A G F E F"],
  turton: ["1940 · 623 Turton", 1, "B !A F G", "E !F G A A G"],
  monk651: ["1940 · 651 Monk", 0, "c !E F G", "A !B c c B c"],
  corfe: ["1940 · 667 Corfe", -1, "A !G F G", "A !B A G G F"],
  aldrich: ["1940 · 675 Aldrich", 1, "B !A B c", "B !A G G F G"],
  goss: ["1940 · 680 Goss", 1, "G !B A c", "B !A G G F G"],
  goss660: ["1940 · 660 Goss · I", 1, "G !B G E", "F !G A B #c d"],
  goss660b: ["1940 · 660 Goss · II", 1, "A !d B G", "c !B A G F G"],
  // The canticle prints place these modes at a different pitch from the
  // St. Bernard psalm settings. Preserve the shortened cadence groups.
  c14: ["1916 · C14 · VIII.1 adapted", 3, "A !B ?A A", "A !G A !F ?E E"],
  c18: ["1916 · C18 · IV.4 adapted", 0, "A !G A !B ?A A", "A !G A B !G ?E E"],
  s11: [
    "1982 · S11 · VII.7 adapted",
    1,
    "A !c ?B B !A ?B B",
    "A !B ?A A !G ?G A",
  ],
  s185: ["1982 · S185 · VIII.1 adapted", 3, "A !B ?A A", "A !G A !F ?E E"],
  s213: [
    "1982 · S213 · III.4 adapted",
    -2,
    "B !c ?B B ?B !AG B",
    "B !G B ?B !A",
  ],
  s237: [
    "1982 · S237 · III.4 adapted",
    3,
    "A !B ?A A ?A !GF A",
    "A !F A ?A !G",
  ],
  s254: ["1982 · S254 · IV.2 adapted", 1, "A !G A !B ?A A", "A !G A B !G ?G A"],
  s261: ["1982 · S261 · VIII.1 adapted", 3, "A !B ?A A", "A !G A !F ?E E"],
  scottish: [
    "Old Scottish Chant · S204 adapted",
    -1,
    "F !E F G",
    "A !B A G G F",
  ],
};
// Keep a named canticle adaptation separate from the psalter's selectable tones.
const models = {
  c44: ["VI", "1916 · C44"],
  s3: ["II.1"],
  s46: ["I.1"],
  s177: ["I.1"],
  s190: ["peregrinus"],
  s205: ["VIII.1"],
  s208: ["I.1"],
  s217: ["II.1"],
  s223: ["V.1"],
  s231: ["VIII.1"],
  s242: ["peregrinus"],
  s267: ["I.1"],
};
// Single Anglican chants for the psalms: the canticle chants whose four-part
// harmony is taken from the printed books (see printedHarmony.js). Any of
// them may be sung to any psalm; the pointing of the 2019 psalter to them is
// editorial.
export const anglicanChants = [
  "goodson16",
  "mag",
  "nunc",
  "champneys",
  "jones",
  "humphreys",
  "bcp1",
  "bcp83",
  "bcp45",
  "te",
  "ben",
  "brown",
  "turton",
  "monk651",
  "corfe",
  "aldrich",
  "goss",
];
// Automatic: each psalm in turn takes the next chant in the list.
// The 1890 Cathedral Psalter's chants join the catalog.
Object.assign(catalog, cathedralChants);
Object.assign(printedHarmony, cathedralHarmony);
export const CATHEDRAL = "cathedral";
// The chant the Cathedral Psalter appoints for a verse. A double chant's
// second part takes the even verses counted from where the chant begins.
// Psalms not yet transcribed fall back to the automatic choice.
export function cathedralFor(psalm, verse = 1) {
  const parts = cathedralPsalms[psalm];
  if (!parts) return anglicanFor(psalm);
  const part = parts.findLast((p) => p.from <= Math.max(1, verse)) || parts[0];
  const second = (Math.max(1, verse) - part.from) % 2 === 1;
  return second && catalog[part.chant + "b"] ? part.chant + "b" : part.chant;
}
export function anglicanFor(number) {
  return anglicanChants[(Math.max(1, number) - 1) % anglicanChants.length];
}
export const psalmModes = Object.keys(catalog).filter(
  (k) => /^[IV]+(\.\d+)?$/.test(k) || k === "peregrinus",
);
for (const [key, [tone, ref]] of Object.entries(models)) {
  const [name, ...music] = catalog[tone];
  catalog[key] = [
    (ref || "1982 · " + key.toUpperCase()) + " · " + name + " adapted",
    ...music,
  ];
}
const starts = [
  1, 6, 9, 12, 15, 18, 19, 22, 24, 27, 30, 32, 35, 37, 38, 41, 44, 47, 50, 53,
  56, 59, 62, 65, 68, 69, 71, 73, 75, 78, 79, 82, 86, 89, 90, 93, 95, 98, 102,
  104, 105, 106, 107, 108, 110, 114, 116, 120, 126, 132, 136, 139, 141, 144,
  147,
];
// Index by the psalm opening each division of the thirty-day cycle.
const order = [
  0, 2, 1, 8, 2, 7, 3, 4, 5, 6, 7, 2, 8, 1, 9, 10, 11, 5, 0, 2, 1, 8, 2, 7, 3,
  4, 5, 6, 7, 2, 8, 1, 9, 10, 11, 5, 0, 2, 1, 8, 2, 7, 3, 4, 5, 11, 7, 8, 1, 9,
  10, 0, 2, 3, 8,
];
export function bernard(number) {
  return psalmModes[
    order[
      Math.max(
        0,
        starts.findLastIndex((n) => n <= number),
      )
    ]
  ];
}
// Each chant formula as printed, in the key it is written in.
const SCALE = [0, 2, 4, 5, 7, 9, 11];
// The pitch a note's letter takes under a key signature.
export function spelled(step, key) {
  const degree = ((step % 7) + 7) % 7,
    letter = "CDEFGAB"[degree];
  const delta =
    key > 0
      ? Number("FCGDAEB".slice(0, key).includes(letter))
      : -Number("BEADGCF".slice(0, -key).includes(letter));
  return 60 + 12 * Math.floor(step / 7) + SCALE[degree] + delta;
}
export function written(id) {
  const [name, key, a, b] = catalog[id];
  let chord = 0;
  const harmony = printedHarmony[id];
  const half = (s) =>
    s.split(" ").map((t, i) => ({
      recite: i === 0,
      cue: t.includes("!"),
      optional: t.includes("?"),
      natural: t.includes("n"),
      sharp: t.includes("#"),
      // An accidental belongs to the letter it stands before.
      notes: [...t.matchAll(/([n#-]?)([A-Ga-g])/g)].map(([, mark, letter]) => {
        const step = "CDEFGABcdefga".indexOf(letter);
        const midi =
          mark === "#"
            ? spelled(step, 0) + 1
            : mark === "-"
              ? spelled(step, 0) - 1
              : mark === "n"
                ? spelled(step, 0)
                : spelled(step, key);
        const note = {
          step,
          midi,
          sharp: mark === "#",
          natural: mark === "n",
          flat: mark === "-",
          ...(t.includes("_") ? { short: true } : {}),
        };
        const lower = harmony?.[chord++];
        if (lower)
          note.harmony = lower
            .split(" ")
            .map(harmonyPitch)
            .map((pitch) => ({
              ...pitch,
              accidental: harmonyAccidental(pitch, key, spelled),
              ...(pitch.then
                ? {
                    then: pitch.then.map((p) => ({
                      ...p,
                      accidental: harmonyAccidental(p, key, spelled),
                    })),
                  }
                : {}),
            }));
        return note;
      }),
    }));
  return { name, key, halves: [half(a), half(b)] };
}
// With the optional common reciting note on, every chant is sung with
// its first recitation on C. Each moves by whole scale steps, so it keeps its
// shape and is spelled in the key that puts that recitation on C. A chant that
// would then climb above F at the top of the staff recites on the C an octave
// lower. Turned off, each chant keeps its printed key.
export const RECITE = 72;
export const HIGHEST = 77;
export function pattern(id, options = {}) {
  const score = written(id);
  if (!options.commonRecitation) return score;
  // Both parts of a double chant move together, by its first part.
  const partner = id.endsWith("b") && catalog[id.slice(0, -1)];
  const both = partner
    ? [written(id.slice(0, -1)), score]
    : catalog[id + "b"]
      ? [score, written(id + "b")]
      : [score];
  const first = both[0].halves[0][0].notes[0];
  let shift = RECITE - first.midi,
    lift = 7 - first.step;
  const top = Math.max(
    ...both.flatMap((s) =>
      s.halves.flat().flatMap((g) => g.notes.map((n) => n.midi)),
    ),
  );
  if (top + shift > HIGHEST) {
    shift -= 12;
    lift -= 7;
  }
  let key = (((score.key + 7 * shift) % 12) + 12) % 12;
  if (key > 1) key -= 12;
  // A printed natural can become a flat the staff cannot draw. Prefer a
  // neighbouring signature that spells every note, such as F for B flat.
  const moved = both
    .flatMap((s) => s.halves.flat())
    .flatMap((g) => g.notes)
    .map((n) => ({ step: n.step + lift, midi: n.midi + shift }));
  const fits = (k) => moved.every((n) => n.midi === spelled(n.step, k));
  if (!fits(key)) key = [key - 1, key + 1].find(fits) ?? key;
  const halves = score.halves.map((half) =>
    half.map((group) => {
      const notes = group.notes.map((n) => ({
        step: n.step + lift,
        midi: n.midi + shift,
        ...(n.short ? { short: true } : {}),
        ...(n.harmony
          ? {
              harmony: n.harmony.map((voice) => {
                const moved = {
                  step: voice.step + lift,
                  midi: voice.midi + shift,
                };
                return {
                  ...moved,
                  accidental: harmonyAccidental(moved, key, spelled),
                  ...(voice.then
                    ? {
                        then: voice.then.map((p) => ({
                          step: p.step + lift,
                          midi: p.midi + shift,
                          accidental: harmonyAccidental(
                            { step: p.step + lift, midi: p.midi + shift },
                            key,
                            spelled,
                          ),
                        })),
                      }
                    : {}),
                };
              }),
            }
          : {}),
      }));
      const off = notes.map((n) => n.midi - spelled(n.step, key));
      notes.forEach((n, i) => {
        const natural = spelled(n.step, 0);
        n.sharp = Boolean(off[i]) && n.midi === natural + 1;
        n.natural = Boolean(off[i]) && n.midi === natural;
        n.flat = Boolean(off[i]) && n.midi === natural - 1;
      });
      return {
        ...group,
        natural: notes.some((n, i) => off[i] && n.midi === spelled(n.step, 0)),
        sharp: notes.some(
          (n, i) => off[i] && n.midi === spelled(n.step, 0) + 1,
        ),
        notes,
      };
    }),
  );
  return { name: score.name, key, halves };
}
export function pitches(score) {
  return score.halves.flatMap((h, i) => [
    ...(i ? [0] : []),
    ...h
      .filter((g) => !g.optional)
      .flatMap((g) => g.notes.map((n) => (g.recite ? -n.midi : n.midi))),
  ]);
}

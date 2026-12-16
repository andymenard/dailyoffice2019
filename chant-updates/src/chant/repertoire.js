// Each group is one syllable. The first pitch of a half is its recitation.
// ! marks a departure or accent, ? an optional pitch, n a natural.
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
  1962: "Canada 1962 · adaptations",
  1979: "US 1979 · Hymnal 1982 modes",
};
// Only settings attested for the named text. No cross-canticle defaults.
// Mixed selections prioritize the hand-pointed versions.
export const sources = {
  venite: { 1940: "venite", 1916: "goodson16", 1979: "s3" },
  jubilate: { 1916: "champneys", 1940: "brown", 1979: "s11" },
  paschanostrum: { 1916: "humphreys", 1940: "goss", 1979: "s46" },
  phoshilaron: { other: "phos", 1940: "bourgeois" },
  tedeum: { 1940: "te", 1916: "c14", 1979: "s205" },
  benedictusesdomine: { 1940: "turton", 1979: "s231" },
  benedictus: { 1940: "ben", 1916: "c24", 1979: "s190" },
  magnificat: {
    1916: "mag",
    1940: "monk651",
    1962: "can6",
    1979: "s185",
    alternate: "s242",
  },
  nuncdimittis: { 1916: "nunc", 1940: "corfe", 1962: "can2", 1979: "s254" },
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
  venite: ["1940 · 609 Goodson", 0, "G !c B A", "A !d c c B c"],
  te: ["1940 · 613A Monk", -2, "B !D E F", "G !A B B A B"],
  ben: ["1940 · 640 Novello", 1, "G !B A G", "G !E c B A G"],
  mag: ["1916 · C30 Elvey", -2, "B !d c B", "G !A B B A B"],
  nunc: ["1916 · C54 Anonymous", -1, "F !A B c", "B !G F F E F"],
  champneys: ["1916 · C26 Champneys", 1, "B !G c A", "d !c A G F G"],
  phos: ["1917 · Sebaste · Stainer adapted", -3, "G !A B G", "c !B E G F F"],
  can6: ["Canadian · VI adapted", -1, "A !G A", "A !F G A G F"],
  can2: ["Canadian · II.1 adapted", -4, "A !B A", "A !G E F"],
  "I.1": ["I.1", -1, "A !B ?A A !G ?A A", "A !G F !GA ?G G"],
  "II.1": ["II.1", 1, "G !A ?G G", "G !F !D ?E !E"],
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
    "1940 · 176 Bourgeois · opening adapted",
    -1,
    "c !d c B A G",
    "B !A F G G F",
  ],
  brown: ["1940 · 643 Brown", -1, "A !G c c", "F !A G F E F"],
  turton: ["1940 · 623 Turton", 1, "B !A F G", "E !F G A A G"],
  monk651: ["1940 · 651 Monk", -2, "B !D E F", "G !A B B A B"],
  corfe: ["1940 · 667 Corfe", 1, "B !A G A", "B !c B A A G"],
  aldrich: ["1940 · 675 Aldrich", 3, "c !B c d", "c !B A A G A"],
  goss: ["1940 · 680 Goss", 3, "A !c B d", "c !B A A G A"],
  goss660: ["1940 · 660 Goss · I", 1, "G !B G E", "F !G A B #c d"],
  goss660b: ["1940 · 660 Goss · II", 1, "A !d B G", "c !B A G F G"],
  scottish: [
    "Old Scottish Chant · S204 adapted",
    -1,
    "F !E F G",
    "A !B A G G F",
  ],
};
// Keep a named canticle adaptation separate from the psalter's selectable tones.
const models = {
  c14: ["VIII.1", "1916 · C14"],
  c18: ["IV.4", "1916 · C18"],
  c44: ["VI", "1916 · C44"],
  s3: ["II.1"],
  s11: ["VII.7"],
  s46: ["I.1"],
  s177: ["I.1"],
  s185: ["VIII.1"],
  s190: ["peregrinus"],
  s205: ["VIII.1"],
  s208: ["I.1"],
  s213: ["III.4"],
  s217: ["II.1"],
  s223: ["V.1"],
  s231: ["VIII.1"],
  s237: ["III.4"],
  s242: ["peregrinus"],
  s254: ["IV.2"],
  s261: ["VIII.1"],
  s267: ["I.1"],
};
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
// Every chant in the edition is shown and sounded in G major (one sharp).
export const COMMON_KEY = 1;
// Diatonic degrees of G major, counted from C4 in the staff steps used by Formula.
const DEGREES = { 0: 0, 2: 1, 4: 2, 6: 3, 7: 4, 9: 5, 11: 6 };
// Chromatic notes that are not in the G-major scale itself.
const ALTERED = {
  1: [0, "sharp"], // C#
  3: [1, "sharp"], // D#
  5: [3, "natural"], // F natural, cancelling the key signature
  8: [4, "sharp"], // G#
  10: [5, "sharp"], // A#
};
export function gNote(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  if (Object.hasOwn(DEGREES, pc)) {
    return { step: (octave - 4) * 7 + DEGREES[pc] };
  }
  const [degree, accidental] = ALTERED[pc];
  return { step: (octave - 4) * 7 + degree, accidental };
}
// Move a melody by the interval between its old key signature and G major,
// choosing an octave that sits comfortably on the staff.
export function shiftToCommon(key, midis) {
  const base = 7 * (COMMON_KEY - key);
  const pick = (low, high) => {
    let best = null;
    for (let octave = -4; octave <= 4; octave++) {
      const shift = base + 12 * octave;
      const lo = Math.min(...midis) + shift,
        hi = Math.max(...midis) + shift;
      if (
        lo >= low &&
        hi <= high &&
        (best === null || Math.abs(shift) < Math.abs(best))
      )
        best = shift;
    }
    return best;
  };
  return pick(60, 76) ?? pick(59, 76) ?? pick(55, 76) ?? base;
}
export function pattern(id) {
  const [name, key, a, b] = catalog[id];
  const raw = (s) =>
    s.split(" ").map((t, i) => ({
      recite: i === 0,
      cue: t.includes("!"),
      optional: t.includes("?"),
      notes: [...t.replace(/[!?n#]/g, "")].map((letter) => {
        const step = "CDEFGABcd".indexOf(letter),
          pitch = letter.toUpperCase();
        const delta = t.includes("#")
          ? 1
          : t.includes("n")
            ? 0
            : key > 0
              ? Number("FCG".slice(0, key).includes(pitch))
              : -Number("BEAD".slice(0, -key).includes(pitch));
        return { midi: [60, 62, 64, 65, 67, 69, 71, 72, 74][step] + delta };
      }),
    }));
  const halves = [raw(a), raw(b)];
  const midis = halves.flatMap((half) =>
    half.flatMap((group) => group.notes.map((note) => note.midi)),
  );
  const shift = shiftToCommon(key, midis);
  const converted = halves.map((half) =>
    half.map((group) => {
      let sharp = false,
        natural = false;
      const notes = group.notes.map((note) => {
        const midi = note.midi + shift;
        const { step, accidental } = gNote(midi);
        if (accidental === "sharp") sharp = true;
        if (accidental === "natural") natural = true;
        return { step, midi };
      });
      return { ...group, sharp, natural, notes };
    }),
  );
  return { name, key: COMMON_KEY, halves: converted };
}
export function pitches(score) {
  return score.halves.flatMap((h, i) => [
    ...(i ? [0] : []),
    ...h
      .filter((g) => !g.optional)
      .flatMap((g) => g.notes.map((n) => (g.recite ? -n.midi : n.midi))),
  ]);
}

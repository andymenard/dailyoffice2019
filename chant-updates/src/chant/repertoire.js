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
export const sets = {
  mixed: {
    default: "champneys",
    venite: "venite",
    tedeum: "te",
    benedictus: "ben",
    magnificat: "mag",
    nuncdimittis: "nunc",
    phoshilaron: "phos",
    dignuses: "te",
    benedictusesdomine: "te",
    gloriainexcelsis: "te",
    benedicite: "te",
    cantemusdomino: "mag",
    magnaetmirabilia: "mag",
    surgeilluminare: "ben",
    quaeritedominum: "nunc",
    kyriepantokrator: "nunc",
    paschanostrum: "venite",
  },
  1916: {
    default: "champneys",
    magnificat: "mag",
    nuncdimittis: "nunc",
    benedictus: "mag",
    tedeum: "mag",
  },
  1940: {
    default: "venite",
    tedeum: "te",
    benedictus: "ben",
    magnificat: "te",
    nuncdimittis: "ben",
    benedictusesdomine: "te",
    dignuses: "te",
  },
  1962: {
    default: "can6",
    nuncdimittis: "can2",
    benedictus: "can2",
    jubilate: "can2",
  },
  1979: {
    default: "II.1",
    magnificat: "VIII.1",
    benedictus: "IV.2",
    nuncdimittis: "IV.2",
    phoshilaron: "VIII.1",
  },
};
export function selection(id, options = {}) {
  const set = sets[options.book] || sets.mixed;
  const override = options.overrides?.[id];
  return Object.hasOwn(catalog, override) ? override : set[id] || set.default;
}
export const catalog = {
  venite: ["1940 · 609 Goodson", 0, "G !c B A", "A !d c c B c"],
  te: ["1940 · 613A Monk", -2, "B !D E F", "G !A B B A B"],
  ben: ["1940 · 640 Novello", 1, "G !B A G", "G !E c B A G"],
  mag: ["1916 · C30 Elvey", -2, "B !d c B", "G !A B B A B"],
  nunc: ["1916 · C54 Anonymous", -1, "F !A B c", "B !G F F E F"],
  champneys: ["1916 · C26 Champneys", 1, "B !G c A", "d !c A G F G"],
  phos: ["Sebaste · Stainer", -3, "G !A B G", "c !B E G F F"],
  can6: ["Canadian · VI", -1, "A !G A", "A !F G A G F"],
  can2: ["Canadian · II.1", -4, "A !B A", "A !G E F"],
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
};
export const psalmModes = Object.keys(catalog).slice(9);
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
export function pattern(id) {
  const [name, key, a, b] = catalog[id];
  const half = (s) =>
    s.split(" ").map((t, i) => ({
      recite: i === 0,
      cue: t.includes("!"),
      optional: t.includes("?"),
      natural: t.includes("n"),
      notes: [...t.replace(/[!?n]/g, "")].map((letter) => {
        const step = "CDEFGABcd".indexOf(letter),
          pitch = letter.toUpperCase();
        const delta = t.includes("n")
          ? 0
          : key > 0
            ? Number("FCG".slice(0, key).includes(pitch))
            : -Number("BEAD".slice(0, -key).includes(pitch));
        return {
          step,
          midi: [60, 62, 64, 65, 67, 69, 71, 72, 74][step] + delta,
        };
      }),
    }));
  return { name, key, halves: [half(a), half(b)] };
}
export function pitches(score) {
  return score.halves.flatMap((h, i) => [
    ...(i ? [0] : []),
    ...h
      .filter((g) => !g.optional)
      .flatMap((g) => g.notes.map((n) => (g.recite ? -n.midi : n.midi))),
  ]);
}

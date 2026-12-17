// Negative MIDI numbers are recitations. Zero divides phrases.
// Hopkins, Temple Church Choral Service Book, 2nd ed., pp. 43–47.
// Reduce to the minister and upper voice. Keep the first exchange on C
// even in the G version. The next three exchanges centre on G in print.
const ferial = {
  "pre1-leader": [-72],
  "pre1-book": [-72, 74, 74, 72],
  "pre2-leader": [64, -67, 69, -67],
  "pre2-book": [-67, 69, 67, -67],
  "pre3-leader": [-67],
  "pre3-book": [-67, 66, 67, -67, 0, 66, 67],
  "pre4-leader": [-67, 69],
  "pre4-book": [-67, 64, -62],
  "sal-leader": [-67],
  "sal-book": [-67],
  "sal-pray": [-67],
  amen: [66, 67],
};
const lord = [72, 72, 72, 72, 72, 69, 71];
const christ = Array(7).fill(72);
const merbeckeKyrie = [...lord, 0, ...christ, 0, ...lord];
const plainKyrie = [...christ, 0, ...christ, 0, ...christ];
const plain = "Monotone in C";
const hop = "Hopkins · 1869";
const mer = "Merbecke · 1550";
const historic = { ferial: hop, centred: "Hopkins · centred on C" };
export const responseGroups = [
  ["preces", "Opening Preces", { ...historic, plain }],
  ["sal", "Salutation and Let us pray", { merbecke: mer, ferial: hop, plain }],
  ["kyrie", "Kyrie", { merbecke: mer, plain }],
  ["suffrages", "Suffrages", { ...historic, plain }],
  ["hear", "O Lord, hear our prayer", { plain }],
  ["verses", "Other versicles and lesson responses", { plain }],
  ["dismiss", "Dismissal and Easter Alleluias", { plain }],
  ["grace", "The Grace", { plain }],
  ["amen", "Amen", { merbecke: mer, ...historic, plain }],
];
export function readResponses(saved) {
  const result = {};
  for (const [key, , choices] of responseGroups)
    if (typeof saved?.[key] === "string" && Object.hasOwn(choices, saved[key]))
      result[key] = saved[key];
  return result;
}
export function kyrieNotes(choice, fallback) {
  if (choice === "merbecke") return merbeckeKyrie;
  if (choice === "plain") return plainKyrie;
  return fallback;
}
function groupOf(id) {
  if (/^pre[1-4]-/.test(id)) return "preces";
  if (id === "merbecke") return "suffrages";
  if (id === "pray") return "hear";
  if (["rise", "fall"].includes(id)) return "verses";
  if (id.includes("easter")) return "dismiss";
  return id.split("-")[0];
}
export function setting(row, choices) {
  const id = row.score,
    group = groupOf(id);
  const choice = choices?.[group];
  if (
    !choice ||
    !responseGroups.some(
      ([key, , options]) => key === group && Object.hasOwn(options, choice),
    )
  )
    return;
  if (choice === "plain") return { notes: [-72], label: plain, ticks: [0] };
  if (choice === "merbecke") {
    if (id === "amen") return { notes: [69, 71], label: mer, ticks: [0] };
    if (id === "sal-pray") return { notes: [-72], label: mer, ticks: [0] };
    return { notes: [69, -72], label: mer, ticks: [1] };
  }
  // Extend the first petition and answer on p. 46 to the 2019 suffrages.
  const original =
    group === "suffrages"
      ? row.line_type === "leader_dialogue"
        ? [-67, 64, 66]
        : [-67, 67, 64]
      : ferial[id];
  if (!original) return;
  const lift = choice === "centred" && !id.startsWith("pre1") ? 5 : 0;
  const notes = original.map((n) => n + Math.sign(n) * lift);
  return {
    notes,
    label: historic[choice],
    ticks: notes.length === 1 || id === "amen" ? [0] : undefined,
  };
}

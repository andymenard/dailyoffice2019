// The short responses are written in C major (no key signature).
const RESPONSE_KEY = 0;
// Diatonic degrees of C major, counted from C4 in the staff steps used by Formula.
const DEGREES = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
const RAISED = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };
export function cNote(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  if (Object.hasOwn(DEGREES, pc))
    return { step: (octave - 4) * 7 + DEGREES[pc] };
  return { step: (octave - 4) * 7 + RAISED[pc], accidental: "sharp" };
}
// 10 drawing units per space. Inline dimensions survive booklet import.
export const unitsPerEm = 25;
export const staffWidth = (units) => units / unitsPerEm + "em";
// Convert the measured staff spaces of hand-pointed artwork to the same grid.
export const engravingWidths = {
  ben: 1422 / 2.625,
  te: 1422 / 2.625,
  venite: 1495 / 2.75,
  phos: 1495 / 2.75,
  mag: 1495 / 2.75,
  nunc: 1495 / 2.75,
  champneys: 1495 / 2.75,
  kyrie: 1422 / 2.625,
  repeat: 914 / 2.625,
};
// Cue indices count notes, excluding bars.
export const cues = {
  "pre1-book": [1],
  "pre2-leader": [1, 2],
  "pre2-book": [1],
  "pre3-book": [1, 4],
  "pre4-leader": [1],
  "pre4-book": [1],
  "sal-leader": [1],
  "hear-leader": [1],
  "hear-book": [1],
  pray: [],
  merbecke: [1],
  "dismiss-leader": [1],
  "dismiss-book": [0],
  "easter-call": [0, 2],
  "easter-reply": [0, 1],
  "call-easter": [1, 3],
  "reply-easter": [0, 4],
  grace: [1],
  "grace-leader": [1],
  rise: [1],
  fall: [1],
  simple: [1, 3],
};
export function responseScore(
  id,
  notes,
  name,
  ticks = cues[id] || [0],
  key = RESPONSE_KEY,
  harmony,
  // Indices of notes printed as whole notes (open heads, sung long).
  long = [],
  // Indices of notes followed by a barline within the phrase.
  barsAfter = [],
) {
  if (!notes) return;
  const halves = [[]];
  let index = 0;
  for (const pitch of notes) {
    if (!pitch) {
      halves.push([]);
      continue;
    }
    const group = {
      recite: pitch < 0,
      cue: ticks.includes(index),
      ...(long.includes(index) ? { long: true } : {}),
      ...(barsAfter.includes(index) ? { barAfter: true } : {}),
      notes: [pitch].flat().map((value) => {
        const midi = Math.abs(value);
        const { step, accidental } = cNote(midi);
        return {
          step,
          midi,
          ...(harmony?.[index] ? { harmony: harmony[index] } : {}),
          ...(accidental && !(key === 1 && midi % 12 === 6)
            ? { [accidental]: true }
            : {}),
        };
      }),
    };
    index++;
    halves.at(-1).push(group);
  }
  return { key, halves, name };
}
export function staffLayout({ halves, key }) {
  let left = 51 + Math.abs(key) * 10;
  const bars = [],
    groups = [];
  for (const [i, half] of halves.entries()) {
    if (i) {
      bars.push(left + 6);
      left += 12;
    }
    half.forEach((g, k) => {
      const w = g.recite
        ? 72
        : g.optional
          ? 34
          : Math.max(46, 18 * g.notes.length + 20);
      const x = left + w / 2;
      const notes = g.notes.map((n, j) => ({
        ...n,
        x: x + (j - (g.notes.length - 1) / 2) * 18,
        y: 76 - n.step * 5,
        open:
          Boolean(g.long) ||
          (k === half.length - 1 && j === g.notes.length - 1),
      }));
      const a = notes[0],
        b = notes.at(-1);
      const arc = `M${a.x} ${a.y + 7} Q${x} ${Math.max(...notes.map((n) => n.y)) + 21} ${b.x} ${b.y + 7}`;
      if (g.barAfter) notes.at(-1).barAfter = true;
      groups.push({ ...g, half: i, notes, x, arc });
      left += w;
      // A printed barline inside the phrase, as after “shall be”.
      if (g.barAfter && k < half.length - 1) {
        bars.push(left + 6);
        left += 12;
      }
    });
  }
  return { width: left + 12, bars, groups };
}

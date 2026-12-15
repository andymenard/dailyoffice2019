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
export function responseScore(id, notes, name) {
  if (!notes || Object.hasOwn(engravingWidths, id)) return;
  const key = /^(pre|sal|grace|amen|father|merbecke|unison)/.test(id) ? 1 : 0;
  const halves = [[]];
  let index = 0;
  for (const pitch of notes) {
    if (!pitch) {
      halves.push([]);
      continue;
    }
    const midi = Math.abs(pitch),
      step = [60, 62, 64, 65 + key, 67, 69, 71, 72, 74].indexOf(midi);
    halves
      .at(-1)
      .push({
        recite: pitch < 0,
        cue: (cues[id] || [0]).includes(index++),
        notes: [{ step, midi }],
      });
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
        open: k === half.length - 1 && j === g.notes.length - 1,
      }));
      const a = notes[0],
        b = notes.at(-1);
      const arc = `M${a.x} ${a.y + 7} Q${x} ${Math.max(...notes.map((n) => n.y)) + 21} ${b.x} ${b.y + 7}`;
      groups.push({ ...g, notes, x, arc });
      left += w;
    });
  }
  return { width: left + 12, bars, groups };
}

// Standard notation for SATB mode. Each staff's own notes and printed
// harmony (already moved to the common reciting note when that is on) are
// written out as ABC, with note values taken from the printed sources.
// The same events drive playback, so what is drawn is what is heard.
import { spelled } from "./repertoire";

const KEYS = {
  0: "C",
  1: "G",
  2: "D",
  3: "A",
  4: "E",
  5: "B",
  6: "F#",
  "-1": "F",
  "-2": "Bb",
  "-3": "Eb",
  "-4": "Ab",
  "-5": "Db",
  "-6": "Gb",
};
// Note values in quarter notes.
const BREVE = 8,
  WHOLE = 4,
  HALF = 2;

// Rhythms as printed, by setting name and staff. One entry per melody
// note. A number is its length; a list re-sings the note (two syllables on
// one pitch), with an optional chord for each repetition. "|" is a
// printed barline.
//
// Barnby · Canada 1938: The Book of Common Praise (1938), pp. 882–884,
// checked against the Embassy Singers’ engraving of the same responses.
export const printedRhythms = {
  "Barnby · Canada 1938": {
    // And our mouth shall show | forth thy | praise.
    "pre1-book": [BREVE, HALF, HALF, WHOLE],
    // O Lord, make | haste (dotted) | to | help | us.
    "pre2-book": [BREVE, 3, 1, { split: [HALF, HALF] }],
    // As it was … and ever | shall | be: | world without | end. | A- | men.
    "pre3-book": [
      BREVE,
      HALF,
      HALF,
      "|",
      { split: [WHOLE, WHOLE], chords: [null, "D4 A3 D3"] },
      WHOLE,
      WHOLE,
    ],
    // The Lord’s | Name (dotted) | be | praised.
    "pre4-book": [WHOLE, 3, { split: [1, WHOLE] }],
    amen: [WHOLE, WHOLE],
  },
};

// The default shape. An Anglican chant half of four or six notes is
// barred: reciting semibreve, then minims in pairs, ending on a semibreve.
// Responses recite on a breve and end on a semibreve.
function defaults(half, response) {
  const n = half.length;
  if (!response && n === 4) return { lengths: [4, 2, 2, 4], bars: [0, 2] };
  if (!response && n === 6)
    return { lengths: [4, 2, 2, 2, 2, 4], bars: [0, 2, 4] };
  return {
    lengths: half.map((group, i) =>
      group.recite ? (response ? BREVE : WHOLE) : i === n - 1 ? WHOLE : HALF,
    ),
    bars: [],
  };
}

function parseChord(text) {
  return text.split(" ").map((name) => {
    const [, letter, acc, octave] = /^([A-G])([#b]?)([2-5])$/.exec(name);
    const degree = "CDEFGAB".indexOf(letter);
    const step = (Number(octave) - 4) * 7 + degree;
    return {
      step,
      midi: spelled(step, 0) + (acc === "#" ? 1 : acc === "b" ? -1 : 0),
    };
  });
}

// Lay out one list of slots: every slot has a length and four voices, each a
// list of { step, midi, length } segments.
export function slots(drawing, id) {
  const response = Boolean(drawing.response);
  const printed = [],
    printedBars = new Set();
  for (const entry of printedRhythms[drawing.name]?.[id] || [])
    if (entry === "|") printedBars.add(printed.length - 1);
    else printed.push(entry);
  const out = [];
  let index = 0;
  drawing.halves.forEach((half, h) => {
    const { lengths, bars } = defaults(half, response);
    half.forEach((group, g) => {
      const groupLength = lengths[g];
      for (const note of group.notes) {
        const own = printed[index];
        const printedBar = printedBars.has(index);
        index++;
        let length = groupLength / group.notes.length;
        let parts = [{ length, chord: null }];
        if (typeof own === "number") parts = [{ length: own, chord: null }];
        else if (own?.split)
          parts = own.split.map((l, i) => ({
            length: l,
            chord: own.chords?.[i] ? parseChord(own.chords[i]) : null,
          }));
        parts.forEach((part, p) => {
          const harmony = part.chord || note.harmony || [];
          const voices = [note, ...harmony].map((voice) => {
            const moves = [voice, ...(voice.then || [])];
            return moves.map((m) => ({
              step: m.step,
              midi: m.midi,
              length: part.length / moves.length,
            }));
          });
          const last = p === parts.length - 1;
          out.push({
            length: part.length,
            voices,
            bar:
              last && group === half.at(-1) && note === group.notes.at(-1)
                ? h === drawing.halves.length - 1
                  ? "|]"
                  : response
                    ? "|"
                    : "||"
                : last &&
                    (printedBar ||
                      (note === group.notes.at(-1) && bars.includes(g)))
                  ? "|"
                  : "",
          });
        });
      }
    });
  });
  return out;
}

function duration(q) {
  if (q === 1) return "";
  if (Number.isInteger(q)) return String(q);
  if (Number.isInteger(q * 2)) return q * 2 + "/2";
  return q * 4 + "/4";
}
function pitchName(step, midi, key, bar) {
  const degree = ((step % 7) + 7) % 7;
  const octave = Math.floor(step / 7) + 4;
  const letter = "CDEFGAB"[degree];
  const natural = spelled(step, 0);
  const alter = midi - natural;
  const slot = letter + octave;
  const current = bar[slot] ?? spelled(step, key) - natural;
  let prefix = "";
  if (alter !== current) {
    prefix =
      alter === 0 ? "=" : alter > 0 ? "^".repeat(alter) : "_".repeat(-alter);
    bar[slot] = alter;
  }
  const name =
    octave >= 5
      ? letter.toLowerCase() + "'".repeat(octave - 5)
      : letter + ",".repeat(4 - octave);
  return prefix + name;
}

const VOICES = [
  ["S", "treble", "up"],
  ["A", "treble", "down"],
  ["T", "bass", "up"],
  ["B", "bass", "down"],
];
export function toAbc(drawing, id) {
  const list = slots(drawing, id);
  const key = drawing.key ?? 0;
  const lines = [
    "X:1",
    "M:none",
    "L:1/4",
    "%%score (S A) | (T B)",
    ...VOICES.map(([v, clef, stem]) => `V:${v} clef=${clef} stem=${stem}`),
    "K:" + (KEYS[key] || "C"),
  ];
  VOICES.forEach(([v], part) => {
    const tokens = [];
    let bar = {};
    let previous = null;
    for (const slot of list) {
      for (const [i, seg] of (slot.voices[part] || []).entries()) {
        // A voice that holds its pitch into a moving note is tied, as
        // printed (Medley’s tenor D into the passing C).
        if (
          i === 0 &&
          slot.voices[part].length > 1 &&
          previous &&
          previous.midi === seg.midi
        )
          tokens[tokens.length - 1] += "-";
        tokens.push(
          pitchName(seg.step, seg.midi, key, bar) + duration(seg.length),
        );
        previous = seg;
      }
      if (slot.bar) {
        tokens.push(slot.bar);
        bar = {};
      }
    }
    lines.push(`[V:${v}] ` + tokens.join(" "));
  });
  return lines.join("\n");
}

// Sounding events in seconds: every voice's notes, ties joined, and the
// soprano's note order for highlighting.
export function events(drawing, id, { quarter = 0.34, transpose = 0 } = {}) {
  const list = slots(drawing, id);
  const notes = [];
  const melody = [];
  for (let part = 0; part < 4; part++) {
    let t = 0;
    let held = null;
    for (const slot of list) {
      let s = t;
      for (const [i, seg] of (slot.voices[part] || []).entries()) {
        const tied =
          i === 0 &&
          slot.voices[part].length > 1 &&
          held &&
          held.midi === seg.midi + transpose;
        if (tied) held.duration += seg.length * quarter;
        else {
          held = {
            midi: seg.midi + transpose,
            start: s * quarter,
            duration: seg.length * quarter,
            part,
          };
          notes.push(held);
          if (part === 0) melody.push(held);
        }
        s += seg.length;
      }
      t += slot.length;
    }
  }
  notes.sort((a, b) => a.start - b.start || a.part - b.part);
  const end = Math.max(0, ...notes.map((n) => n.start + n.duration));
  return { notes, melody, end };
}

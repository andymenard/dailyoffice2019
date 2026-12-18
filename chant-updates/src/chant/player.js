import { strike as organStrike } from "./organ";
import { loadPiano, strike as pianoStrike } from "./piano";
// Sounding pitches. Canticle formulas sound in the key they are written in.
// The short responses are written in C major (no key signature). Negative
// values mark a recitation. The sample illustrates pitch, not the free
// rhythm of sung speech.
import { shallowRef } from "vue";
import { pattern, pitches } from "./repertoire";
import { musicPrefs } from "./settings";
const song = (id) => pitches(pattern(id, musicPrefs));
const pre = [
  [[-72], [-72, 74, 74, 72]],
  [
    [69, -72, 74, -72],
    [-72, 74, 72, -72],
  ],
  [[-72], [-72, 71, 72, -72, 0, 71, 72]],
  [
    [-72, 74],
    [-72, 69, -67],
  ],
];
const kyrie = [76, 74, 72, 72, 72, 71, 72];
export const tunes = {
  merbecke: [-72, 69, 71],
  rise: [-65, 67],
  fall: [-65, 62],
  "easter-call": [-69, 0, -69, 65, 69],
  "easter-reply": [-67, 0, 67, 64, 62, 60],
  "call-easter": [-69, 65, 69, 0, -69],
  "reply-easter": [67, 64, 62, 60, 0, -60],
  simple: [-65, 67, 0, -65, 62],
  father: [-69],
  unison: [-72],
  amen: [-72],
  pray: [69, 67, 69],
  "sal-pray": [-72],
  "grace-leader": [-72, 76, 74, 72],
  grace: [-72, 76, 74, 72],
  kyrie: [...kyrie, 0, 76, 77, 76, 74, 72, 74, 76, 0, ...kyrie],
};
function pair(id, [call, answer]) {
  tunes[id + "-book"] = answer;
  tunes[id + "-leader"] = call;
}
// Canticle formulas follow the common reciting note setting.
for (const id of ["mag", "nunc", "phos", "champneys", "venite", "te", "ben"])
  Object.defineProperty(tunes, id, {
    enumerable: true,
    get: () => song(id),
  });
pre.forEach((notes, i) => pair("pre" + (i + 1), notes));

pair("hear", [
  [-69, 67, 69],
  [-69, 67, 69],
]);
pair("sal", [[69, -72], [-72]]);
pair("dismiss", [
  [-69, 65, 69],
  [67, 64, 62, 60],
]);
import { chantPulse, phrase, sampleRate, sing } from "./localSinger";
import { targetFor } from "./noteMap";
export function normaliseInstrument(value) {
  return ["local", "piano"].includes(value) ? value : "organ";
}
export const instrument = shallowRef("organ");
try {
  const saved = localStorage.getItem("chantInstrument");
  instrument.value = normaliseInstrument(saved);
} catch {}
export function changeInstrument(value) {
  if (!["local", "organ", "piano"].includes(value)) return;
  stop();
  const next = normaliseInstrument(value);
  instrument.value = next;
  try {
    localStorage.setItem("chantInstrument", next);
  } catch {}
}
let generation = 0;
export const transpose = shallowRef(0);
try {
  const n = Number(localStorage.getItem("chantSemitones"));
  if (Number.isInteger(n) && Math.abs(n) <= 12) transpose.value = n;
} catch {}
export function changePitch(n) {
  stop();
  transpose.value = n;
  try {
    localStorage.setItem("chantSemitones", String(n));
  } catch {}
}
export const playing = shallowRef(null);
// The displayed word currently sounding: { id, start, end } in line content.
export const activeWord = shallowRef(null);
// The staff note currently sounding: { owner, group, note }.
export const activeNote = shallowRef(null);
let context,
  nodes = [],
  cueFrame = 0;
function clearHighlight() {
  if (cueFrame) cancelAnimationFrame(cueFrame);
  cueFrame = 0;
  activeWord.value = null;
  activeNote.value = null;
}
export function stop() {
  generation++;
  playing.value = null;
  clearHighlight();
  for (const osc of nodes) {
    osc.onended = null;
    osc.stop();
  }
  nodes = [];
}
function mapWord(line, word) {
  for (const span of line.rowSpans || []) {
    if (!span.id || word.end <= span.localStart || word.start >= span.localEnd)
      continue;
    const from = Math.max(word.start, span.localStart);
    const to = Math.min(word.end, span.localEnd);
    if (to <= from) continue;
    return {
      id: span.id,
      start: span.rowStart + from - span.localStart,
      end: span.rowStart + to - span.localStart,
    };
  }
  return null;
}
// Turn the words and their underlay into organ notes and word cues, using
// the same phrase timing as the on-device voice. Only a single written
// note shared by several syllables sustains across those boundaries.
export function buildPlan(lines, offset, pad) {
  const cues = [],
    noteCues = [],
    raw = [];
  let time = 0;
  const count = lines.length;
  for (const [index, line] of lines.entries()) {
    const events = phrase(line.text, line.notes, offset, line);
    let total = 0;
    let sounding = null,
      syllableAt = null;
    const noteStart = noteCues.length;
    for (const event of events) {
      const at = time + event.at;
      if (event.noteStart) {
        if (
          !sounding ||
          sounding.key !== event.noteKey ||
          sounding.midi !== event.midi
        ) {
          if (sounding)
            raw.push({
              midi: sounding.midi,
              start: sounding.start,
              end: at,
              ...(sounding.harmony ? { harmony: sounding.harmony } : {}),
              ...(sounding.passing ? { passing: sounding.passing } : {}),
            });
          const mapped =
            line.noteMap?.[event.source?.entry]?.[event.source?.note];
          const harmony =
            line.fourPart && mapped?.harmony?.length === 3
              ? mapped.harmony.map(
                  (pitch) => pitch.midi + event.midi - mapped.midi,
                )
              : undefined;
          // Passing notes, by voice: the later pitches sung within the note.
          const passing = harmony?.length
            ? mapped.harmony.map((pitch) =>
                pitch.then?.map((p) => p.midi + event.midi - mapped.midi),
              )
            : undefined;
          sounding = {
            key: event.noteKey,
            midi: event.midi,
            start: at,
            harmony,
            ...(passing?.some(Boolean) ? { passing } : {}),
          };
        }
        const noteTarget = targetFor(event.source, line.noteMap);
        if (noteTarget) noteCues.push({ time: at, target: noteTarget });
        syllableAt = at;
      }
      if (event.vowel) {
        if (!event.joined && event.word) {
          const target = mapWord(line, event.word);
          // Light the word when its syllable begins, with its note, not
          // at the vowel: “speed” and its A change together.
          if (target) cues.push({ time: syllableAt ?? at, ...target });
        }
      }
      // A breath: the note stops; the next note starts afresh.
      if (event.rest && sounding) {
        raw.push({
          midi: sounding.midi,
          start: sounding.start,
          end: at,
          ...(sounding.harmony ? { harmony: sounding.harmony } : {}),
          ...(sounding.passing ? { passing: sounding.passing } : {}),
        });
        sounding = null;
      }
      total += event.size;
    }
    const lineEnd = time + total / sampleRate;
    if (sounding)
      raw.push({
        midi: sounding.midi,
        start: sounding.start,
        end: lineEnd,
        ...(sounding.harmony ? { harmony: sounding.harmony } : {}),
        ...(sounding.passing ? { passing: sounding.passing } : {}),
      });
    if (noteCues.length > noteStart)
      noteCues.push({ time: lineEnd, target: null });
    time =
      lineEnd + pad / sampleRate + (index % 2 || count === 3 ? 0.32 : 0.11);
  }
  return { cues, notes: raw, noteCues, end: time };
}
function startCues(cues, end, token, base, noteCues = [], owner = null) {
  clearHighlight();
  if (!cues.length && !noteCues.length) return;
  let index = -1,
    noteIndex = -1;
  const stopAt = base + end;
  const tick = () => {
    if (token !== generation) return;
    const now = context.currentTime;
    if (now > stopAt) {
      activeWord.value = null;
      activeNote.value = null;
      cueFrame = 0;
      return;
    }
    while (index + 1 < cues.length && base + cues[index + 1].time <= now)
      index++;
    if (index >= 0) {
      const cue = cues[index],
        current = activeWord.value;
      if (
        !current ||
        current.id !== cue.id ||
        current.start !== cue.start ||
        current.end !== cue.end
      )
        activeWord.value = { id: cue.id, start: cue.start, end: cue.end };
    }
    while (
      noteIndex + 1 < noteCues.length &&
      base + noteCues[noteIndex + 1].time <= now
    )
      noteIndex++;
    if (noteIndex >= 0) {
      const target = noteCues[noteIndex].target,
        current = activeNote.value;
      if (!target) {
        if (current) activeNote.value = null;
      } else if (
        !current ||
        current.owner !== owner ||
        current.group !== target.group ||
        current.note !== target.note
      ) {
        activeNote.value = {
          owner,
          group: target.group,
          note: target.note,
        };
      }
    }
    cueFrame = requestAnimationFrame(tick);
  };
  cueFrame = requestAnimationFrame(tick);
}
// The selected keyboard sound, with any piano samples it needs loaded.
async function keyboard(pitches) {
  if (instrument.value !== "piano") return organStrike;
  await loadPiano(context, pitches.filter(Boolean).map(Math.abs));
  return pianoStrike;
}
// `octave` moves every instrument, the on-device voice included: -12 for an
// officiant's line, printed in treble clef an octave above where it sounds.
export async function preview(
  id,
  owner,
  melody = tunes[id],
  localLines,
  { octave = 0 } = {},
) {
  const wasPlaying = playing.value === owner;
  stop();
  if (wasPlaying) return;
  const token = generation;
  playing.value = owner;
  try {
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    const offset = transpose.value;
    if (localLines?.length) {
      if (instrument.value === "local") {
        await context.resume();
        if (token !== generation) return;
        const base = context.currentTime + 0.07;
        const plan = buildPlan(localLines, offset + 12 + octave, 1600);
        startCues(plan.cues, plan.end, token, base, plan.noteCues, owner);
        sing(
          context,
          localLines,
          offset + octave,
          nodes,
          () => token === generation,
          () => {
            if (token === generation) {
              playing.value = null;
              clearHighlight();
            }
          },
          base,
        );
        return;
      }
      // Organ or piano: follow the written note onsets and pointed syllables.
      const plan = buildPlan(localLines, offset + 12 + octave, 1600);
      if (plan.notes.length) {
        const strike = await keyboard(
          plan.notes.flatMap((note) => [note.midi, ...(note.harmony || [])]),
        );
        if (token !== generation) return;
        await context.resume();
        if (token !== generation) return;
        const base = context.currentTime + 0.06;
        for (const [i, note] of plan.notes.entries()) {
          const chord = [note.midi, ...(note.harmony || [])];
          const next = plan.notes[i + 1];
          const following = next ? [next.midi, ...(next.harmony || [])] : [];
          for (const [part, midi] of chord.entries()) {
            if (!midi) continue;
            // A voice with passing notes divides the note evenly.
            const moves = part && note.passing?.[part - 1];
            if (moves?.length) {
              const share = (note.end - note.start) / (moves.length + 1);
              [midi, ...moves].forEach((pitch, n) =>
                nodes.push(
                  strike(
                    context,
                    context.destination,
                    Math.abs(pitch),
                    base + note.start + n * share,
                    share,
                    n === moves.length &&
                      following[part] === pitch &&
                      Math.abs(next.start - note.end) < 1e-6,
                    0.6,
                  ),
                ),
              );
              continue;
            }
            nodes.push(
              strike(
                context,
                context.destination,
                Math.abs(midi),
                base + note.start,
                note.end - note.start,
                following[part] === midi &&
                  Math.abs(next.start - note.end) < 1e-6,
                chord.length === 4 ? 0.6 : 1,
              ),
            );
          }
        }
        if (nodes.length) {
          nodes.at(-1).onended = () => {
            if (token === generation) {
              playing.value = null;
              clearHighlight();
              nodes = [];
            }
          };
          startCues(plan.cues, plan.end, token, base, plan.noteCues, owner);
          return;
        }
      }
    }
    // Fallback for a melody without syllable data: play its notes in order.
    const notes = melody.map(
      (n) => Math.sign(n) * (Math.abs(n) + offset + octave),
    );
    const strike = await keyboard(notes.filter(Boolean).map(Math.abs));
    if (token !== generation) return;
    await context.resume();
    if (token !== generation) return;
    const base = context.currentTime + 0.08;
    let t = base;
    const raw = [];
    notes.forEach((note, i) => {
      if (!note) {
        t += 0.28;
        return;
      }
      const length =
        note < 0 ? 1.05 : !notes[i + 1] ? 2 * chantPulse : chantPulse;
      raw.push({ midi: Math.abs(note), start: t, end: t + length });
      t += length;
    });
    for (const [i, note] of raw.entries())
      nodes.push(
        strike(
          context,
          context.destination,
          note.midi,
          note.start,
          note.end - note.start,
          raw[i + 1]?.midi === note.midi &&
            Math.abs(raw[i + 1].start - note.end) < 1e-6,
        ),
      );
    if (!nodes.length) {
      if (token === generation) playing.value = null;
      return;
    }
    nodes.at(-1).onended = () => {
      if (token === generation) {
        playing.value = null;
        clearHighlight();
        nodes = [];
      }
    };
  } catch (e) {
    if (token !== generation) return;
    stop();
    throw e;
  }
}

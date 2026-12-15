import { loadPiano, strike } from "./piano";
// Sounding pitches in the unison booklets. Negative values mark a recitation.
// The sample illustrates pitch, not the free rhythm of sung speech.
import { shallowRef } from "vue";
const pre = [
  [[-67], [-67, 69, 69, 67]],
  [
    [64, -67, 69, -67],
    [-67, 69, 67, -67],
  ],
  [[-67], [-67, 66, 67, -67, 0, 66, 67]],
  [
    [-67, 69],
    [-67, 64, -62],
  ],
];
const kyrie = [71, 69, 67, 67, 67, 66, 67];
export const tunes = {
  merbecke: [-67, 64, 66],
  mag: [-70, 74, 72, 70, 0, -67, 69, 70, 70, 69, 70],
  nunc: [-65, 69, 70, 72, 0, -70, 67, 65, 65, 64, 65],
  phos: [-67, 68, 70, 67, 0, -72, 70, 63, 67, 65, 65],
  champneys: [-71, 67, 72, 69, 0, -74, 72, 69, 67, 66, 67],
  rise: [-65, 67],
  fall: [-65, 62],
  "easter-call": [-69, 0, -69, 65, 69],
  "easter-reply": [-67, 0, 67, 64, 62, 60],
  "call-easter": [-69, 65, 69, 0, -69],
  "reply-easter": [67, 64, 62, 60, 0, -60],
  simple: [-65, 67, 0, -65, 62],
  venite: [-67, 72, 71, 69, 0, -69, 74, 72, 72, 71, 72],
  te: [-70, 62, 63, 65, 0, -67, 69, 70, 70, 69, 70],
  ben: [-67, 71, 69, 67, 0, -67, 64, 72, 71, 69, 67],
  father: [-64],
  unison: [-67],
  amen: [-67],
  pray: [69, 67, 69],
  "sal-pray": [-67],
  "grace-leader": [-67, 71, 69, 67],
  grace: [-67, 71, 69, 67],
  kyrie: [...kyrie, 0, 71, 72, 71, 69, 67, 69, 71, 0, ...kyrie],
};
function pair(id, [call, answer]) {
  tunes[id + "-book"] = answer;
  tunes[id + "-leader"] = call;
}
pre.forEach((notes, i) => pair("pre" + (i + 1), notes));

pair("hear", [
  [-69, 67, 69],
  [-69, 67, 69],
]);
pair("sal", [[64, -67], [-67]]);
pair("dismiss", [
  [-69, 65, 69],
  [67, 64, 62, 60],
]);
import { kyrieTrack, plan, loadVoice } from "./cantor";
import { sing } from "./localSinger";
import { sampled } from "./sampled";
const choices = ["piano", "voice", "both", "local", "sampled"];
export const instrument = shallowRef("piano");
try {
  const value = localStorage.getItem("chantInstrument");
  if (choices.includes(value)) instrument.value = value;
} catch {}
export function changeInstrument(value) {
  if (!choices.includes(value)) return;
  stop();
  instrument.value = value;
  try {
    localStorage.setItem("chantInstrument", value);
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
let context,
  nodes = [];
export function stop() {
  generation++;
  playing.value = null;
  for (const osc of nodes) {
    osc.onended = null;
    osc.stop();
  }
  nodes = [];
}
export async function preview(
  id,
  owner,
  melody = tunes[id],
  track = id === "kyrie" ? kyrieTrack : null,
  localLines,
) {
  const wasPlaying = playing.value === owner;
  stop();
  if (wasPlaying) return;
  const token = generation;
  playing.value = owner;
  try {
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    const offset = transpose.value;
    if (
      localLines?.length &&
      (instrument.value === "sampled" ||
        (!track?.length && ["voice", "both"].includes(instrument.value)))
    ) {
      await context.resume();
      if (token !== generation) return;
      await sampled(
        context,
        localLines,
        offset,
        nodes,
        () => token === generation,
        () => {
          if (token === generation) stop();
        },
        id === "kyrie",
        instrument.value === "both",
      );
      return;
    }
    if (instrument.value === "local" && localLines?.length) {
      await context.resume();
      if (token !== generation) return;
      sing(
        context,
        localLines,
        offset,
        nodes,
        () => token === generation,
        () => {
          playing.value = null;
        },
      );
      return;
    }
    const sung =
      track?.length && ["both", "voice"].includes(instrument.value)
        ? plan(track, offset)
        : null;
    const accompany = instrument.value === "both";
    const notes = sung
      ? []
      : melody.map((n) => Math.sign(n) * (Math.abs(n) + offset));
    const [_, buffer] = await Promise.all([
      context.resume(),
      sung ? loadVoice(context) : null,
      sung
        ? accompany
          ? loadPiano(
              context,
              sung.flatMap((p) => p.notes.map((n) => n.midi)),
            )
          : null
        : loadPiano(context, notes.filter(Boolean).map(Math.abs)),
    ]);
    if (token !== generation) return;
    let t = context.currentTime + 0.08;
    if (sung) {
      const backing = context.createGain();
      backing.gain.value = 0.24;
      backing.connect(context.destination);
      for (const part of sung) {
        if (accompany)
          for (const note of part.notes)
            nodes.push(
              strike(context, backing, note.midi, t + note.at, note.duration),
            );
        const vocal = context.createBufferSource();
        vocal.buffer = buffer;
        vocal.playbackRate.value = part.rate;
        vocal.connect(context.destination);
        vocal.start(t + part.at, part.start, part.duration);
        nodes.push(vocal);
      }
    }
    notes.forEach((note, i) => {
      if (!note) {
        t += 0.28;
        return;
      }
      const length = note < 0 ? 1.05 : !notes[i + 1] ? 0.72 : 0.42;
      nodes.push(
        strike(context, context.destination, Math.abs(note), t, length),
      );
      t += length;
    });
    nodes.at(-1).onended = () => {
      if (token === generation) {
        playing.value = null;
        nodes = [];
      }
    };
  } catch (e) {
    if (token !== generation) return;
    stop();
    throw e;
  }
}

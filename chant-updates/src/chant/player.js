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
const suffrages = [
  [
    [-67, 64, 66],
    [-67, 67, 64],
  ],
  [
    [-67, 64, 66],
    [-67, 64, 66],
  ],
  [
    [-67, 67, 64, 64],
    [-67, 67, 64],
  ],
  [
    [-67, 67, 64],
    [-67, 67, 64, 64],
  ],
  [
    [-67, 64, 66],
    [-67, 67, 64],
  ],
  [
    [-67, 64, 66],
    [-67, 67, 64],
  ],
  [
    [-67, 67, 64, 66],
    [-67, 64, 66],
  ],
];
const kyrie = [71, 69, 67, 67, 67, 66, 67];
export const tunes = {
  simple: [-65, 67, 0, -65, 62],
  venite: [-67, 72, 71, 69, 0, -69, 74, 72, 71, 72],
  te: [-70, 62, 63, 65, 0, -67, 69, 70, 70, 69, 70],
  ben: [-67, 71, 69, 67, 0, -67, 64, 72, 71, 69, 67],
  father: [-64],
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
suffrages.forEach((notes, i) => pair("suf" + i, notes));
pair("hear", [
  [-69, 67, 69],
  [-69, 67, 69],
]);
pair("sal", [[64, -67], [-67]]);
pair("dismiss", [
  [-69, 65, 69],
  [67, 64, 62, 60],
]);
export const playing = shallowRef(null);
let context,
  nodes = [];
export function stop() {
  playing.value = null;
  for (const osc of nodes) {
    osc.onended = null;
    osc.stop();
  }
  nodes = [];
}
export async function preview(id, owner) {
  const wasPlaying = playing.value === owner;
  stop();
  if (wasPlaying) return;
  playing.value = owner;
  try {
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    await Promise.all([
      context.resume(),
      loadPiano(context, tunes[id].filter(Boolean).map(Math.abs)),
    ]);
    if (playing.value !== owner) return;
    let t = context.currentTime + 0.04;
    const notes = tunes[id];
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
      if (playing.value === owner) {
        playing.value = null;
        nodes = [];
      }
    };
  } catch (e) {
    stop();
    throw e;
  }
}

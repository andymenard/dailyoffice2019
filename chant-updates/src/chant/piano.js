// Salamander Grand Piano v3 by Alexander Holm (CC BY 3.0). See piano/CREDITS.txt.
const assets = import.meta.glob("./piano/*.mp3", {
  eager: true,
  import: "default",
});
const roots = [
  "A2",
  "C3",
  "Ds3",
  "Fs3",
  "A3",
  "C4",
  "Ds4",
  "Fs4",
  "A4",
  "C5",
  "Ds5",
];
const bank = new WeakMap();
export function keyFor(midi) {
  const i = Math.min(
    roots.length - 1,
    Math.max(0, Math.round((midi - 45) / 3)),
  );
  return { name: roots[i], rate: 2 ** ((midi - 45 - 3 * i) / 12) };
}
export async function loadPiano(context, pitches) {
  if (!bank.has(context)) bank.set(context, new Map());
  const cache = bank.get(context);
  await Promise.all(
    [...new Set(pitches.map((m) => keyFor(m).name))].map(async (name) => {
      if (!cache.has(name)) {
        const url = assets["./piano/" + name + ".mp3"];
        const pending = fetch(url)
          .then((r) => r.arrayBuffer())
          .then((b) => context.decodeAudioData(b));
        cache.set(name, pending);
      }
      try {
        cache.set(name, await cache.get(name));
      } catch (err) {
        cache.delete(name);
        throw err;
      }
    }),
  );
}
// Same arguments as the organ; a piano always restrikes, so the
// rearticulation flag has no effect. Chords play each part more softly.
export function strike(
  context,
  output,
  midi,
  at,
  duration,
  rearticulate = false,
  level = 1,
) {
  const { name, rate } = keyFor(midi);
  const voice = context.createBufferSource(),
    volume = context.createGain();
  voice.buffer = bank.get(context).get(name);
  voice.playbackRate.value = rate;
  const release = at + Math.max(0.05, duration - 0.035);
  volume.gain.setValueAtTime(0.85 * level, at);
  volume.gain.setValueAtTime(0.85 * level, release);
  volume.gain.exponentialRampToValueAtTime(0.0001, release + 0.18);
  voice.connect(volume).connect(output);
  voice.start(at);
  voice.stop(release + 0.19);
  return voice;
}

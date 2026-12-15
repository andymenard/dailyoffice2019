import { clips, tracks } from "./cantor.json";
export const kyrieTrack = tracks.kyrie;
export function veniteTrack(parts, manual) {
  if (![14, 22].includes(parts.length)) return;
  const words = parts.map((part) =>
    part
      .map((l) => l.content)
      .join("")
      .toLowerCase()
      .replace(/[^a-z]/g, ""),
  );
  for (const version of [tracks.contemporary, tracks.traditional]) {
    const keys = version.slice(0, words.length);
    if (!manual) keys[0] = tracks.traditional[0];
    if (keys.every((key, i) => key.replace("_held", "") === words[i]))
      return keys;
  }
}
export function plan(track, offset) {
  const rate = 2 ** (offset / 12);
  let time = 0;
  return track.map((key, i) => {
    const [start, duration, events] = clips[key];
    const at = time;
    time += (duration + (track.length === 3 || i % 2 ? 0.3 : 0.08)) / rate;
    return {
      at,
      start,
      duration,
      rate,
      notes: events.map(([onset, n], j) => ({
        at: at + onset / rate,
        midi: n + 12 + offset,
        duration:
          Math.min(0.65, (events[j + 1]?.[0] ?? duration) - onset) / rate,
      })),
    };
  });
}
let pending;
export function loadVoice(context) {
  return (pending ||= fetch(import.meta.env.BASE_URL + "cantor/practice.mp3")
    .then((r) => {
      if (!r.ok) throw Error("Cannot load cantor");
      return r.arrayBuffer();
    })
    .then((bytes) => context.decodeAudioData(bytes))
    .catch((e) => {
      pending = null;
      throw e;
    }));
}

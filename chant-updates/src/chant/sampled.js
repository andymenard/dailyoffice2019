const sr = 22050;
function kyrie(bank, which, shift) {
  const { data, centers } = bank[which],
    x = new Int16Array(
      Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
    );
  const notes = which
    ? [59, 60, 59, 57, 55, 57, 59]
    : [59, 57, 55, 55, 55, 54, 55];
  let extra = 0,
    anchors = [[0, 0]],
    starts = [];
  centers.forEach(([start, mid, end], i) => {
    const a = mid - 0.023,
      b = mid + 0.023;
    starts.push(start + extra - 0.026);
    anchors.push([a + extra, a]);
    extra += [0.445, 0.185, 0.305, 0.134, 0.13, 0.22, 0.44][i];
    anchors.push([b + extra, b]);
  });
  anchors.push([x.length / sr + extra, x.length / sr]);
  const y = new Float32Array(Math.ceil((x.length / sr + extra) * sr));
  let p = 1,
    j = 0;
  for (let dst = 0; dst < y.length;) {
    const t = dst / sr;
    while (p < anchors.length - 1 && t > anchors[p][0]) p++;
    while (j < 6 && t > starts[j + 1]) j++;
    const [a, b] = anchors[p - 1],
      [c, d] = anchors[p];
    const src = Math.round((b + ((t - a) * (d - b)) / (c - a)) * 147) * 150;
    const age = Math.max(0, t - starts[j]);
    let tone =
      notes[j] +
      shift +
      ((notes[j - 1] ?? notes[j]) - notes[j] - 0.15) * Math.exp(-age * 42) +
      0.075 * Math.sin(31 * t) * Math.min(1, age * 4);
    const step = sr / (440 * 2 ** ((tone - 69) / 12));
    for (let k = -Math.floor(step); k < step; k++) {
      let n = Math.round(dst) + k;
      if (n >= 0 && n < y.length)
        y[n] +=
          ((x[src + k] || 0) / 32768) *
          (0.5 + 0.5 * Math.cos((Math.PI * k) / step));
    }
    dst += step;
  }
  return room(y.slice(3900, -3200));
}
import index from "./voiceIndex.json";
import { align, wordsOf } from "./alignment";
import { phrase, render, sampleRate } from "./localSinger";
import { loadOrgan, strike } from "./organ";
const cache = new Map();
let decoder;
async function load(id) {
  if (cache.has(id)) {
    const r = cache.get(id);
    cache.delete(id);
    cache.set(id, r);
    return r;
  }
  const url =
    import.meta.env.BASE_URL +
    "voice/" +
    (id === "kyrie" ? "kyrie.json" : id + ".mp3");
  const request = (async () => {
    let store;
    try {
      store = await caches.open("office-samples-v1");
    } catch {}
    let response = await store?.match(url);
    if (!response) {
      response = await fetch(url);
      if (!response.ok) throw Error("sample unavailable");
      if (store) store.put(url, response.clone()).catch(() => {});
    }
    if (id === "kyrie") return response.json();
    decoder ||= new (
      window.OfflineAudioContext || window.webkitOfflineAudioContext
    )(1, 1, sr);
    return (
      await decoder.decodeAudioData(await response.arrayBuffer())
    ).getChannelData(0);
  })();
  cache.set(id, request);
  if (cache.size > 4) cache.delete(cache.keys().next().value);
  try {
    return await request;
  } catch (e) {
    cache.delete(id);
    throw e;
  }
}
function room(y) {
  for (const delay of [751, 1097, 1399, 1949]) {
    const echo = new Float32Array(delay);
    for (let i = 0; i < y.length; i++) {
      let j = i % delay,
        prev = echo[j];
      echo[j] = y[i] + 0.56 * prev;
      y[i] += 0.062 * prev;
    }
  }
  return y;
}
export function planWords(line) {
  const words = wordsOf(line.text);
  const spans = words.map((w) => (Object.hasOwn(index, w) ? index[w] : null));
  if (!words.length || spans.includes(null)) return null;
  const groups = align(
    line.notes,
    spans.reduce((n, s) => n + s.length - 3, 0),
  );
  return spans.map(([id, start, size, ...centers]) => ({
    id,
    start,
    size,
    centers,
    tones: groups.splice(0, centers.length),
  }));
}
// Add overlapping windows of pitch-normalized speech. Only vowel cores
// lengthen, leaving consonants and the resonant frequencies in place.
export function wordSound(x, word, last, shift, attacks = []) {
  const { centers, tones } = word;
  const anchors = [[0, 0]],
    changes = [];
  let extra = 0;
  centers.forEach((mid, i) => {
    const group = tones[i];
    const left = Math.max(anchors.at(-1)[1] + 1, mid - 410);
    const right = Math.max(left + 1, Math.min(x.length - 1, mid + 410));
    anchors.push([left + extra, left]);
    for (const note of group) {
      changes.push([left + extra - 500, note - 12 + shift]);
      extra += Math.round(
        sr *
          (last && i === centers.length - 1
            ? 0.285
            : group.length > 1
              ? 0.14
              : 0.083),
      );
    }
    anchors.push([right + extra, right]);
  });
  anchors.push([x.length + extra, x.length]);
  for (const [t, midi] of changes)
    attacks.push({ onset: Math.max(0, t / 1.17 / sr), midi: midi + 12 });
  const y = new Float32Array(((x.length + extra) / 1.17) | 0);
  let p = 1,
    j = 0;
  for (let dst = 0; dst < y.length;) {
    const t = dst * 1.17;
    while (p < anchors.length - 1 && t > anchors[p][0]) p++;
    while (j < changes.length - 1 && t >= changes[j + 1][0]) j++;
    const [a, b] = anchors[p - 1],
      [c, d] = anchors[p];
    const src = Math.round((b + ((t - a) * (d - b)) / (c - a)) / 150) * 150;
    const age = Math.max(0, (t - changes[j][0]) / sr);
    const tone =
      changes[j][1] -
      0.09 * Math.exp(-age * 30) +
      0.057 * Math.sin(31 * age) * Math.min(1, age * 4);
    const step = sr / (440 * 2 ** ((tone - 69) / 12));
    for (let k = -Math.floor(step); k < step; k++) {
      const n = Math.round(dst) + k;
      if (n >= 0 && n < y.length)
        y[n] +=
          (x[src + k] || 0) * (0.5 + 0.5 * Math.cos((Math.PI * k) / step));
    }
    dst += step;
  }
  return y;
}
async function synth(line, i, shift, isKyrie) {
  const plan = planWords(line);
  try {
    if (isKyrie)
      return { samples: kyrie(await load("kyrie"), i % 2, shift), rate: sr };
    if (plan) {
      const hits = plan.map(() => []);
      const chunks = await Promise.all(
        plan.map(async (w, k) => {
          const bank = await load(w.id);
          return wordSound(
            bank.subarray(w.start, w.start + w.size),
            w,
            k === plan.length - 1,
            shift,
            hits[k],
          );
        }),
      );
      const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 4500));
      let at = 0;
      const attacks = [];
      for (const [i, chunk] of chunks.entries()) {
        for (const hit of hits[i])
          attacks.push({ ...hit, onset: hit.onset + at / sr });
        out.set(chunk, at);
        at += chunk.length;
      }
      return { samples: room(out), rate: sr, attacks };
    }
  } catch {
    /* Offline, unsupported decoder or missing bank. */
  }
  return {
    samples: render(phrase(line.text, line.notes, shift)),
    rate: sampleRate,
  };
}
export async function sampled(
  context,
  lines,
  offset,
  nodes,
  active,
  done,
  isKyrie,
  withOrgan,
) {
  let next = 0,
    time = 0;
  async function schedule() {
    if (!active() || next >= lines.length) return;
    const i = next++,
      line = lines[i];
    const melody = line.notes.flat().map((n) => Math.abs(n) + offset);
    const [{ samples, rate, attacks }] = await Promise.all([
      synth(line, i, offset, isKyrie),
      withOrgan ? loadOrgan(context, melody) : null,
    ]);
    if (!active()) return;
    const buffer = context.createBuffer(1, samples.length, rate);
    buffer.copyToChannel(samples, 0);
    const src = context.createBufferSource();
    src.buffer = buffer;
    src.connect(context.destination);
    const layer = [];
    src.onended = () => {
      if (!active()) return;
      for (const n of [src, ...layer]) nodes.splice(nodes.indexOf(n), 1);
      if (i === lines.length - 1) done();
      else enqueue().catch(done);
    };
    time = Math.max(time, context.currentTime + 0.035);
    if (withOrgan) {
      const gain = context.createGain();
      gain.gain.value = 0.18;
      gain.connect(context.destination);
      const beat = Math.min(0.4, buffer.duration / melody.length);
      if (attacks)
        attacks.forEach(({ onset, midi }, j) => {
          if (midi === attacks[j - 1]?.midi && j < attacks.length - 1) return;
          layer.push(
            strike(
              context,
              gain,
              midi,
              time + onset,
              Math.min(0.5, (attacks[j + 1]?.onset ?? buffer.duration) - onset),
            ),
          );
        });
      else
        melody.forEach((n, j) =>
          layer.push(
            strike(
              context,
              gain,
              n,
              time + (j ? buffer.duration - (melody.length - j) * beat : 0),
              beat,
            ),
          ),
        );
    }
    src.start(time);
    nodes.push(src, ...layer);
    time += buffer.duration + (isKyrie ? 0.32 : i % 2 ? 0.19 : 0.07);
  }
  let pending = Promise.resolve();
  function enqueue() {
    return (pending = pending.then(schedule));
  }
  await enqueue();
  await enqueue();
}

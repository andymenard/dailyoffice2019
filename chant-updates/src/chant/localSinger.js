// English source-filter voice. The pronunciation table contains no audio.
import lexicon from "./phones.json" with { type: "json" };
export const sampleRate = 16000;
// First three resonances (Hz), following the movement of the vowel.
const formants = {
  i: [285, 2260, 3020],
  ɪ: [395, 1950, 2640],
  ɛ: [545, 1840, 2490],
  æ: [685, 1710, 2440],
  ɑ: [730, 1080, 2440],
  ɔ: [535, 835, 2390],
  ʊ: [430, 1095, 2320],
  u: [305, 885, 2230],
  ʌ: [625, 1260, 2370],
  ə: [485, 1470, 2480],
  ɚ: [465, 1330, 1660],
  e: [445, 2010, 2640],
  o: [450, 815, 2300],
  l: [360, 1050, 2700],
  r: [370, 1260, 1600],
  j: [275, 2210, 3060],
  w: [280, 745, 2210],
  m: [250, 1040, 2150],
  n: [270, 1670, 2500],
  ŋ: [290, 1940, 2360],
  b: [225, 840, 2200],
  d: [235, 1710, 2650],
  g: [225, 1890, 2350],
};
const glides = { Y: "ɑɪ", W: "ɑʊ", E: "eɪ", O: "oʊ", J: "ɔɪ" };
const vowel = (c) => "iɪɛæɑɔʊuʌəɚYWEJO".includes(c);
import { align, alignDetailed, wordsOf } from "./alignment";
function phones(text) {
  return wordsOf(text)
    .map((word) => {
      if (word === "power" || word === "powers")
        return word === "power" ? "pWɚ" : "pWɚz";
      const seq = Object.hasOwn(lexicon, word) ? lexicon[word] : null;
      if (!seq) {
        const approx = word
          .replace(/sh/g, "ʃ")
          .replace(/th/g, "θ")
          .replace(/ch/g, "tʃ")
          .replace(/[cq]/g, "k")
          .replace(/x/g, "ks")
          .replace(/a/g, "æ")
          .replace(/e/g, "ɛ")
          .replace(/[iy]/g, "ɪ")
          .replace(/o/g, "ɑ")
          .replace(/u/g, "ʌ");
        return [...approx].some(vowel) ? approx : approx + "ə";
      }
      return seq
        .replaceAll("ʔn̩", "tən")
        .replaceAll("ʲ", "")
        .replaceAll("ɐ", "ə");
    })
    .join(" ");
}
// Resolve text offsets one word at a time so an extra vowel can never
// move an accent to a different word. Count from the end for suffixes.
export function underlay({ text, notes, anchors = [], pins = [] }) {
  const tokens = phones(text).split(" ");
  const spans = [...text.matchAll(/[a-zᴏʀᴅ]+(?:[’'][a-zᴏʀᴅ]+)?/gi)];
  const targets = anchors.length ? anchors : pins;
  let count = 0;
  const emphasis = new Set(),
    points = [],
    syllables = [];
  for (const [i, m] of spans.entries()) {
    const here = targets.filter(
      (t) => t.at >= m.index && t.at < m.index + m[0].length,
    );
    const inside = here.filter((t) => t.at > m.index);
    let n = [...tokens[i]].filter(vowel).length;
    // A contracted pronunciation may need an extra syllable (pow-er).
    while (n < inside.length + 1) {
      tokens[i] = tokens[i].replace(/([^iɪɛæɑɔʊuʌəɚYWEJO]*)$/, "ə$1");
      n++;
    }
    for (const t of here) {
      const k =
        t.at === m.index
          ? count
          : count + n - inside.length + inside.indexOf(t);
      if (t.accent || t.note !== undefined) emphasis.add(k);
      points.push({ ...t, k });
    }
    for (let s = 0; s < n; s++)
      syllables.push({
        start: m.index,
        end: m.index + m[0].length,
        word: i,
      });
    count += n;
  }
  let groups = [],
    groupSources = [];
  if (anchors.length) {
    let cur = [Math.abs(notes.flat()[0])],
      curSources = [{ entry: 0, note: 0 }],
      j = 0;
    for (let k = 0; k < count; k++) {
      if (points[j]?.k === k) {
        const point = points[j++];
        cur = point.group;
        const entry = point.source ?? 0;
        curSources = cur.map((_, note) => ({ entry, note }));
      }
      groups.push(cur);
      groupSources.push(curSources);
    }
  } else if (points.length) {
    let k = 0,
      n = 0;
    for (const target of [...points, { k: count, note: notes.length }]) {
      if (target.k > k) {
        const slice = notes.slice(n, target.note);
        const segment = slice.length ? slice : [notes[Math.max(0, n - 1)]];
        const offset = slice.length ? n : Math.max(0, n - 1);
        const result = alignDetailed(segment, target.k - k, offset);
        groups.push(...result.groups);
        groupSources.push(...result.sources);
      }
      k = target.k;
      n = target.note;
    }
  } else {
    const result = alignDetailed(notes, count, 0);
    groups = result.groups;
    groupSources = result.sources;
  }
  return { seq: tokens.join(" "), groups, emphasis, syllables, groupSources };
}
// A filled head is one pulse and a hollow final head is two. The reciting
// block accommodates the speech rhythm; parentheses allow extra syllables.
export const chantPulse = 0.36;
// Sung notes are broader than the spoken recitation: a cadence note takes
// about a minim's weight, and a long (open) note, such as the last of a
// phrase, is held twice that, as a choir would.
export const CADENCE = 1.5;
export const HELD = 3;
// A sung note before a printed barline, or before a comma, colon or
// semicolon where a new recitation follows, is held a little, then the
// singer breathes before going on (“shall be, | world without end”).
export const BAR = 2.25;
export const BREATH = 0.25;
const consonantLength = (c) =>
  c === " "
    ? 0.033
    : "pbtdkg".includes(c)
      ? 0.072
      : "sʃzʒ".includes(c)
        ? 0.112
        : "rwj".includes(c)
          ? 0.073
          : 0.084;

export function phrase(text, notes, offset = 0, pointing = {}) {
  const { seq, groups, emphasis, syllables, groupSources } = underlay({
    ...pointing,
    text,
    notes,
  });
  const chunks = [];
  for (const word of seq.split(" ")) {
    let prefix = chunks.length ? [" "] : [];
    let last;
    for (const c of word) {
      if (!vowel(c)) {
        prefix.push(c);
        continue;
      }
      last = { prefix, vowel: c, suffix: [] };
      chunks.push(last);
      prefix = [];
    }
    if (last) last.suffix = prefix;
  }
  const aliases = new Map();
  notes.forEach((note, index) => {
    if (Array.isArray(note) && !aliases.has(note)) aliases.set(note, index);
  });
  const written = groups.map((group, k) =>
    group.map((midi, j) => {
      const source = groupSources[k]?.[j] || { entry: k, note: j };
      const mapped = pointing.noteMap?.[source.entry]?.[source.note];
      // Aliases on a shared, written note have the same array in noteMap.
      const entry = aliases.get(notes[source.entry]) ?? source.entry;
      const key = mapped
        ? `${mapped.group}:${mapped.note}`
        : `${entry}:${source.note}`;
      const recite = mapped?.recite ?? notes[source.entry] < 0;
      const optional = mapped?.optional ?? false;
      const open =
        mapped?.open ??
        (source.entry === notes.length - 1 && j === group.length - 1);
      const short = mapped?.short ?? false;
      return {
        midi: midi - 12 + offset,
        source,
        key,
        recite,
        optional,
        open,
        short,
      };
    }),
  );
  const shares = new Map(),
    recited = new Map();
  for (const note of written.flat())
    if (!note.recite) shares.set(note.key, (shares.get(note.key) || 0) + 1);
    else recited.set(note.key, (recited.get(note.key) || 0) + 1);
  const events = [];
  let at = 0;
  function append(c, note, k, size, joined, continues, start) {
    if (size <= 0) return;
    const word = syllables[k];
    events.push({
      c,
      midi: note.midi,
      joined,
      continues,
      size,
      vowel: vowel(c),
      syllable: vowel(c) ? k : null,
      source: note.source,
      noteKey: note.key,
      noteStart: start,
      word: vowel(c) && word ? { start: word.start, end: word.end } : null,
      at: at / sampleRate,
    });
    at += size;
  }
  // Punctuation straight after a word, by syllable index of its last
  // syllable.
  const pauses = new Set();
  for (const [k, s] of syllables.entries())
    if (
      syllables[k + 1]?.word !== s.word &&
      /^[’'”"]?[,;:]/.test(text.slice(s.end))
    )
      pauses.add(k);
  for (const [k, chunk] of chunks.entries()) {
    const group = written[k];
    if (!group?.length) continue;
    for (const [j, note] of group.entries()) {
      const mapped = pointing.noteMap?.[note.source.entry]?.[note.source.note];
      const breathe =
        !note.recite &&
        !note.open &&
        j === group.length - 1 &&
        k < chunks.length - 1 &&
        written[k + 1]?.[0]?.key !== note.key &&
        (mapped?.barAfter || (pauses.has(k) && written[k + 1]?.[0]?.recite));
      const duration = breathe
        ? (chantPulse * BAR) / shares.get(note.key)
        : note.recite || (note.optional && shares.get(note.key) > 1)
          ? // A reciting chord with only a syllable or two (“ac-cording”)
            // still lasts as long as a cadence note, not a flicker.
            Math.max(
              chantPulse *
                (emphasis.has(k) ? 1 : chunk.vowel === "ə" ? 0.625 : 0.875),
              note.recite ? (chantPulse * CADENCE) / recited.get(note.key) : 0,
            )
          : ((chantPulse * (note.open ? HELD : CADENCE)) /
              shares.get(note.key)) *
            // Two crotchets in the time of one minim.
            (note.short ? 0.5 : 1);
      const total = Math.round(duration * sampleRate);
      const before = j === 0 ? chunk.prefix : [];
      const after = j === group.length - 1 ? chunk.suffix : [];
      const consonants = [...before, ...after];
      const natural = consonants.reduce(
        (sum, c) => sum + consonantLength(c),
        0,
      );
      // Consonants fit inside the note's pulse rather than extending its beat.
      const scale = natural ? Math.min(1, (duration * 0.45) / natural) : 1;
      const sizes = consonants.map((c) =>
        Math.floor(consonantLength(c) * scale * sampleRate),
      );
      const vowelSize = total - sizes.reduce((sum, n) => sum + n, 0);
      before.forEach((c, i) =>
        append(c, note, k, sizes[i], false, false, i === 0),
      );
      append(
        chunk.vowel,
        note,
        k,
        vowelSize,
        j > 0,
        j < group.length - 1,
        before.length === 0,
      );
      after.forEach((c, i) =>
        append(c, note, k, sizes[before.length + i], false, false, false),
      );
      if (breathe) {
        append(
          " ",
          note,
          k,
          Math.round(BREATH * sampleRate),
          false,
          false,
          false,
        );
        events.at(-1).rest = true;
      }
    }
  }
  return events;
}
const noiseBands = {
  s: 5800,
  z: 5400,
  ʃ: 3100,
  ʒ: 2700,
  f: 4100,
  v: 3500,
  θ: 5000,
  ð: 3900,
  h: 1600,
  t: 4800,
  d: 4100,
  p: 1250,
  b: 1200,
  k: 2500,
  g: 2250,
};
const tau = 2 * Math.PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
export function render(events) {
  const out = new Float32Array(events.reduce((n, e) => n + e.size, 0) + 1600);
  let pos = 0,
    phase = 0,
    hz = 0,
    seed = 123456,
    prev = 0,
    breath = 0;
  const low = [0, 0, 0, 0],
    band = [0, 0, 0, 0],
    coef = [0, 0, 0, 0],
    damp = [0, 0, 0, 0];
  let last = formants.ə;
  for (const { c, midi, size, joined, continues } of events) {
    const glide = glides[c] || c;
    const head = formants[glide[0]] || last,
      end = formants[glide.at(-1)] || head;
    const nasal = "mnŋ".includes(c),
      stop = "pbtdkg".includes(c);
    const gain = vowel(c)
      ? 1
      : nasal
        ? 0.6
        : "lrjw".includes(c)
          ? 0.72
          : "bdgzvðʒ".includes(c)
            ? 0.24
            : 0;
    const target = 440 * 2 ** ((midi - 69) / 12);
    hz ||= target;
    const noise = noiseBands[c];
    for (let i = 0; i < size; i++, pos++) {
      const u = i / size,
        attack = clamp(i / 280),
        slide = clamp((u - 0.48) * 2.25);
      if (!(i % 32)) {
        for (let j = 0; j < 4; j++) {
          const f =
            j === 3
              ? noise || 4000
              : last[j] +
                attack * (head[j] - last[j] + slide * (end[j] - head[j]));
          coef[j] = 2 * Math.sin((Math.PI * f) / (2 * sampleRate));
          damp[j] = j === 3 ? 0.35 : Math.min(0.34, [88, 116, 160][j] / f);
        }
      }
      hz += (target - hz) * 0.006;
      phase += hz / sampleRate;
      if (phase >= 1) phase--;
      const pulse =
        phase < 0.47
          ? Math.sin((Math.PI * phase) / 0.47)
          : phase < 0.57
            ? -1.8 * Math.sin((Math.PI * (phase - 0.47)) / 0.1)
            : 0;
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const random = seed / 2147483648;
      const amp =
        gain *
        clamp(Math.min(joined ? 175 : i, continues ? 175 : size - i) / 175);
      const excitation = amp * (pulse + 0.012 * random);
      const hiss = noise
        ? random *
          (stop
            ? u > 0.73
              ? 0.36
              : 0
            : c === "h"
              ? 0.11
              : "fvθð".includes(c)
                ? 0.16
                : 0.32) *
          clamp(Math.min(i, size - i) / 100)
        : 0;
      let val = 0;
      for (let j = 0; j < 4; j++) {
        const drive = j === 3 ? hiss : excitation;
        for (let q = 0; q < 2; q++) {
          low[j] += coef[j] * band[j];
          band[j] += coef[j] * (drive - low[j] - damp[j] * band[j]);
        }
        val +=
          band[j] *
          damp[j] *
          (j === 0 ? 1 : j === 1 ? 1.0 : j === 2 ? 0.68 : 1);
      }
      breath = 0.95 * breath + 0.05 * val;
      prev = 0.25 * prev + 0.75 * (val - breath);
      out[pos] = Math.tanh(prev * 1.36);
    }
    last = end;
  }
  return out;
}

// Mix independently pitched voices on the very same underlay and rhythm.
// A missing printed harmony is handled by the normal single-line singer.
export function renderHarmony(events, line) {
  const parts = [events];
  if (
    line.fourPart &&
    events.every(
      (event) =>
        line.noteMap?.[event.source?.entry]?.[event.source?.note]?.harmony
          ?.length === 3,
    )
  ) {
    for (let i = 0; i < 3; i++) {
      parts.push(
        events.map((event) => {
          const note = line.noteMap[event.source.entry][event.source.note];
          return {
            ...event,
            midi: note.harmony[i].midi + event.midi - note.midi,
          };
        }),
      );
    }
  }
  if (parts.length === 1) return render(events);
  const mix = new Float32Array(
    events.reduce((sum, event) => sum + event.size, 0) + 1600,
  );
  for (const part of parts) {
    const samples = render(part);
    for (let i = 0; i < mix.length; i++) mix[i] += samples[i] / parts.length;
  }
  return mix;
}

// Keep just two half-verses of PCM in memory, including for long psalms.
export function sing(context, lines, offset, nodes, active, done, startAt) {
  // The public player sounds concert pitch, including written bass-clef notes.
  const queue = lines.map((line) =>
    phrase(line.text, line.notes, offset + 12, line),
  );
  let index = 0,
    time = startAt ?? context.currentTime + 0.07;
  function schedule() {
    if (!active() || index >= queue.length) return;
    const i = index++;
    const samples = renderHarmony(queue[i], lines[i]);
    const buffer = context.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);
    const src = context.createBufferSource();
    src.buffer = buffer;
    src.connect(context.destination);
    src.onended = () => {
      if (!active()) return;
      nodes.splice(nodes.indexOf(src), 1);
      if (i === queue.length - 1) done();
      else schedule();
    };
    time = Math.max(time, context.currentTime + 0.015);
    src.start(time);
    nodes.push(src);
    time += buffer.duration + (i % 2 || queue.length === 3 ? 0.32 : 0.11);
  }
  schedule();
  schedule();
}

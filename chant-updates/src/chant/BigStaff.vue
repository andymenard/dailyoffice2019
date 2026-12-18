<template>
  <svg
    class="big-staff"
    :viewBox="`0 ${box.top} ${width} ${box.bottom - box.top}`"
    :style="{ '--staff-width': width * SIZE }"
    role="img"
    :aria-label="label"
  >
    <!-- Staff lines -->
    <path
      v-for="y in staffLines"
      :key="'line' + y"
      :d="`M0 ${y}H${width}`"
      stroke="#000"
      stroke-width="1.6"
    />
    <!-- Clefs, drawn at 2.4 times the size of the app's staff. -->
    <g :transform="`translate(0 ${TREBLE - 26 * 2.4}) scale(2.4)`">
      <path :d="clef" transform="translate(2 56) scale(.04 -.04)" />
      <text
        v-if="octaveDown && !lower"
        x="10"
        y="92"
        font-size="9"
        font-style="italic"
        text-anchor="middle"
      >
        8
      </text>
    </g>
    <g v-if="lower" :transform="`translate(0 ${BASS - 26 * 2.4}) scale(2.4)`">
      <path
        d="M7 36C7 29 13 26 18 27.5C25 30 25.5 41 18 49C14 53.5 8.5 57.5 3 60.5"
        fill="none"
        stroke="#000"
        stroke-width="2.4"
        stroke-linecap="round"
      />
      <circle cx="7.5" cy="36" r="3.2" />
      <circle cx="28" cy="31" r="1.7" />
      <circle cx="28" cy="41" r="1.7" />
    </g>
    <!-- Barlines: one between the halves, a double bar at the end. -->
    <path
      v-for="x in bars"
      :key="'bar' + x"
      :d="`M${x} ${TREBLE}V${lower ? BASS + 4 * GAP : TREBLE + 4 * GAP}`"
      stroke="#000"
      stroke-width="2"
    />
    <path
      :d="`M${width - 3} ${TREBLE}V${lower ? BASS + 4 * GAP : TREBLE + 4 * GAP}`"
      stroke="#000"
      stroke-width="5"
    />
    <path
      v-if="lower"
      :d="`M1 ${TREBLE}V${BASS + 4 * GAP}`"
      stroke="#000"
      stroke-width="2"
    />
    <g v-for="(column, c) in columns" :key="c">
      <path
        v-for="y in column.ledgers"
        :key="'ledger' + y"
        :d="`M${column.x - 26} ${y}h${52 + (column.shifted ? 30 : 0)}`"
        stroke="#000"
        stroke-width="1.6"
      />
      <text
        v-if="column.optional"
        :x="column.x"
        :y="box.top + 14"
        font-size="12"
        font-style="italic"
        text-anchor="middle"
      >
        if needed
      </text>
      <g v-for="(head, h) in column.heads" :key="h">
        <path
          v-if="head.from"
          :d="`M${head.from.x + 14} ${head.from.y}L${head.x - 12} ${head.y}`"
          stroke="#000"
          stroke-width="1.4"
          stroke-dasharray="3 3"
        />
        <rect
          v-if="head.recite"
          :x="head.x - 30"
          :y="head.y - 12"
          width="60"
          height="24"
          rx="6"
          fill="#fff"
          stroke="#000"
          stroke-width="2.4"
        />
        <ellipse
          v-else
          :cx="head.x"
          :cy="head.y"
          :rx="head.small ? 13 : 17"
          :ry="head.small ? 10 : 12"
          fill="#fff"
          stroke="#000"
          :stroke-width="head.small ? 1.6 : 2.4"
          :stroke-dasharray="column.optional ? '4 3' : undefined"
        />
        <text
          :x="head.x"
          :y="head.y + (head.small ? 4 : 5.5)"
          :font-size="head.small ? 12 : 16"
          font-weight="700"
          text-anchor="middle"
          font-family="Arial, Helvetica, sans-serif"
        >
          {{ head.name }}
        </text>
      </g>
    </g>
  </svg>
</template>
<script setup>
import { computed } from "vue";
import { clef } from "./musicSymbols";
import { staffLayout } from "./staffLayout";
const props = defineProps({
  score: Object,
  // Treble clef with 8 below: the officiant sings an octave lower.
  octaveDown: Boolean,
  label: String,
});
// One staff space; each note fills one, so its letter is easy to read.
const GAP = 24;
// Every staff prints at the same size, so the notes never shrink.
const SIZE = 1;
const TREBLE = 60,
  BASS = TREBLE + 4 * GAP + 4 * GAP;
const SCALE = [0, 2, 4, 5, 7, 9, 11];
// Steps count diatonic notes from middle C (0).
const trebleY = (step) => TREBLE + 4 * GAP - ((step - 2) * GAP) / 2;
const bassY = (step) => BASS + 4 * GAP - ((step + 10) * GAP) / 2;
function noteName({ step, midi }) {
  const degree = ((step % 7) + 7) % 7;
  const natural = 60 + 12 * Math.floor(step / 7) + SCALE[degree];
  const mark = midi > natural ? "♯" : midi < natural ? "♭" : "";
  return "CDEFGAB"[degree] + mark;
}
function ledgerLines(steps, onTreble) {
  const lines = [];
  const low = Math.min(...steps),
    high = Math.max(...steps);
  // Treble lines run from E (2) to F (10); bass lines from G (−10) to A (−2).
  const [bottom, top, y] = onTreble ? [2, 10, trebleY] : [-10, -2, bassY];
  for (let s = bottom - 2; s >= low; s -= 2) lines.push(y(s));
  for (let s = top + 2; s <= high; s += 2) lines.push(y(s));
  return lines;
}
const layout = computed(() => staffLayout(props.score));
const notes = computed(() =>
  layout.value.groups.flatMap((g) =>
    g.notes.map((note) => ({
      ...note,
      half: g.half,
      recite: g.recite,
      optional: g.optional,
    })),
  ),
);
// Show the lower staff when every note has its alto, tenor and bass.
const lower = computed(() =>
  notes.value.every((note) => note.harmony?.length === 3),
);
const columns = computed(() => {
  let x = 110;
  const out = [];
  notes.value.forEach((note, i) => {
    if (i && note.half !== notes.value[i - 1].half) x += 28;
    const width = note.recite ? 110 : 80;
    const cx = x + (note.recite ? 40 : 26);
    // Each staff's notes, top to bottom, one head per pitch. A note a
    // step below another is moved right so the two letters stay apart.
    const place = (voices, y, small = false) => {
      const seen = new Set(),
        heads = [];
      for (const voice of voices) {
        if (seen.has(voice.step)) continue;
        seen.add(voice.step);
        const prev = heads.at(-1);
        const shift = prev && prev.step - voice.step === 1 && !prev.shifted;
        heads.push({
          ...voice,
          shifted: shift,
          x: cx + (shift ? 30 : 0),
          y: y(voice.step),
          name: noteName(voice),
          recite: note.recite && !small,
          small,
        });
      }
      return heads;
    };
    const [alto, tenor, bass] = lower.value ? note.harmony : [];
    const upper = place(
      [note, ...(alto ? [alto] : [])].sort((a, b) => b.step - a.step),
      trebleY,
    );
    const under = lower.value
      ? place(
          [tenor, bass].sort((a, b) => b.step - a.step),
          bassY,
        )
      : [];
    // Passing notes in the lower voices: small, to the right, joined by a
    // dotted line to the note they leave.
    const passing = [];
    if (lower.value)
      [alto, tenor, bass].forEach((voice, k) =>
        (voice.then || []).forEach((p, n) => {
          const y = k === 0 ? trebleY : bassY;
          passing.push({
            ...p,
            x: cx + 36 + n * 26,
            y: y(p.step),
            name: noteName(p),
            small: true,
            from: { x: cx, y: y(voice.step) },
          });
        }),
      );
    const steps = (heads) => heads.map((h) => h.step);
    out.push({
      x: cx,
      optional: note.optional,
      shifted: [...upper, ...under].some((h) => h.shifted),
      heads: [...upper, ...under, ...passing],
      ledgers: [
        ...ledgerLines(
          steps([...upper, ...passing.filter((p) => p.y <= trebleY(0))]),
          true,
        ),
        ...(lower.value
          ? ledgerLines(
              steps([...under, ...passing.filter((p) => p.y > trebleY(0))]),
              false,
            )
          : []),
      ].filter((y, k, all) => all.indexOf(y) === k),
    });
    x += width + (passing.length ? 20 : 0);
  });
  return out;
});
const bars = computed(() => {
  const list = [];
  columns.value.forEach((column, i) => {
    if (i && notes.value[i].half !== notes.value[i - 1].half)
      list.push(column.x - (notes.value[i].recite ? 40 : 26) - 22);
  });
  return list;
});
const width = computed(() => {
  const last = columns.value.at(-1);
  return (last ? last.x + 60 : 200) + (last?.shifted ? 30 : 0);
});
const staffLines = computed(() => [
  ...[0, 1, 2, 3, 4].map((i) => TREBLE + i * GAP),
  ...(lower.value ? [0, 1, 2, 3, 4].map((i) => BASS + i * GAP) : []),
]);
const box = computed(() => {
  const ys = [
    ...staffLines.value,
    ...columns.value.flatMap((c) => c.heads.map((h) => h.y)),
  ];
  // Room above for the treble clef's curl.
  return {
    top: Math.min(...ys, TREBLE - 44) - 30,
    bottom: Math.max(...ys) + 24,
  };
});
</script>
<style scoped>
.big-staff {
  display: block;
  /* Scaled on screen by the sheet's note size; 1 in print. */
  width: calc(var(--staff-width) * var(--sheet-scale, 1) * 1px);
  max-width: 100%;
  height: auto;
  color: #000;
  fill: #000;
  overflow: visible;
}
</style>

<template>
  <svg
    viewBox="0 0 620 110"
    fill="currentColor"
    role="img"
    :aria-label="score.name"
  >
    <path
      v-for="i in 5"
      :key="i"
      :d="'M0 ' + (16 + i * 10) + 'H619'"
      stroke="currentColor"
      stroke-width="1"
    />
    <path :d="clef" transform="translate(2 56) scale(.04 -.04)" />
    <g v-for="i in Math.abs(score.key)" :key="'key' + i">
      <path
        v-if="score.key > 0"
        :d="sharp"
        :transform="
          'translate(' +
          (36 + i * 9) +
          ' ' +
          [0, 26, 41, 21][i] +
          ') scale(.034 -.034)'
        "
      />
      <path
        v-else
        d="M0 -19V5Q14 -1 9 -6Q6 -9 0 -3V0Q7 -7 6 -2Q6 1 1 4V-19Z"
        :transform="
          'translate(' + (35 + i * 10) + ' ' + [0, 46, 31, 51, 36][i] + ')'
        "
      />
    </g>
    <path
      :d="'M' + layout.mid + ' 26v40 M611 26v40'"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path d="M617 26v40" stroke="currentColor" stroke-width="4" />
    <g v-for="(g, i) in layout.groups" :key="i">
      <path
        v-if="g.cue || g.optional"
        :d="'M' + g.x + ' 89v11'"
        stroke="currentColor"
        stroke-width="2"
        :stroke-dasharray="g.optional ? '3 2' : undefined"
      />
      <g
        v-for="(note, j) in g.notes"
        :key="j"
        :transform="'translate(' + note.x + ' ' + note.y + ')'"
      >
        <path
          v-if="g.sharp"
          :d="sharp"
          transform="translate(-20 0) scale(.027 -.027)"
        />
        <path v-if="note.step === 0" d="M-11 0H11" stroke="currentColor" />
        <path
          v-if="g.natural"
          d="M-17 -14v19l7 -3v-8l-7 3 M-10 2v11"
          stroke="currentColor"
          stroke-width="1.5"
          fill="none"
        />
        <rect v-if="g.recite" x="-14" y="-5" width="28" height="10" />
        <path
          v-else
          :d="note.open ? openHead : filled"
          :transform="
            g.optional
              ? 'translate(-4 0) scale(.026 -.026)'
              : 'translate(-6 0) scale(.04 -.04)'
          "
        />
        <path
          v-if="g.optional"
          d="M-7 -7q-7 7 0 14M7 -7q7 7 0 14"
          stroke="currentColor"
          fill="none"
        />
      </g>
      <path
        v-if="g.notes.length > 1"
        :d="g.arc"
        stroke="currentColor"
        fill="none"
        stroke-width="1.65"
      />
    </g>
  </svg>
</template>
<script setup>
import { computed } from "vue";
import { clef, sharp, filled, openHead } from "./musicSymbols";
const props = defineProps({ score: Object });
const layout = computed(() => {
  const { halves, key } = props.score;
  const start = 51 + Math.abs(key) * 10;
  const groups = [];
  const width = (g) =>
    g.recite ? 1.4 : g.notes.length > 1 ? 1.35 : g.optional ? 0.78 : 1;
  const unit = (596 - start) / halves.flat().reduce((s, g) => s + width(g), 0);
  let left = start,
    mid;
  for (const [i, half] of halves.entries()) {
    if (i) {
      mid = left + 6;
      left += 12;
    }
    half.forEach((g, k) => {
      const w = unit * width(g),
        x = left + w / 2;
      const notes = g.notes.map((n, j) => ({
        ...n,
        x:
          x + (j - (g.notes.length - 1) / 2) * Math.min(19, w / g.notes.length),
        y: 76 - n.step * 5,
        open: k === half.length - 1 && j === g.notes.length - 1,
      }));
      const a = notes[0],
        b = notes.at(-1);
      groups.push({
        ...g,
        notes,
        x,
        arc:
          "M" +
          a.x +
          " " +
          (a.y + 7) +
          " Q" +
          x +
          " " +
          (Math.max(...notes.map((n) => n.y)) + 21) +
          " " +
          b.x +
          " " +
          (b.y + 7),
      });
      left += w;
    });
  }
  return { mid, groups };
});
</script>
<style scoped>
svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
</style>

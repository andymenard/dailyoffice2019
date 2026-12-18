<template>
  <svg
    :viewBox="`0 0 ${layout.width} ${fourPart ? 216 : 110}`"
    fill="currentColor"
    role="img"
    :aria-label="score.name + (fourPart ? ' · SATB' : '')"
  >
    <path
      v-for="i in 5"
      :key="i"
      :d="'M0 ' + (16 + i * 10) + 'H' + (layout.width - 1)"
      stroke="currentColor"
      stroke-width="1"
    />
    <path :d="clef" transform="translate(2 56) scale(.04 -.04)" />
    <!-- Treble clef with 8 below: sung an octave lower, as by the
         officiant. -->
    <text
      v-if="octaveDown"
      x="12.5"
      y="93"
      font-size="11"
      font-style="italic"
      text-anchor="middle"
      class="octave-mark"
    >
      8
    </text>
    <g v-for="i in Math.abs(score.key)" :key="'key' + i">
      <path
        v-if="score.key > 0"
        :d="sharp"
        :transform="
          'translate(' +
          (36 + i * 9) +
          ' ' +
          [0, 26, 41, 21, 36, 51, 31, 46][i] +
          ') scale(.034 -.034)'
        "
      />
      <path
        v-else
        d="M0 -19V5Q14 -1 9 -6Q6 -9 0 -3V0Q7 -7 6 -2Q6 1 1 4V-19Z"
        :transform="
          'translate(' +
          (35 + i * 10) +
          ' ' +
          [0, 46, 31, 51, 36, 56, 41, 61][i] +
          ')'
        "
      />
    </g>
    <path
      v-for="bar in [...layout.bars, layout.width - 9]"
      :key="'bar' + bar"
      :d="'M' + bar + ' 26v40'"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path
      :d="'M' + (layout.width - 3) + ' 26v40'"
      stroke="currentColor"
      stroke-width="4"
    />
    <g v-for="(g, i) in layout.groups" :key="i">
      <path
        v-if="g.cue || g.optional"
        :d="'M' + g.x + ' 89v11'"
        stroke="currentColor"
        stroke-width="2"
        :stroke-dasharray="g.optional ? '3 2' : undefined"
      />
      <template v-for="(note, j) in g.notes" :key="j">
        <path
          v-for="(ledger, k) in ledgers(note.step)"
          :key="'l' + k"
          :d="
            g.recite
              ? 'M' + (note.x - 19) + ' ' + ledger + 'h38'
              : 'M' + (note.x - 11) + ' ' + ledger + 'h22'
          "
          stroke="currentColor"
          stroke-width="1"
        />
        <circle
          v-if="active && active.group === i && active.note === j"
          class="formula-note__halo"
          :cx="note.x"
          :cy="note.y"
          :r="g.recite ? 20 : 13"
        />
        <HarmonyNote
          v-if="fourPart && note.harmony[0].step !== note.step"
          :x="harmonyX(note.x, note.step, note.harmony[0].step, g.recite)"
          :step="note.harmony[0].step"
          :accidental="note.harmony[0].accidental"
          :recite="g.recite"
          :optional="g.optional"
          :open="note.open"
          :active="active && active.group === i && active.note === j"
        />
        <template v-if="fourPart">
          <template
            v-for="(p, n) in note.harmony[0].then || []"
            :key="'alto-pass' + n"
          >
            <HarmonyNote
              :x="note.x + PASS * (n + 1)"
              :step="p.step"
              :accidental="p.accidental"
              optional
            />
            <path
              :d="passSlur(note.x + PASS * n, note.harmony[0].step, p.step)"
              stroke="currentColor"
              fill="none"
            />
          </template>
        </template>
        <g
          :transform="'translate(' + note.x + ' ' + note.y + ')'"
          class="formula-note"
          :class="{
            'is-sung': active && active.group === i && active.note === j,
          }"
        >
          <path
            v-if="note.sharp ?? g.sharp"
            :d="sharp"
            transform="translate(-20 0) scale(.027 -.027)"
          />
          <path
            v-if="note.natural ?? g.natural"
            d="M-17 -14v19l7 -3v-8l-7 3 M-10 2v11"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
          />
          <path
            v-if="note.flat"
            d="M-17 -19V5Q-3 -1 -10 -6Q-17 -9 -17 -3"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
          />
          <rect v-if="g.recite" x="-14" y="-4" width="28" height="8" />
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
      </template>
      <path
        v-if="g.verseSlur"
        :d="verseArc(g, layout.groups[i + 1])"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-dasharray="4 3"
        fill="none"
      />
      <path
        v-if="g.notes.length > 1"
        :d="g.arc"
        stroke="currentColor"
        fill="none"
        stroke-width="1.65"
      />
    </g>
    <g v-if="fourPart" transform="translate(0 104)">
      <path
        v-for="i in 5"
        :key="i"
        :d="'M0 ' + (16 + i * 10) + 'H' + (layout.width - 1)"
        stroke="currentColor"
        stroke-width="1"
      />
      <!-- The accent ticks again under the bass staff. -->
      <path
        v-for="(g, i) in layout.groups.filter((g) => g.cue || g.optional)"
        :key="'lower-tick' + i"
        :d="'M' + g.x + ' 89v11'"
        stroke="currentColor"
        stroke-width="2"
        :stroke-dasharray="g.optional ? '3 2' : undefined"
      />
      <!-- Bass (F) clef: the curl starts on the F line, the fourth from the
           bottom, with the two dots either side of it. -->
      <path
        d="M7 36C7 29 13 26 18 27.5C25 30 25.5 41 18 49C14 53.5 8.5 57.5 3 60.5"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
      />
      <circle cx="7.5" cy="36" r="3.2" />
      <circle cx="28" cy="31" r="1.7" />
      <circle cx="28" cy="41" r="1.7" />
      <g v-for="i in Math.abs(score.key)" :key="'lower-key' + i">
        <path
          v-if="score.key > 0"
          :d="sharp"
          :transform="
            'translate(' +
            (36 + i * 9) +
            ' ' +
            [0, 36, 51, 31, 46, 61, 41, 56][i] +
            ') scale(.034 -.034)'
          "
        />
        <path
          v-else
          d="M0 -19V5Q14 -1 9 -6Q6 -9 0 -3V0Q7 -7 6 -2Q6 1 0 4V-19Z"
          :transform="
            'translate(' +
            (35 + i * 10) +
            ' ' +
            [0, 56, 41, 61, 46, 66, 51, 71][i] +
            ')'
          "
        />
      </g>
      <path
        v-for="bar in [...layout.bars, layout.width - 9]"
        :key="bar"
        :d="'M' + bar + ' 26v40'"
        stroke="currentColor"
        stroke-width="1.5"
      />
      <path
        :d="'M' + (layout.width - 3) + ' 26v40'"
        stroke="currentColor"
        stroke-width="4"
      />
      <g v-for="(g, i) in layout.groups" :key="i">
        <template v-for="(note, j) in g.notes" :key="j">
          <HarmonyNote
            v-for="(part, k) in note.harmony
              .slice(1)
              .filter(
                (pitch, k, voices) => k === 0 || pitch.step !== voices[0].step,
              )"
            :key="k"
            :x="
              k === 0
                ? note.x
                : harmonyX(note.x, note.harmony[1].step, part.step, g.recite)
            "
            :step="part.step + 12"
            :accidental="part.accidental"
            :recite="g.recite"
            :optional="g.optional"
            :open="note.open"
            :active="active && active.group === i && active.note === j"
          />
          <!-- Passing notes in the tenor or bass, small and slurred. -->
          <template
            v-for="(part, k) in note.harmony.slice(1)"
            :key="'pass' + k"
          >
            <template v-for="(p, n) in part.then || []" :key="n">
              <HarmonyNote
                :x="note.x + PASS * (n + 1)"
                :step="p.step + 12"
                :accidental="p.accidental"
                optional
              />
              <path
                :d="passSlur(note.x + PASS * n, part.step + 12, p.step + 12)"
                stroke="currentColor"
                fill="none"
              />
            </template>
          </template>
        </template>
      </g>
    </g>
  </svg>
</template>
<script setup>
import { clef, sharp, filled, openHead } from "./musicSymbols";
import HarmonyNote from "./HarmonyNote.vue";
defineProps({
  score: Object,
  layout: Object,
  active: Object,
  fourPart: Boolean,
  octaveDown: Boolean,
});
// A passing note sits this far right of the note it moves from.
const PASS = 13;
function passSlur(x, from, to) {
  const y1 = 76 - from * 5 + 6,
    y2 = 76 - to * 5 + 5;
  return `M${x + 2} ${y1} Q${x + PASS / 2 + 1} ${Math.max(y1, y2) + 6} ${x + PASS} ${y2}`;
}
function harmonyX(x, first, second, recite) {
  return Math.abs(first - second) === 1 ? x + (recite ? 15 : 10) : x;
}
function verseArc(g, next) {
  const a = g.notes[0],
    b = next.notes[0];
  return `M${a.x} ${a.y + 7} Q${(a.x + b.x) / 2} ${Math.max(a.y, b.y) + 22} ${b.x} ${b.y + 7}`;
}
function ledgers(step) {
  const lines = [];
  if (step < 2) for (let s = 0; s >= step; s -= 2) lines.push(76 - s * 5);
  else if (step > 10)
    for (let s = 12; s <= step; s += 2) lines.push(76 - s * 5);
  return lines;
}
</script>
<style scoped>
svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.octave-mark {
  font-family: Georgia, "Times New Roman", serif;
}
.formula-note__halo {
  fill: var(--chant-highlight-halo);
  pointer-events: none;
}
.formula-note.is-sung {
  fill: var(--chant-highlight);
  color: var(--chant-highlight);
  filter: drop-shadow(
    0 0 1.5px color-mix(in srgb, var(--chant-highlight) 60%, transparent)
  );
}
</style>

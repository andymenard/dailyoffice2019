<template>
  <figure
    class="staff"
    :class="{
      father: score === 'father',
      reply: !split && score.endsWith('-book'),
      split,
    }"
  >
    <figcaption
      v-if="(formula && !formula.response) || titles[score] || polyphonic"
    >
      {{
        formula?.response
          ? titles[score] || (polyphonic ? formula.name : "")
          : formula?.name || titles[score]
      }}
      <span v-if="polyphonic"> · SATB</span>
    </figcaption>
    <button
      class="audition"
      :style="{ '--score-width': width }"
      type="button"
      :aria-label="
        (playing === owner ? 'Stop' : 'Play') +
        (hasVoice ? ' ' + vocalLabel + ' · ' : ' organ · ') +
        (speaker ? speaker + ' · ' : '') +
        (formula?.name || labels[score] || titles[score] || 'response')
      "
      :aria-pressed="playing === owner"
      @click="play"
      :title="hasVoice ? vocalLabel : 'Organ · gentle local Web Audio diapason'"
    >
      <AbcScore
        v-if="abc"
        :abc="abc"
        :active="measuredNote"
        :width="abcUnits"
        @width="(w) => (abcEm = w)"
        :label="(drawing.name || 'Response') + ' in four parts'"
      />
      <Formula
        v-else-if="drawing"
        :score="drawing"
        :layout="layout"
        :active="activeNoteState"
        :four-part="polyphonic"
      />
      <span
        v-else
        v-for="key in score === 'kyrie' ? [score, 'repeat'] : [score]"
        :key="key"
        class="notation"
        :class="{ repeat: key === 'repeat' }"
        :style="{ '--notes': 'url(' + images['./' + key + '.png'] + ')' }"
      >
        <img
          :src="images['./' + key + '.png']"
          :alt="
            labels[key] || titles[key] || 'Chant for the following response'
          "
        />
      </span>
      <span class="listen" aria-hidden="true">{{
        playing === owner ? "■" : "▶"
      }}</span>
    </button>
    <small
      v-if="hasVoice && (cantor || playing === owner)"
      class="instruction control"
      >{{ vocalLabel }}</small
    >
    <small v-if="score === 'father'" class="instruction"
      >Sing on one pitch throughout, including the Amen.</small
    >
    <small v-if="error" role="status"
      >Audio is unavailable in this browser.</small
    >
  </figure>
</template>
<script setup>
import { computed, ref, onBeforeUnmount, watch } from "vue";
import {
  activeNote,
  instrument,
  playMeasured,
  tunes,
  playing,
  preview,
  stop,
} from "./player";
import {
  staffWidth,
  staffLayout,
  responseScore,
  engravingWidths,
} from "./staffLayout";
import Formula from "./Formula.vue";
import AbcScore from "./AbcScore.vue";
import { toAbc, events, slots } from "./abcScore";
import { pitches } from "./repertoire";
import { mapLocalLinesToLayout } from "./noteMap";
import { musicPrefs } from "./settings";
const props = defineProps({
  formula: Object,
  cantor: Array,
  localLines: Array,
  score: String,
  split: Boolean,
  speaker: String,
});
const hasVoice = computed(
  () => instrument.value === "local" && props.localLines?.length,
);
const vocalLabel = computed(
  () =>
    "On-device voice" +
    (props.cantor ? " · " + props.cantor.length / 2 + " verses" : ""),
);
const owner = Symbol(),
  error = ref(false);
const activeNoteState = computed(() =>
  musicPrefs.singalong && activeNote.value?.owner === owner
    ? activeNote.value
    : null,
);
const noteMaps = computed(() =>
  props.localLines?.length && layout.value
    ? mapLocalLinesToLayout(props.localLines, layout.value)
    : [],
);
async function play() {
  error.value = false;
  try {
    // Standard notation sounds as written. A psalm or canticle chant still
    // walks through its verses with their words.
    if (
      abc.value &&
      !hasVoice.value &&
      (props.formula?.response || !props.localLines?.length)
    ) {
      await playMeasured(
        owner,
        events(drawing.value, props.score, { quarter: 0.36 }),
        (i) => (measuredNote.value = i),
      );
      return;
    }
    const lines = props.localLines?.map((line, i) =>
      noteMaps.value[i]
        ? { ...line, noteMap: noteMaps.value[i], fourPart: polyphonic.value }
        : line,
    );
    await preview(
      props.score,
      owner,
      props.formula ? pitches(props.formula) : undefined,
      lines,
    );
  } catch {
    error.value = true;
  }
}
function cancel() {
  if (playing.value === owner) stop();
}
onBeforeUnmount(cancel);
watch(() => props.localLines?.map((l) => l.text).join(), cancel);
watch(() => props.score, cancel);
watch(() => props.cantor?.join(), cancel);
const images = import.meta.glob("./*.png", { eager: true, import: "default" });
const labels = {
  simple: "Psalm tone",
  merbecke: "Suffrages · Merbecke, Matins, 1550",
  unison: "Creed · recite on C",
  rise: "Recite on F, finish on G",
  fall: "Recite on F, finish on D",
  "hear-leader": "O Lord, hear our prayer · recite on A, then G–A",
  "hear-book": "And let our cry come to you · recite on A, then G–A",
  "sal-pray": "Let us pray · recite on C",
  "grace-leader": "The Grace · Officiant",
  father: "Our Father · recite on A",
  pray: "Let us pray · A–G–A",
};
const titles = {
  mag: "1916 · C30 · Elvey",
  nunc: "1916 · C54 · Anonymous",
  phos: "1917 · Sebaste · Stainer adapted",
  champneys: "C26 · Champneys",
  venite: "1940 · 609 · R. Goodson",
  te: "1940 · 613A · E. G. Monk",
  ben: "1940 · 640 · V. Novello",
  kyrie: "Kyrie",
  father: "The Lord’s Prayer",
  amen: "Amen",
  grace: "The Grace",
};
const drawing = computed(
  () =>
    props.formula ||
    responseScore(
      props.score,
      tunes[props.score],
      labels[props.score] || titles[props.score] || "Response",
    ),
);
const layout = computed(() => drawing.value && staffLayout(drawing.value));
const polyphonic = computed(
  () =>
    musicPrefs.fourPart &&
    Boolean(layout.value?.groups.length) &&
    layout.value.groups.every((group) =>
      group.notes.every((note) => note.harmony?.length === 3),
    ),
);
// Four-part mode draws standard notation, with each note's printed length.
const abc = computed(() =>
  polyphonic.value ? toAbc(drawing.value, props.score) : "",
);
const measuredNote = ref(-1);
const abcUnits = computed(() =>
  abc.value
    ? Math.min(560, 110 + 44 * slots(drawing.value, props.score).length)
    : 520,
);
const abcEm = ref(0);
watch(() => musicPrefs.commonRecitation, cancel);
watch(() => musicPrefs.fourPart, cancel);
const width = computed(() =>
  abc.value
    ? (abcEm.value || 0.04 * abcUnits.value) + "em"
    : staffWidth(layout.value?.width ?? engravingWidths[props.score] ?? 540),
);
</script>
<style scoped>
.staff {
  break-inside: avoid;
  break-after: avoid;
  margin: 1em auto 0.45em;
  max-width: 100%;
}
.notation,
.notation img {
  display: block;
  width: 100%;
  height: auto;
}
/* Transparent staff artwork takes the same ink as the words in every theme. */
.notation {
  background-color: currentColor;
  -webkit-mask: var(--notes) center / 100% 100% no-repeat;
  mask: var(--notes) center / 100% 100% no-repeat;
}
.notation img {
  opacity: 0;
}
@media print {
  .notation {
    background: transparent;
    -webkit-mask: none;
    mask: none;
  }
  .notation img {
    opacity: 1;
  }
}
.reply {
  margin: 0.2em 0 0.25em 19%;
}
.staff.split {
  margin: 0.5em 0 0.15em 4.5em;
  max-width: calc(100% - 4.5em);
}
@container chantline (width < 13.5em) {
  .staff.split {
    margin-left: 0;
    max-width: 100%;
  }
}
.staff .repeat {
  width: 64.28%;
  margin: 0.25em auto 0;
}
.instruction {
  display: block;
  text-align: center;
  font-style: italic;
  font-size: 0.76em;
  color: var(--ink-soft);
}
figcaption {
  font-size: 0.75em;
  letter-spacing: 0.055em;
  font-style: italic;
  text-align: center;
  color: var(--ink-soft);
  margin-bottom: 0.22em;
}
.audition {
  display: block;
  position: relative;
  box-sizing: border-box;
  width: calc(var(--score-width) + 1.35em);
  max-width: 100%;
  margin-inline: auto;
  padding: 0 1.35em 0 0;
  cursor: pointer;
  background: transparent;
  border: none;
  color: var(--ink);
  font: inherit;
}
.split .audition,
.reply .audition {
  margin-inline: 0;
}
.listen {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font: normal 0.55em system-ui;
  color: var(--ink-soft);
}
.audition:hover .listen,
.audition[aria-pressed="true"] .listen {
  color: var(--ink);
}
@media print {
  .instruction.control,
  .listen {
    display: none;
  }
  .audition {
    width: var(--score-width);
    padding: 0;
  }
}
</style>

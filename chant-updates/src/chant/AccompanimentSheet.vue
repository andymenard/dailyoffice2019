<template>
  <Teleport to="body">
    <section
      v-if="printingSheet || viewingSheet"
      class="accompaniment-sheet"
      :class="{ 'is-viewing': viewingSheet }"
      :style="{ '--sheet-scale': printingSheet ? 1 : sheetScale }"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      tabindex="-1"
      ref="sheet"
      @keydown.esc="closeAccompaniment"
    >
      <nav v-if="viewingSheet" class="sheet-toolbar" aria-label="Accompaniment">
        <button type="button" @click="closeAccompaniment">Done</button>
        <span class="sheet-size">
          <button
            type="button"
            aria-label="Smaller notes"
            :disabled="sheetScale <= 0.75"
            @click="setSheetScale(sheetScale - 0.25)"
          >
            A−
          </button>
          <button
            type="button"
            aria-label="Larger notes"
            :disabled="sheetScale >= 2"
            @click="setSheetScale(sheetScale + 0.25)"
          >
            A+
          </button>
        </span>
        <button type="button" @click="printAccompaniment">Print</button>
      </nav>
      <header>
        <h1>{{ title }}</h1>
        <p>
          Every note shows its letter name. ♯ means play the black key just
          above, ♭ the black key just below. A long box is a reciting note: hold
          it while the words before the first bold syllable are said on it.
          Notes marked “if needed” are played only when there is a spare
          syllable. Small notes are an inner voice moving within the chord.
        </p>
      </header>
      <section v-for="part in parts" :key="part.name" class="sheet-part">
        <h2>{{ part.name }}</h2>
        <figure v-for="(item, i) in part.items" :key="i" class="sheet-item">
          <figcaption v-if="item.caption">{{ item.caption }}</figcaption>
          <BigStaff
            v-for="(score, k) in item.scores"
            :key="k"
            :score="score"
            :octave-down="item.officiant"
            :label="item.caption || part.name"
          />
          <p class="sheet-words">
            <em v-if="item.speaker">{{ item.speaker }}</em>
            {{ item.words }}
          </p>
        </figure>
      </section>
    </section>
  </Teleport>
</template>
<script setup>
import { computed, ref, watch, nextTick } from "vue";
import BigStaff from "./BigStaff.vue";
import {
  printingSheet,
  viewingSheet,
  sheetScale,
  setSheetScale,
  printAccompaniment,
  closeAccompaniment,
} from "./accompaniment";
import { responseScore } from "./staffLayout";
import { tunes } from "./player";
const props = defineProps({ modules: Array });
const sheet = ref(null);
// Take focus when opened, so Escape and the keyboard work at once.
watch(viewingSheet, async (open) => {
  if (!open) return;
  await nextTick();
  sheet.value?.focus();
});
const title = computed(
  () =>
    "Accompaniment · " +
    (document.title.split("|")[0].trim() || "The Daily Office"),
);
// A chant too long for one printed line is set one half per line.
function lines(score) {
  const notes = score.halves
    .flat()
    .flatMap((g) => g.notes.map(() => (g.recite ? 110 : 80)));
  const width = 110 + notes.reduce((a, b) => a + b, 0);
  return width > 680 && score.halves.length > 1
    ? score.halves.map((half) => ({ ...score, halves: [half] }))
    : [score];
}
// Each staff the office shows, in order, under its section's name.
const parts = computed(() =>
  (props.modules || [])
    .map((mod) => ({
      name: mod.name,
      items: mod.lines
        .filter((row) => row.formula || (row.score && tunes[row.score]))
        .map((row) => {
          const officiant =
            row.line_type === "leader_dialogue" ||
            (row.line_type === "leader" && !row.chantPassage);
          return {
            scores: lines(
              row.formula ||
                responseScore(row.score, tunes[row.score], row.score),
            ),
            caption: row.formula?.sameName ? "" : row.formula?.name || "",
            officiant,
            speaker: officiant
              ? "Officiant"
              : /congregation/.test(row.line_type)
                ? "People"
                : "",
            words: row.content + (row.chantPassage ? " …" : ""),
          };
        }),
    }))
    .filter((part) => part.items.length),
);
</script>
<style>
.accompaniment-sheet {
  display: none;
  color: #000;
  background: #fff;
  font-family: Georgia, "Times New Roman", serif;
}
.accompaniment-sheet h1 {
  font-size: 1.4em;
  margin: 0 0 0.3em;
}
.accompaniment-sheet header p {
  font-size: 0.85em;
  line-height: 1.4;
  margin: 0 0 0.8em;
}
.accompaniment-sheet h2 {
  font-size: 1.2em;
  margin: 1.1em 0 0.3em;
  border-bottom: 1px solid #000;
  break-after: avoid;
}
.accompaniment-sheet .sheet-item {
  margin: 0 0 1em;
  break-inside: avoid;
}
.accompaniment-sheet figcaption {
  font-style: italic;
  font-size: 0.9em;
}
.accompaniment-sheet .sheet-words {
  margin: 0.15em 0 0;
}
/* Full screen on a tablet: white page, scrolls with a finger. */
.accompaniment-sheet.is-viewing {
  display: block;
  position: fixed;
  inset: 0;
  z-index: 10000;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  font-size: 19px;
  padding: 0 max(1rem, env(safe-area-inset-right))
    max(2rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
}
html.accompaniment-open {
  overflow: hidden;
}
.sheet-toolbar {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin: 0 -1rem 0.75rem;
  padding: max(0.5rem, env(safe-area-inset-top)) 1rem 0.5rem;
  background: #fff;
  border-bottom: 1px solid #000;
}
.sheet-toolbar button {
  font: inherit;
  font-family: Arial, Helvetica, sans-serif;
  font-weight: 700;
  min-width: 3rem;
  min-height: 2.75rem;
  padding: 0.3rem 0.9rem;
  color: #000;
  background: #fff;
  border: 2px solid #000;
  border-radius: 0.5rem;
}
.sheet-toolbar button:disabled {
  opacity: 0.35;
}
.sheet-size {
  display: flex;
  gap: 0.5rem;
}
@media print {
  html.accompaniment-print body > *:not(.accompaniment-sheet) {
    display: none !important;
  }
  html.accompaniment-print,
  html.accompaniment-print body {
    background: #fff !important;
    overflow: visible !important;
  }
  html.accompaniment-print .accompaniment-sheet {
    display: block;
    position: static;
    overflow: visible;
    padding: 0;
    font-size: 13pt;
  }
  .sheet-toolbar {
    display: none !important;
  }
}
</style>

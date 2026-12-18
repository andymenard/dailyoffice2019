<template>
  <Teleport to="body">
    <section v-if="printingSheet" class="accompaniment-sheet">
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
import { computed } from "vue";
import BigStaff from "./BigStaff.vue";
import { printingSheet } from "./accompaniment";
import { responseScore } from "./staffLayout";
import { tunes } from "./player";
const props = defineProps({ modules: Array });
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
}
@media print {
  html.accompaniment-print body > *:not(.accompaniment-sheet) {
    display: none !important;
  }
  html.accompaniment-print,
  html.accompaniment-print body {
    background: #fff !important;
  }
  html.accompaniment-print .accompaniment-sheet {
    display: block;
    color: #000;
    background: #fff;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 13pt;
  }
  .accompaniment-sheet h1 {
    font-size: 18pt;
    margin: 0 0 4pt;
  }
  .accompaniment-sheet header p {
    font-size: 10.5pt;
    margin: 0 0 10pt;
  }
  .accompaniment-sheet h2 {
    font-size: 15pt;
    margin: 14pt 0 4pt;
    border-bottom: 1px solid #000;
    break-after: avoid;
  }
  .accompaniment-sheet .sheet-item {
    margin: 0 0 12pt;
    break-inside: avoid;
  }
  .accompaniment-sheet figcaption {
    font-style: italic;
    font-size: 11pt;
  }
  .accompaniment-sheet .sheet-words {
    margin: 2pt 0 0;
  }
}
</style>

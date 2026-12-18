<template>
  <figure class="litany">
    <figcaption>
      Kyrie<span class="control"> · {{ sound }}</span>
    </figcaption>
    <button
      type="button"
      class="sing"
      :aria-label="
        (playing === owner ? 'Stop' : 'Play') +
        (' ' + sound + ' · Kyrie · ') +
        lines.map((l) => l.content).join(' ')
      "
      :aria-pressed="playing === owner"
      @click="play"
    >
      <span class="systems" ref="holder">
        <svg
          v-for="(system, i) in systems"
          :key="i"
          :style="{ width: staffWidth(system.width) }"
          :viewBox="'0 0 ' + system.width + (fourPart ? ' 211' : ' 107')"
          aria-hidden="true"
          fill="currentColor"
        >
          <path
            v-for="n in 5"
            :key="n"
            :d="'M0 ' + (16 + n * 10) + 'H' + system.width"
            stroke="currentColor"
            stroke-width="1"
          />
          <path :d="clef" transform="translate(2 56) scale(.04 -.04)" />
          <path
            v-if="inG"
            :d="sharp"
            transform="translate(45 26) scale(.034 -.034)"
          />
          <g v-for="(part, j) in system.parts" :key="j" :data-line-id="part.id">
            <path
              v-if="j"
              :d="'M' + part.start + ' 26v40'"
              stroke="currentColor"
              stroke-width="1.4"
            />
            <g v-for="(note, k) in part.notes" :key="k">
              <circle
                v-if="isNoteSung(part, k)"
                class="note-halo"
                :cx="note.x"
                :cy="note.y"
                r="13"
              />
              <HarmonyNote
                v-if="fourPart && note.harmony[0].step !== note.step"
                :x="
                  note.x +
                  (Math.abs(note.harmony[0].step - note.step) === 1 ? 10 : 0)
                "
                :step="note.harmony[0].step"
                :open="k === 6"
              />
              <path
                :class="{ 'note-sung': isNoteSung(part, k) }"
                :d="k === 6 ? openHead : filled"
                :transform="
                  'translate(' +
                  (note.x - 6.5) +
                  ' ' +
                  note.y +
                  ') scale(.04 -.04)'
                "
              />
              <text
                :x="note.x"
                y="96"
                :font-weight="part.weight"
                :class="{ 'is-sung': isSinging(part, note) }"
              >
                {{ note.word }}
              </text>
              <text
                v-if="note.hyphen"
                :x="note.hyphen"
                y="96"
                :font-weight="part.weight"
                v-text="'-'"
              />
            </g>
          </g>
          <path
            :d="'M' + (system.width - 1) + ' 26v40'"
            stroke="currentColor"
            :stroke-width="i === systems.length - 1 ? 4 : 1.5"
          />
          <path
            v-if="i === systems.length - 1"
            :d="'M' + (system.width - 7) + ' 26v40'"
            stroke="currentColor"
            stroke-width="1.4"
          />
          <!-- Tenor and bass on a bass-clef staff, as printed in 1912. -->
          <g v-if="fourPart" transform="translate(0 104)">
            <path
              v-for="n in 5"
              :key="n"
              :d="'M0 ' + (16 + n * 10) + 'H' + system.width"
              stroke="currentColor"
              stroke-width="1"
            />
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
            <path
              v-if="inG"
              :d="sharp"
              transform="translate(45 36) scale(.034 -.034)"
            />
            <g v-for="(part, j) in system.parts" :key="j">
              <path
                v-if="j"
                :d="'M' + part.start + ' 26v40'"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <template v-for="(note, k) in part.notes" :key="k">
                <HarmonyNote
                  v-for="(voice, v) in note.harmony.slice(1)"
                  :key="v"
                  :x="
                    v && Math.abs(voice.step - note.harmony[1].step) === 1
                      ? note.x + 10
                      : note.x
                  "
                  :step="voice.step + 12"
                  :open="k === 6"
                />
              </template>
            </g>
            <path
              :d="'M' + (system.width - 1) + ' 26v40'"
              stroke="currentColor"
              :stroke-width="i === systems.length - 1 ? 4 : 1.5"
            />
            <path
              v-if="i === systems.length - 1"
              :d="'M' + (system.width - 7) + ' 26v40'"
              stroke="currentColor"
              stroke-width="1.4"
            />
          </g>
        </svg>
      </span>
      <span class="control" aria-hidden="true">{{
        playing === owner ? "■" : "▶"
      }}</span>
    </button>
    <small v-if="error" role="status"
      >Audio is unavailable in this browser.</small
    >
  </figure>
</template>
<script setup>
import { kyrieNotes } from "./responses";
import { elhbKyrie, harmonyPitch } from "./printedHarmony";
import HarmonyNote from "./HarmonyNote.vue";
import { watch } from "vue";
import { ref, onBeforeUnmount, onMounted, computed } from "vue";
import { displayState } from "@/helpers/displayPreferences";
import {
  activeNote,
  activeWord,
  instrument,
  playing,
  preview,
  stop,
  tunes,
} from "./player";
import { cNote, staffWidth, unitsPerEm } from "./staffLayout";
import { clef, sharp, filled, openHead } from "./musicSymbols";
import { musicPrefs } from "./settings";
const sound = computed(() =>
  instrument.value === "local"
    ? "On-device voice"
    : instrument.value === "piano"
      ? "Piano"
      : "Organ",
);
const props = defineProps({ lines: Array });
const owner = Symbol(),
  error = ref(false),
  fontRevision = ref(0);
const melody = computed(() =>
  kyrieNotes(musicPrefs.responses?.kyrie, tunes.kyrie),
);
const inG = computed(() => melody.value.includes(66));
// The 1912 Kyrie is printed in four parts; the other settings are unison.
const fourPart = computed(
  () =>
    musicPrefs.fourPart && melody.value.join() === kyrieNotes("elhb").join(),
);
const chord = (i, k) => elhbKyrie[i][k].split(" ").map(harmonyPitch);
watch(fourPart, () => {
  if (playing.value === owner) stop();
});
watch(melody, () => {
  if (playing.value === owner) stop();
});
async function play() {
  error.value = false;
  try {
    await preview(
      "kyrie",
      owner,
      melody.value,
      props.lines.map((l, i) => {
        const notes = melody.value.slice(i * 8, i * 8 + 7);
        return {
          text: l.content,
          notes,
          rowSpans: [
            {
              id: l.id,
              localStart: 0,
              localEnd: l.content.length,
              rowStart: 0,
              rowEnd: l.content.length,
            },
          ],
          noteMap: notes.map((midi, k) => [
            {
              group: i,
              note: k,
              midi,
              ...(fourPart.value ? { harmony: chord(i, k) } : {}),
            },
          ]),
          fourPart: fourPart.value,
        };
      }),
    );
  } catch {
    error.value = true;
  }
}
function redraw() {
  fontRevision.value++;
}
onMounted(() => document.fonts?.addEventListener("loadingdone", redraw));
onBeforeUnmount(() => {
  document.fonts?.removeEventListener("loadingdone", redraw);
  if (playing.value === owner) stop();
});
const ctx = document.createElement("canvas").getContext("2d");
function isNoteSung(part, index) {
  const note = activeNote.value;
  return Boolean(
    musicPrefs.singalong &&
    note &&
    note.owner === owner &&
    note.group === part.index &&
    note.note === index,
  );
}
function isSinging(part, note) {
  const word = activeWord.value;
  return (
    word &&
    word.id === part.id &&
    word.start < note.end &&
    word.end > note.start
  );
}
const systems = computed(() => {
  void fontRevision.value;
  void displayState.readingFont;
  const family =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--font-reading")
      .trim() || "serif";
  const parts = props.lines.map((line, i) => {
    const words = line.content.trim().split(/\s+/);
    const syllables = [
      words[0],
      words[1],
      words[2].slice(0, 3),
      words[2].slice(3),
      words[3].slice(0, 2),
      words[3].slice(2),
      words[4],
    ];
    let cursor = 0;
    const spans = syllables.map((piece) => {
      const start = line.content.indexOf(piece, cursor);
      const at = start >= 0 ? start : cursor;
      cursor = at + piece.length;
      return { start: at, end: at + piece.length };
    });
    const weight = line.line_type.startsWith("congregation") ? 600 : 400;
    ctx.font = weight + " 23px " + family;
    const notes = syllables.map((word, k) => {
      const pitch = melody.value[i * 8 + k];
      return {
        word,
        width: Math.max(17, ctx.measureText(word).width),
        y: 76 - 5 * cNote(pitch).step,
        step: cNote(pitch).step,
        ...(fourPart.value ? { harmony: chord(i, k) } : {}),
        ...spans[k],
      };
    });
    return { notes, id: line.id, weight, index: i };
  });
  const wideLetters = displayState.readingFont === "opendyslexic";
  function system(row) {
    let x = inG.value ? 60 : 48;
    const widths = row.map(
      (p) =>
        p.notes.reduce((a, b) => a + b.width, 0) + (wideLetters ? 104 : 84),
    );
    const span = Math.max(275, ...widths);
    for (const [index, p] of row.entries()) {
      p.start = x;
      const gap = (span - widths[index]) / 6;
      x += 10;
      p.notes.forEach((n, k) => {
        n.x = x + n.width / 2;
        x += n.width;
        if (k === 6) return;
        const space = ([2, 4].includes(k) ? (wideLetters ? 24 : 14) : 9) + gap;
        if ([2, 4].includes(k)) n.hyphen = x + space / 2;
        x += space;
      });
      x += 10;
    }
    return { width: x + 7, parts: row };
  }
  const full = system(parts);
  return full.width <= available.value ? [full] : parts.map((p) => system([p]));
});
const available = ref(0);
const holder = ref(null);
let observer;
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    available.value =
      (entry.contentRect.width * unitsPerEm) /
      parseFloat(getComputedStyle(holder.value).fontSize);
  });
  observer.observe(holder.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>
<style scoped>
.litany text.is-sung {
  font-weight: 700;
  fill: var(--accent);
}
.litany .note-sung {
  fill: var(--chant-highlight);
}
.litany .note-halo {
  fill: var(--chant-highlight-halo);
  pointer-events: none;
}
.litany {
  margin: 0.9em auto;
  break-inside: avoid;
  color: var(--ink);
}
figcaption {
  font-size: 0.8em;
  font-style: italic;
  text-align: center;
  color: var(--ink-soft);
  margin-bottom: 0.2em;
}
.sing {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0;
  gap: 0.35em;
  color: inherit;
  background: none;
  border: 0;
  font: inherit;
  cursor: pointer;
}
.systems {
  flex: 1;
  min-width: 0;
  display: block;
}
svg {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  margin: auto;
  overflow: visible;
}
svg + svg {
  margin-top: 0.45em;
}
text {
  font-size: 23px;
  font-family: var(--font-reading);
  text-anchor: middle;
  letter-spacing: normal;
}
.control {
  font: normal 0.55em system-ui;
  color: var(--ink-soft);
}
@media print {
  .control {
    display: none;
  }
}
</style>

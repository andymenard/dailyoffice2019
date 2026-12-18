<template>
  <span ref="host" class="abc-score" :aria-label="label" role="img"></span>
</template>
<script setup>
// SATB in standard notation, drawn by abcjs (MIT). Loaded only when four-part
// mode is on.
import { onMounted, ref, watch } from "vue";
const props = defineProps({
  abc: String,
  label: String,
  // Index of the soprano note sounding, or -1.
  active: { type: Number, default: -1 },
  // Staff width in abcjs units.
  width: { type: Number, default: 520 },
});
const emit = defineEmits(["width"]);
// abcjs draws 8 units to a staff space; this keeps SATB staves a little
// tighter than the 0.4 em of the single-line staves, as four parts need room.
const EM = 0.04;
const host = ref(null);
let melody = [];
async function draw() {
  const { renderAbc } = await import("abcjs");
  if (!host.value) return;
  renderAbc(host.value, props.abc, {
    add_classes: true,
    // The whole staff is a play button; notes are not selectable.
    selectTypes: false,
    foregroundColor: "currentColor",
    paddingtop: 0,
    paddingbottom: 0,
    paddingleft: 0,
    paddingright: 4,
    // abcjs spreads a line across the whole staff width, so give each
    // score room in proportion to its notes.
    staffwidth: props.width,
  });
  const svg = host.value.querySelector("svg");
  if (svg) {
    // Crop to what is drawn and size it in ems, so staves keep one scale
    // whatever their length and follow the text size.
    const box = svg.getBBox();
    svg.setAttribute(
      "viewBox",
      `${box.x - 2} ${box.y - 2} ${box.width + 4} ${box.height + 4}`,
    );
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.removeAttribute("aria-label");
    svg.setAttribute("aria-hidden", "true");
    svg.style.width = ((box.width + 4) * EM).toFixed(2) + "em";
    emit("width", (box.width + 4) * EM);
  }
  // Voices are numbered S, A, T, B from 0.
  melody = [...host.value.querySelectorAll(".abcjs-note.abcjs-v0")];
  highlight();
}
function highlight() {
  melody.forEach((el, i) =>
    el.classList.toggle("sounding", i === props.active),
  );
}
onMounted(draw);
watch(() => [props.abc, props.width], draw);
watch(() => props.active, highlight);
</script>
<style scoped>
.abc-score {
  display: block;
  max-width: 100%;
  color: inherit;
}
.abc-score :deep(svg) {
  display: block;
  max-width: 100%;
  height: auto;
  overflow: visible;
  pointer-events: none;
}
.abc-score :deep(.sounding) {
  fill: var(--accent, #b33);
  color: var(--accent, #b33);
}
</style>

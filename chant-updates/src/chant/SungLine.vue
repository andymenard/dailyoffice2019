<template>
  <div :class="{ row: dialogue }" class="sung-line">
    <div v-if="dialogue" class="column left">
      <p class="rubric">
        <em
          ><small>{{
            line.line_type === "leader_dialogue" ? "Officiant" : "People"
          }}</small></em
        >
      </p>
    </div>
    <div :class="{ 'column right': dialogue }">
      <span :data-line-id="line.id"></span>
      <p
        :class="[
          line.indented || '',
          { 'extra-space-before': line.extra_space_before },
        ]"
      >
        <sup v-if="!dialogue && line.preface">{{ line.preface }}&nbsp;</sup
        ><span
          v-for="(s, i) in pieces"
          :key="i"
          :class="{
            cue: s.accent,
            slur: s.slur,
            same: s.same,
            passing: s.optional,
            reciting: s.recite,
          }"
          >{{ s.text }}</span
        >
      </p>
    </div>
  </div>
</template>
<script setup>
import { computed } from "vue";
const props = defineProps({ line: Object });
const dialogue = computed(() => props.line.line_type.endsWith("_dialogue"));
const pieces = computed(() => {
  const { content, marks = [] } = props.line;
  let pos = 0,
    items = [];
  for (const m of marks) {
    items.push(
      { text: content.slice(pos, m.start) },
      { ...m, text: content.slice(m.start, m.end) },
    );
    pos = m.end;
  }
  items.push({ text: content.slice(pos).replace(/ \*$/, "\u00a0*") });
  return items;
});
</script>
<style scoped>
.cue {
  font-weight: 600;
}
html[data-reading-font="opendyslexic"] .cue {
  font-weight: 700;
}
.slur {
  font-style: italic;
}
.reciting {
  text-decoration: overline;
}
.passing {
  text-decoration: underline dotted;
  text-underline-offset: 0.16em;
}
.same {
  text-decoration: underline;
  text-underline-offset: 0.14em;
}
</style>

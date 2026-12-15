<template>
  <div :data-section="module.name" v-for="module in prepared" :key="module.name">
    <div
      v-for="(line, index) in module.lines.filter(
        (l) => l.line_type !== 'speaker' && !l.inKyrie,
      )"
      :data-kind="line.line_type" :key="`${index}-${line.content}`"
      :class="{ 'chant-line': line.score && role === 'leader' }"
    >
      <Staff v-if="line.score" :score="line.score" :cantor="line.cantor" :local-lines="line.localLines" :formula="line.formula"
        :split="role === 'leader' && line.line_type.endsWith('_dialogue')"
        :speaker="line.line_type === 'leader_dialogue' ? 'Officiant' : line.line_type === 'congregation_dialogue' ? 'People' : ''"
      />
      <Kyrie v-if="line.kyrieLines" :lines="line.kyrieLines" />
      <SungLine v-else-if="line.sung" :line="line" />
      <template v-else>
        <OfficeHeading v-if="line.line_type === 'heading'" :line="line" />
        <OfficeSubheading v-if="line.line_type === 'subheading'" :line="line" />
        <OfficeCitation v-if="line.line_type === 'citation'" :line="line" />
        <OfficeHTML
          v-if="line.line_type === 'html' || line.line_type === 'audio'"
          :line="line"
        />
        <OfficeLeader
          v-if="line.line_type === 'leader' || line.line_type === 'reader'"
          :line="line"
        />
        <OfficeLeaderDialogue
          v-if="line.line_type === 'leader_dialogue'"
          :line="line"
        />
        <OfficeCongregation
          v-if="line.line_type === 'congregation'"
          :line="line"
        />
        <OfficeCongregationDialogue
          v-if="line.line_type === 'congregation_dialogue'"
          :line="line"
        />
        <OfficeRubric v-if="line.line_type === 'rubric'" :line="line" />
        <OfficeSpacer v-if="line.line_type === 'spacer'" />
      </template>
    </div>
  </div>
</template>

<script setup>
import OfficeCitation from "@/components/OfficeCitation.vue";
import OfficeCongregation from "@/components/OfficeCongregation.vue";
import OfficeCongregationDialogue from "@/components/OfficeCongregationDialogue.vue";
import OfficeHTML from "@/components/OfficeHTML.vue";
import OfficeHeading from "@/components/OfficeHeading.vue";
import OfficeLeader from "@/components/OfficeLeader.vue";
import OfficeLeaderDialogue from "@/components/OfficeLeaderDialogue.vue";
import OfficeRubric from "@/components/OfficeRubric.vue";
import OfficeSpacer from "@/components/OfficeSpacer.vue";
import OfficeSubheading from "@/components/OfficeSubheading.vue";

/*
  The lines of an office, drawn with the book styles. Used by the office
  page and by the book reader.
*/
import Kyrie from "@/chant/Kyrie.vue";
import Staff from "@/chant/Staff.vue";
import SungLine from "@/chant/SungLine.vue";
import { computed } from "vue";
import { prepare } from "@/chant/music";
import { role,musicPrefs } from "@/chant/settings";
import { displayState } from "@/helpers/displayPreferences";
const props = defineProps({
  modules: { type: Array, default: () => [] },
});
const prepared = computed(() =>
  displayState.chantMode ? prepare(props.modules, role.value,musicPrefs) : props.modules,
);
</script>
<style scoped>
.chant-line {
  container: chantline / inline-size;
  break-inside: avoid;
}
</style>

<template>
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
</template>

<script setup>
import Kyrie from "@/chant/Kyrie.vue";
import SungLine from "@/chant/SungLine.vue";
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

defineProps({
  line: { type: Object, required: true },
});
</script>

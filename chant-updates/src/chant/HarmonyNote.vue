<template>
  <g
    :transform="`translate(${x} ${76 - step * 5})`"
    :class="{ 'formula-note': true, 'is-sung': active }"
  >
    <path
      v-for="ledger in ledgers"
      :key="ledger"
      :d="recite ? `M-19 ${ledger}h38` : `M-11 ${ledger}h22`"
      stroke="currentColor"
      stroke-width="1"
    />
    <path
      v-if="accidental === 'sharp'"
      :d="sharp"
      transform="translate(-20 0) scale(.027 -.027)"
    />
    <path
      v-else-if="accidental === 'natural'"
      d="M-17 -14v19l7 -3v-8l-7 3 M-10 2v11"
      stroke="currentColor"
      stroke-width="1.5"
      fill="none"
    />
    <path
      v-else-if="accidental === 'flat'"
      d="M-17 -19V5Q-3 -1 -10 -6Q-17 -9 -17 -3"
      stroke="currentColor"
      stroke-width="1.5"
      fill="none"
    />
    <rect v-if="recite" x="-14" y="-4" width="28" height="8" />
    <path
      v-else
      :d="open ? openHead : filled"
      :transform="
        optional
          ? 'translate(-4 0) scale(.026 -.026)'
          : 'translate(-6 0) scale(.04 -.04)'
      "
    />
  </g>
</template>
<script setup>
import { computed } from "vue";
import { sharp, openHead, filled } from "./musicSymbols";
const props = defineProps({
  x: Number,
  step: Number,
  accidental: String,
  recite: Boolean,
  open: Boolean,
  optional: Boolean,
  active: Boolean,
});
const ledgers = computed(() => {
  const lines = [];
  const { step } = props;
  if (step < 2) for (let s = 0; s >= step; s -= 2) lines.push((step - s) * 5);
  else if (step > 10)
    for (let s = 12; s <= step; s += 2) lines.push((step - s) * 5);
  return lines;
});
</script>

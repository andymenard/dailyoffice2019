<template>
  <label class="chant-tool"
    >♫ Chant
    <select
      aria-label="Chant notation"
      :value="displayState.chantMode ? role : 'off'"
      @change="choose($event.target.value)"
    >
      <option value="book">People</option>
      <option value="leader">Officiant</option>
      <option value="off">Off</option>
    </select>
  </label>
  <label class="chant-tool" v-if="displayState.chantMode"
    >Pitch
    <select
      aria-label="Playback pitch in semitones"
      :value="transpose"
      @change="changePitch(Number($event.target.value))"
    >
      <option v-for="n in offsets" :key="n" :value="n">
        {{
          n === 0
            ? "As written"
            : (n > 0 ? "+" : "−") +
              Math.abs(n) +
              " semitone" +
              (Math.abs(n) === 1 ? "" : "s")
        }}
      </option>
    </select>
  </label>
  <MusicOptions v-if="displayState.chantMode" />
  <label class="chant-tool"
    >Print
    <select aria-label="Print booklet contents" v-model="part">
      <option value="all">Whole office</option>
      <option value="ordinary">Ordinary</option>
      <option value="daily">Daily insert</option>
    </select>
  </label>
  <button
    class="chant-tool"
    type="button"
    @click="printBooklet(title, date, part)"
  >
    Print legal booklet
  </button>
  <a
    class="chant-tool"
    href="/dailyoffice2019/print.html"
    target="_blank"
    rel="noopener"
    >Morning Prayer kit &amp; singing guide</a
  >
</template>
<script setup>
import MusicOptions from "./MusicOptions.vue";
import { ref } from "vue";
import { transpose, changePitch } from "./player";
import { printBooklet } from "./booklet";
defineProps({ title: String, date: String });
const part = ref("all"),
  offsets = Array.from({ length: 25 }, (_, i) => i - 12);

import { displayState } from "@/helpers/displayPreferences";
import { role, choose } from "./settings";
</script>
<style scoped>
.chant-tool {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--ink);
  border: 1px solid var(--rule);
  border-radius: var(--radius-pill);
  min-height: 2.25rem;
  font-size: var(--text-sm);
  padding: 0.2rem 0.7rem;
  text-decoration: none;
}
button.chant-tool {
  background: transparent;
  cursor: pointer;
}
select {
  background: transparent;
  color: inherit;
  font: inherit;
  border: 0;
  width: auto;
  padding: 0.15rem;
  cursor: pointer;
}
option {
  background: var(--paper);
  color: var(--ink);
}
</style>

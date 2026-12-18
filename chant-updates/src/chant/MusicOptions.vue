<template>
  <component
    :is="embedded ? 'div' : 'details'"
    class="music-options"
    :class="{ 'music-options--embedded': embedded }"
  >
    <summary v-if="!embedded">
      Music · {{ books[p.book] }}{{ count ? " + " + count + " custom" : "" }}
    </summary>
    <div class="options">
      <label
        >Playback<select
          :value="instrument"
          @change="changeInstrument($event.target.value)"
        >
          <option value="organ">Organ</option>
          <option value="piano">Piano</option>
          <option value="local">On-device voice</option>
        </select></label
      >
      <label class="singalong-option">
        <span>Four-part harmony (SATB)</span>
        <input type="checkbox" v-model="p.fourPart" />
      </label>
      <label class="singalong-option">
        <span>Highlight words as they are sung</span>
        <input type="checkbox" v-model="p.singalong" />
      </label>
      <div class="radios">
        <strong>Psalms</strong
        ><label
          ><input type="radio" v-model="psalmStyle" value="simple" />
          Simple</label
        ><label
          ><input type="radio" v-model="psalmStyle" value="gregorian" />
          Gregorian</label
        ><label
          ><input type="radio" v-model="psalmStyle" value="anglican" />
          Anglican</label
        >
      </div>
      <div class="accompaniment-buttons">
        <strong>Accompaniment · large notes with letter names</strong>
        <button type="button" @click="viewSheet">View full screen</button
        ><button type="button" @click="printSheet">Print</button>
      </div>
      <p v-if="printStatus" role="status">{{ printStatus }}</p>
      <p class="defaults-note">
        Canticles and responses follow the Book of Common Praise (Canada, 1938)
        wherever it has a setting.
      </p>
      <details class="advanced">
        <summary>Advanced settings</summary>
        <ChantParts />
        <label
          >Canticle book<select
            aria-label="Canticle book"
            v-model="p.book"
            @change="p.overrides = {}"
          >
            <option v-for="(title, k) in books" :value="k" :key="k">
              {{ title }}
            </option>
          </select></label
        >
        <p>
          Choose a preferred book. Where a setting is unavailable, the source
          shown is for the same canticle in another collection. Changing books
          resets individual canticle choices.
        </p>
        <label class="singalong-option">
          <span>Common reciting note</span>
          <input type="checkbox" v-model="p.commonRecitation" />
        </label>
        <p>
          Moves every canticle and psalm tone so it starts reciting on C. A
          chant that would climb too high recites on the C an octave lower. The
          default uses each chant’s printed key.
        </p>
        <label v-if="p.anglican"
          >Anglican chant<select v-model="p.chant">
            <option value="auto">
              Automatic · a different chant each psalm
            </option>
            <option value="cathedral">
              The Cathedral Psalter (1890) · its chant for each psalm
            </option>
            <option v-for="key in anglicanChants" :key="key" :value="key">
              {{ catalog[key][0] }}
            </option>
          </select></label
        >
        <p v-if="p.anglican">
          Single chants with their printed four-part harmony. Turn on SATB to
          see and hear all four voices. The pointing of the psalms is editorial.
        </p>
        <p v-if="p.anglican && p.chant === 'cathedral'">
          The single and double chants appointed in The Cathedral Psalter (New
          York, 1890), transcribed so far for Psalms 1–29; later psalms use the
          automatic choice. Where the book gives a chant by a composer who died
          after 1901, another chant it prints for that psalm is used.
        </p>
        <label v-if="p.gregorian"
          >St. Bernard tone<select v-model="p.mode">
            <option value="auto">Automatic · first appointed psalm</option>
            <option v-for="mode in psalmModes" :key="mode" :value="mode">
              {{ catalog[mode][0] }}
            </option>
          </select></label
        >
        <div v-if="p.gregorian" class="psalter-source">
          <label>
            St. Bernard printed pointing
            <input
              type="file"
              accept="application/pdf,.pdf"
              :disabled="importing"
              @change="loadPsalter"
            />
          </label>
          <p v-if="p.psalter">Printed cues loaded on this device.</p>
          <p v-if="status" role="status">{{ status }}</p>
          <button
            v-if="p.psalter"
            type="button"
            :disabled="importing"
            @click="clearPsalter"
          >
            Clear printed pointing
          </button>
          <p>
            Choose the
            <a
              href="https://sttims.squarespace.com/s/Bernard-PSALTER-2-3.pdf"
              target="_blank"
              rel="noopener"
              >St. Bernard Psalter PDF</a
            >. Automatic tone selection follows the imported print where a verse
            matches. Other verses use automatic pointing.
          </p>
        </div>
        <details>
          <summary>Preces and responses</summary>
          <p>
            Choose each part independently. The 2019 words stay the same when
            you change music or canticle books.
          </p>
          <label v-for="[key, title, choices] in responseGroups" :key="key">
            {{ title }}
            <select
              :aria-label="title + ' setting'"
              :value="
                effectiveResponses(p.responses, p.fourPart)[key] ||
                defaults[key] ||
                'office'
              "
              @change="setResponse(key, $event.target.value)"
            >
              <option v-if="!duplicate(key)" value="office">
                {{ officeLabels[key] || "Office setting" }}
              </option>
              <option v-for="(label, id) in choices" :key="id" :value="id">
                {{ label }}
              </option>
            </select>
          </label>
          <p>
            The collect tone follows the 2019 Altar Book. Its cadences follow
            punctuation and may need adjustment when spoken phrasing differs.
            The default dismissal uses the 1901 Archer and Reed call and the
            1918 Common Service Book reply. Easter extensions are editorial.
            Palmer’s 1899 plainsong remains available. The 1912 Kyrie and
            alternate dismissal reply come from the Evangelical Lutheran Hymn
            Book. The 1912 call is editorial. The Grace follows Archer and
            Reed’s 1901 setting, and the Ephesians doxology follows Gregory
            (1905), with adapted pointing. Hopkins follows the ferial service at
            Temple Church. The C version keeps a common reciting pitch. Merbecke
            follows the 1550 Mattins. Both use adapted pointing.
          </p>
          <button
            v-if="Object.keys(p.responses).length"
            type="button"
            @click="p.responses = {}"
          >
            Reset responses
          </button>
        </details>
        <details>
          <summary>Mix and match canticles</summary>
          <label v-for="[title, id] in songs" :key="id"
            >{{ title }}
            <select
              :disabled="choices(id).length === 1"
              :aria-label="title + ' melody'"
              :value="p.overrides[id] || ''"
              @change="override(id, $event.target.value)"
            >
              <option value="">
                Default · {{ catalog[selection(id, { book: p.book })][0] }}
              </option>
              <option
                v-for="key in choices(id).filter(
                  (k) =>
                    k !== selection(id, { book: p.book }) ||
                    p.overrides[id] === k,
                )"
                :value="key"
                :key="key"
              >
                {{ catalog[key][0] }}
              </option>
            </select></label
          >
          <button v-if="count" type="button" @click="p.overrides = {}">
            Reset individual choices
          </button>
        </details>
        <p>
          An overline marks a line on the reciting pitch. Bold matches a tick
          below the staff. Italics join two or more notes on one syllable.
          Follow a dashed slur only when the syllable is italic. A solid
          underline joins syllables on one pitch. A dotted underline matches a
          parenthesized note with a dashed tick. The organ follows the same
          syllables as the voice.
        </p>
        <button type="button" @click="resetAll">
          Restore default settings
        </button>
      </details>
    </div>
  </component>
</template>
<script setup>
import ChantParts from "./ChantParts.vue";
import {
  responseGroups,
  defaults,
  officeLabels,
  effectiveResponses,
} from "./responses";
import { instrument, changeInstrument } from "./player";
import { printAccompaniment, openAccompaniment } from "./accompaniment";
defineProps({ embedded: { type: Boolean, default: false } });
import { computed, ref } from "vue";
import { musicPrefs as p, setPsalter } from "./settings";
import {
  songs,
  books,
  catalog,
  selection,
  psalmModes,
  choices,
  anglicanChants,
} from "./repertoire";
const printStatus = ref("");
// Prints every staff of the office on screen, large, with each note's name.
async function printSheet() {
  printStatus.value = (await printAccompaniment())
    ? ""
    : "Open an office with chant on to print its accompaniment.";
}
// Full screen, to scroll through on an iPad or other tablet.
function viewSheet() {
  printStatus.value = openAccompaniment()
    ? ""
    : "Open an office with chant on to see its accompaniment.";
}
// Back to the 1938 defaults; what to chant and playback stay as chosen.
function resetAll() {
  Object.assign(p, {
    book: "1938",
    overrides: {},
    responses: {},
    gregorian: false,
    anglican: false,
    mode: "auto",
    chant: "auto",
    commonRecitation: false,
    fourPart: false,
    singalong: true,
  });
}
const psalmStyle = computed({
  get: () => (p.anglican ? "anglican" : p.gregorian ? "gregorian" : "simple"),
  set: (value) => {
    p.gregorian = value === "gregorian";
    p.anglican = value === "anglican";
  },
});
const importing = ref(false);
const status = ref("");
async function loadPsalter(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  importing.value = true;
  status.value = "Reading PDF…";
  try {
    const { importPsalter } = await import("./importPsalter");
    const pages = await importPsalter(file, (page, total) => {
      status.value = `Reading page ${page} of ${total}…`;
    });
    setPsalter(pages);
    status.value = "";
  } catch (error) {
    status.value = error.message || "The PDF could not be read.";
  } finally {
    importing.value = false;
    event.target.value = "";
  }
}
function clearPsalter() {
  setPsalter(null);
  status.value = "";
}
const count = computed(() => Object.keys(p.overrides).length);
function override(id, v) {
  if (v) p.overrides[id] = v;
  else delete p.overrides[id];
}
function duplicate(key) {
  return ["preces", "dismiss"].includes(key);
}
function setResponse(key, value) {
  if (value) p.responses[key] = value;
  else delete p.responses[key];
}
</script>
<style scoped>
.music-options {
  border: 1px solid var(--rule);
  border-radius: 1.1rem;
  font-size: var(--text-sm);
  max-width: 100%;
  color: var(--ink);
  text-align: left;
}
.music-options[open] {
  width: min(100%, 36rem);
}
.music-options--embedded {
  border: 0;
  border-radius: 0;
  max-width: none;
}
.music-options--embedded .options {
  padding: 0;
  max-height: none;
  overflow: visible;
}
summary {
  cursor: pointer;
  padding: 0.48rem 0.85rem;
}
.options {
  padding: 0 1rem 1rem;
  max-height: 62vh;
  overflow: auto;
}
.options label,
.radios {
  display: flex;
  gap: 0.45rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 0.35rem 0;
}
.radios {
  justify-content: flex-start;
  gap: 1rem;
}
.options p {
  margin: 0.4em 0;
  font-size: 0.93em;
  line-height: 1.45;
  color: var(--ink-soft);
}
.options details {
  border-block: 1px solid var(--rule);
}
.options details summary {
  padding-left: 0;
}
.advanced {
  margin-top: 0.6rem;
}
.accompaniment-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
}
.accompaniment-buttons strong {
  flex-basis: 100%;
  font-weight: 600;
}
.advanced > summary {
  font-weight: 600;
}
.advanced details {
  margin-inline-start: 0.6rem;
}
select,
button {
  font: inherit;
  background: var(--paper);
  color: var(--ink);
  border: 1px solid var(--rule);
  border-radius: 0.4em;
  padding: 0.4rem;
  max-width: 100%;
}
</style>

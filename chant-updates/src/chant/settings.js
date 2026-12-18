import { readResponses } from "./responses";
import { ref } from "vue";
import { setChantMode } from "@/helpers/displayPreferences";
export const role = ref("book");
try {
  if (localStorage.getItem("chantEdition") === "leader") role.value = "leader";
} catch {}
export function choose(value) {
  if (value !== "off") {
    role.value = value;
    try {
      localStorage.setItem("chantEdition", value);
    } catch {}
  }
  setChantMode(value !== "off");
}
import { reactive, watch } from "vue";
import {
  books,
  choices,
  psalmModes,
  anglicanChants,
  CATHEDRAL,
} from "./repertoire";
// Bumped when the defaults change, so saved choices made under the old
// defaults give way to the new ones once.
const DEFAULTS = 1938;
export const musicPrefs = reactive({
  book: "1938",
  overrides: {},
  responses: {},
  disabled: [],
  gregorian: false,
  mode: "auto",
  // Anglican psalms: a single chant, or "auto" to vary it by psalm.
  anglican: false,
  chant: "auto",
  singalong: true,
  commonRecitation: false,
  fourPart: false,
  psalter: null,
});
try {
  const pref = JSON.parse(localStorage.getItem("office-music-v1") || "{}");
  if (Array.isArray(pref.disabled))
    musicPrefs.disabled = pref.disabled.filter(
      (key) => typeof key === "string",
    );
  const current = pref.defaults === DEFAULTS;
  if (current) musicPrefs.responses = readResponses(pref.responses);
  if (current && Object.hasOwn(books, pref.book)) musicPrefs.book = pref.book;
  musicPrefs.gregorian = pref.gregorian === true;
  if (psalmModes.includes(pref.mode)) musicPrefs.mode = pref.mode;
  musicPrefs.anglican = pref.anglican === true && !musicPrefs.gregorian;
  if (anglicanChants.includes(pref.chant) || pref.chant === CATHEDRAL)
    musicPrefs.chant = pref.chant;
  if (pref.singalong === false) musicPrefs.singalong = false;
  // The older preference object saved its common-C default automatically.
  // Start in the printed key once, then remember subsequent explicit choices.
  if (pref.publishedKeyDefault === true && pref.commonRecitation === true)
    musicPrefs.commonRecitation = true;
  musicPrefs.fourPart = pref.fourPart === true;
  for (const [id, v] of Object.entries(pref.overrides || {}))
    if (choices(id).includes(v)) musicPrefs.overrides[id] = v;
} catch {}
const psalterKey = "office-bernard-pointing-v1";
try {
  const saved = JSON.parse(localStorage.getItem(psalterKey) || "null");
  if (
    Array.isArray(saved) &&
    saved.every(
      (page) =>
        typeof page.text === "string" &&
        page.text.length === page.styles?.length,
    )
  )
    musicPrefs.psalter = saved;
} catch {}
export function setPsalter(pages) {
  if (pages) localStorage.setItem(psalterKey, JSON.stringify(pages));
  else localStorage.removeItem(psalterKey);
  musicPrefs.psalter = pages;
}
watch(musicPrefs, (p) => {
  try {
    localStorage.setItem(
      "office-music-v1",
      JSON.stringify({
        ...p,
        psalter: undefined,
        publishedKeyDefault: true,
        defaults: DEFAULTS,
      }),
    );
  } catch {}
});

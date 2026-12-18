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
import { books, choices, psalmModes } from "./repertoire";
export const musicPrefs = reactive({
  book: "mixed",
  overrides: {},
  responses: {},
  disabled: [],
  gregorian: false,
  mode: "auto",
  singalong: true,
  commonRecitation: true,
});
try {
  const pref = JSON.parse(localStorage.getItem("office-music-v1") || "{}");
  if (Array.isArray(pref.disabled))
    musicPrefs.disabled = pref.disabled.filter(
      (key) => typeof key === "string",
    );
  musicPrefs.responses = readResponses(pref.responses);
  if (Object.hasOwn(books, pref.book)) musicPrefs.book = pref.book;
  musicPrefs.gregorian = pref.gregorian === true;
  if (psalmModes.includes(pref.mode)) musicPrefs.mode = pref.mode;
  if (pref.singalong === false) musicPrefs.singalong = false;
  if (pref.commonRecitation === false) musicPrefs.commonRecitation = false;
  for (const [id, v] of Object.entries(pref.overrides || {}))
    if (choices(id).includes(v)) musicPrefs.overrides[id] = v;
} catch {}
watch(musicPrefs, (p) => {
  try {
    localStorage.setItem("office-music-v1", JSON.stringify(p));
  } catch {}
});

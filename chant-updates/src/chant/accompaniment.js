// The large-note accompaniment sheet: printed, or shown full screen to
// scroll through on a tablet. Only one office view on a page draws the
// sheet, so it appears once even when the book reader is open.
import { ref, nextTick } from "vue";
export const printingSheet = ref(false);
export const viewingSheet = ref(false);
export const sheetOwner = ref(null);
// Note size on screen; printing always uses 1.
export const sheetScale = ref(1.25);
try {
  const saved = Number(localStorage.getItem("accompaniment-scale"));
  if (saved >= 0.75 && saved <= 2) sheetScale.value = saved;
} catch {}
export function setSheetScale(value) {
  sheetScale.value = Math.min(2, Math.max(0.75, Math.round(value * 4) / 4));
  try {
    localStorage.setItem("accompaniment-scale", String(sheetScale.value));
  } catch {}
}
export async function printAccompaniment() {
  if (!sheetOwner.value) return false;
  printingSheet.value = true;
  await nextTick();
  const root = document.documentElement;
  root.classList.add("accompaniment-print");
  const done = () => {
    root.classList.remove("accompaniment-print");
    printingSheet.value = false;
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
  return true;
}
// Keep the screen on while the sheet is open (where the browser allows).
let wakeLock = null;
async function holdScreen() {
  try {
    wakeLock = await navigator.wakeLock?.request("screen");
  } catch {
    wakeLock = null;
  }
}
function onVisible() {
  if (viewingSheet.value && document.visibilityState === "visible")
    holdScreen();
}
export function openAccompaniment() {
  if (!sheetOwner.value) return false;
  viewingSheet.value = true;
  document.documentElement.classList.add("accompaniment-open");
  holdScreen();
  document.addEventListener("visibilitychange", onVisible);
  return true;
}
export function closeAccompaniment() {
  viewingSheet.value = false;
  document.documentElement.classList.remove("accompaniment-open");
  document.removeEventListener("visibilitychange", onVisible);
  wakeLock?.release?.().catch(() => {});
  wakeLock = null;
}

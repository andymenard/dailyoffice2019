// Printing the large-note accompaniment sheet. Only one office view on a
// page draws the sheet, so it prints once even when the book reader is open.
import { ref, nextTick } from "vue";
export const printingSheet = ref(false);
export const sheetOwner = ref(null);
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

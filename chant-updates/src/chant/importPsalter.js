import { psalmModes } from "./repertoire";
import { psalterLetters } from "./psalterPointing";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url&no-inline";

GlobalWorkerOptions.workerSrc = workerUrl;

export async function importPsalter(file, progress) {
  const task = getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    fontExtraProperties: true,
    disableFontFace: true,
    isEvalSupported: false,
  });
  try {
    const document = await task.promise;
    const pages = [];
    let marked = 0;
    let psalm = 0;
    let mode = null;
    let title = false;
    for (let n = 1; n <= document.numPages; n++) {
      const page = await document.getPage(n);
      const content = await page.getTextContent();
      if (
        n <= 10 &&
        psalterLetters(
          content.items.map((item) => item.str || "").join(" "),
        ).includes("bernardpsalter")
      )
        title = true;
      // Font objects expose embedded PostScript names, including their weight.
      await page.getOperatorList();
      const markers = content.items
        .flatMap((item) => {
          const label = (item.str || "").replace(/\s/g, "").toLowerCase();
          const tone =
            label === "tonusperegrinus"
              ? "peregrinus"
              : label.startsWith("tone")
                ? label.slice(4).replace(/^1\./, "I.").toUpperCase()
                : null;
          return psalmModes.includes(tone)
            ? [{ mode: tone, y: item.transform[5] }]
            : [];
        })
        .sort((a, b) => b.y - a.y);
      const previousMode = mode;
      let text = "",
        styles = "";
      const flush = () => {
        if (text && psalm) pages.push({ psalm, mode, text, styles });
        text = "";
        styles = "";
      };
      for (const item of content.items) {
        if (!item.str || !page.commonObjs.has(item.fontName)) continue;
        const name = page.commonObjs.get(item.fontName).name || "";
        const letters = psalterLetters(item.str);
        // The 150 psalm headings use a large standalone numeral. Ignore
        // front matter and running page headers; retain the current psalm
        // on continuation pages, including the divisions of Psalm 119.
        const heading =
          /^\s*\d{1,3}\s*$/.test(item.str) &&
          item.height >= 18 &&
          item.height <= 24 &&
          Number(item.str);
        if (
          item.transform[5] < 40 ||
          markers.some(
            (marker) =>
              marker.y === item.transform[5] &&
              item.str.replace(/\s/g, "").toLowerCase().startsWith("ton"),
          )
        )
          continue;
        const marker = markers.findLast((m) => item.transform[5] < m.y);
        const itemMode = marker?.mode || previousMode;
        if (mode !== itemMode) {
          flush();
          mode = itemMode;
        }
        if (title && heading && heading === psalm + 1) {
          flush();
          psalm = heading;
        }
        if (!psalm || heading) continue;
        const style = /caslon.*bold/i.test(name)
          ? "b"
          : /caslon.*italic/i.test(name)
            ? "i"
            : "r";
        text += letters;
        styles += style.repeat(letters.length);
      }
      if (/[bi]/.test(styles)) marked++;
      flush();
      if (markers.length) mode = markers.at(-1).mode;
      page.cleanup();
      progress?.(n, document.numPages);
    }
    if (!title || psalm !== 150 || marked < 30)
      throw new Error("Choose the text-based St. Bernard Psalter PDF.");
    return pages;
  } finally {
    await task.destroy();
  }
}

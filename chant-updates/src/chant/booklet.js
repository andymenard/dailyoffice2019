import { reactive } from "vue";
// Shared with the site menu so Print controls can live in one place.
export const printContext = reactive({
  available: false,
  title: "",
  date: "",
  part: "all",
});
// Facing panels in printer order. Zero-based pages, padded on the back.
export function sides(count) {
  const n = Math.ceil(count / 4) * 4;
  return Array.from({ length: n / 2 }, (_, i) =>
    i % 2 ? [i, n - 1 - i] : [n - 1 - i, i],
  );
}
const css = `
@page {size:14in 8.5in;margin:0}
*{box-sizing:border-box}
body{color:black;background:#ddd;margin:0;font-size:12pt;line-height:1.24;overflow-wrap:anywhere}
nav{position:sticky;top:0;background:white;padding:1em;font:15px system-ui;z-index:2}
nav button{font:inherit;padding:.4em 1em;margin-right:1em}
section{width:14in;display:flex;background:white;margin:1em auto;break-after:page}
section:last-child{break-after:auto}
article{width:7in;height:8.49in;padding:.46in .56in .53in;position:relative;background:white;flex:none}
footer{position:absolute;bottom:.21in;width:100%;left:0;text-align:center;font-size:10pt}
h1,h2,h4,h5,figcaption,.instruction{text-align:center;font-weight:normal;margin:.65em 0 .35em}
h1,h2{text-transform:uppercase;letter-spacing:.12em;font-size:1em}
h1{font-size:1.38em;margin-top:.3in}h4,figcaption,.instruction{font-style:italic}
h5{text-align:right}h5,figcaption,.instruction,.rubric,sup{font-size:.82em}
p{margin:.15em 0}.row{display:flex}.left{text-align:right;flex:0 0 5.2em;padding-right:.75em}.right{flex:1}
.indent,.indented,.indent-1{padding-left:1.4em}
.cue,strong{font-weight:600}.slur{font-style:italic}.same{text-decoration:underline}.reciting{text-decoration:overline}.passing{text-decoration:underline dotted;text-underline-offset:.16em}
figure{margin:.45em auto .2em}.split{margin-left:5.2em}
figure button,.notation,img,.systems,svg{width:100%;height:auto;display:block;border:0;background:none;color:black;padding:0;margin:0;font:inherit}
.audition{width:var(--score-width);max-width:100%;margin-inline:auto}
.split .audition,.reply .audition{margin-inline:0}
.notation.repeat{width:64.28%;margin:.25em auto 0}
.systems svg{margin-inline:auto}.systems svg+svg{margin-top:.45em}
svg{max-width:100%;overflow:visible}svg text{font-size:23px;text-anchor:middle}
.instruction{display:block}.listen,.control,[role=status],audio,.footnotes{display:none}
[data-kind=spacer]{height:.35em}[data-kind=html] p{margin:.4em 0}
@media print{body{background:white}nav{display:none}section{margin:0}}
`;
function sliceAt(row, node, at) {
  const range = row.ownerDocument.createRange();
  range.selectNodeContents(row);
  range.setStart(node, at);
  const rest = row.cloneNode(false);
  rest.append(range.extractContents());
  return rest;
}
// Split readings only at word boundaries, retaining verse numbers and emphasis.
function fit(row, full) {
  const walk = row.ownerDocument.createTreeWalker(row, 4),
    ends = [];
  while (walk.nextNode()) {
    const node = walk.currentNode;
    for (const m of node.data.matchAll(/\s+/g))
      ends.push([node, m.index + m[0].length]);
  }
  let lo = -1,
    hi = ends.length;
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / 2),
      copy = row.cloneNode(true);
    const range = row.ownerDocument.createRange();
    range.selectNodeContents(row);
    range.setEnd(...ends[mid]);
    copy.replaceChildren(range.cloneContents());
    row.replaceWith(copy);
    if (full()) hi = mid;
    else lo = mid;
    copy.replaceWith(row);
  }
  if (lo < 0) return null;
  return sliceAt(row, ...ends[lo]);
}
export async function printBooklet(title, date, part) {
  const source = document.querySelector(".office #main");
  if (!source?.children.length) return;
  const win = window.open("", "_blank");
  if (!win) {
    window.alert("Allow pop-ups for this site to preview your booklet.");
    return;
  }
  win.opener = null;
  const d = win.document;
  d.title = title + " · " + (part === "ordinary" ? "Ordinary" : date);
  const make = (tag, text) => {
    const el = d.createElement(tag);
    if (text) el.textContent = text;
    return el;
  };
  const nav = make("nav", "Preparing the booklet…");
  d.body.append(nav);
  try {
    const fonts = [];
    for (const s of document.styleSheets) {
      try {
        for (const rule of s.cssRules)
          if (rule.type === 5) fonts.push(rule.cssText);
      } catch {}
    }
    d.head.append(make("style", fonts.join("\n") + css));
    const style = getComputedStyle(source);
    d.body.style.fontFamily = style.fontFamily;
    d.body.style.fontSize =
      12 *
        Math.max(
          0.9,
          Math.min(
            1.5,
            parseFloat(style.getPropertyValue("--reading-scale")) || 1,
          ),
        ) +
      "pt";
    const staging = make("article");
    d.body.append(staging);
    const rows = [
      make("h1", title),
      make(
        "h4",
        part === "ordinary"
          ? "Ordinary"
          : (part === "daily" ? "Daily insert · " : "") + date,
      ),
    ];
    for (const mod of source.querySelectorAll(":scope > [data-section]")) {
      let daily =
        /Opening Sentence|Psalm|Reading|Scripture|Collect|Intercession/i.test(
          mod.dataset.section,
        );
      const children = Array.from(mod.children).flatMap((node) =>
        node.matches("[data-chant-group]")
          ? Array.from(node.children)
          : [node],
      );
      const collects =
        mod.dataset.section === "Prayers"
          ? children.findIndex(
              (n) =>
                n.dataset.kind === "leader_dialogue" &&
                /Let us pray/i.test(n.textContent),
            )
          : -1;
      for (const [idx, original] of children.entries()) {
        if (collects >= 0 && idx > collects) daily = true;
        if (part !== "all" && daily !== (part === "daily")) continue;
        const row = d.importNode(original, true);
        row
          .querySelectorAll(
            "script,iframe,audio,video,.control,.listen,[role=status]",
          )
          .forEach((n) => n.remove());
        if (
          row.textContent.trim() ||
          row.querySelector("img,svg") ||
          row.dataset.kind === "spacer"
        )
          rows.push(row);
      }
    }
    if (rows.length === 2)
      throw Error(
        "No separate daily sections are available for these settings.",
      );
    staging.append(...rows);
    await Promise.all([...d.images].map((im) => im.decode()));
    void staging.offsetHeight;
    await d.fonts.ready;
    staging.remove();
    const pages = [];
    function page() {
      const p = make("article"),
        content = make("div");
      content.style.cssText = "height:100%;display:flow-root";
      p.append(content, make("footer", String(pages.length + 1)));
      d.body.append(p);
      pages.push(p);
      return content;
    }
    let panel = page();
    const full = () => panel.scrollHeight > panel.clientHeight;
    let pending = [];
    for (let [index, row] of rows.entries()) {
      const answer = rows[index + 1]?.dataset.kind;
      const pair =
        row.dataset.kind === "leader_dialogue" &&
        answer === "congregation_dialogue";
      const half =
        /\*\s*$/.test(row.textContent) &&
        ["leader", "congregation"].includes(answer);
      if (
        pair ||
        half ||
        row.matches(
          "h1,h4,[data-kind=heading],[data-kind=subheading],[data-kind=rubric]",
        )
      ) {
        pending.push(row);
        continue;
      }
      if (
        row.dataset.kind === "spacer" &&
        (!panel.children.length || pending.length)
      )
        continue;
      const occupied = !!panel.children.length;
      panel.append(...pending, row);
      if (
        full() &&
        occupied &&
        (row.dataset.kind !== "html" || pending.length)
      ) {
        if (row.dataset.kind === "spacer") {
          row.remove();
          continue;
        }
        panel = page();
        panel.append(...pending, row);
      }
      pending = [];
      while (full()) {
        const rest = fit(row, full);
        if (!rest && panel.children.length === 1)
          throw Error(
            "This passage is too tall to print safely. Try a smaller reading size.",
          );
        panel = page();
        row = rest || row;
        panel.append(row);
      }
    }
    for (const r of pending) {
      panel.append(r);
      if (full()) {
        panel = page();
        panel.append(r);
      }
    }
    const spreads = sides(pages.length);
    for (const pair of spreads) {
      const side = make("section");
      for (const i of pair) side.append(pages[i] || make("article"));
      d.body.append(side);
    }
    const print = make("button", "Print or save PDF");
    print.onclick = () => win.print();
    nav.replaceChildren(
      print,
      make(
        "span",
        spreads.length / 2 +
          " sheets · Legal, landscape · 100% · Two-sided, flip on short edge · Turn off headers and footers · Fold in half",
      ),
    );
  } catch (e) {
    nav.textContent = "Could not prepare this booklet. " + e.message;
  }
}

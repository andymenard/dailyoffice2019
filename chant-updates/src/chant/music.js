import words from "./syllables.txt?raw";
import endings from "./endings.json";
const dict = new Map(
  words
    .trim()
    .split(/\s+/)
    .map((w) => [w.replaceAll("-", ""), w.split("-").pop()]),
);
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/ᴏ/g, "o")
    .replace(/ʀ/g, "r")
    .replace(/ᴅ/g, "d")
    .replace(/[^a-z]/g, "");
function mark(line, groups) {
  // Seasonal acclamations follow the cadence and do not change its anchor.
  const text =
    groups.length > 1
      ? line.content.replace(/(?:[\s.,;!]*alleluia[\s.,;!]*)+$/i, "")
      : line.content;
  const letters = [...text.matchAll(/[a-zᴏʀᴅ]/gi)];
  const tail = groups.join("").replace(/[+*]/g, "");
  if (!normalize(text).endsWith(tail) || letters.length < tail.length) return;
  let at = letters.length - tail.length;
  line.marks = [];
  for (const [i, g] of groups.entries()) {
    const n = g.replace(/[+*]/g, "").length;
    if (!i || /[+*]/.test(g))
      line.marks.push({
        start: letters[at].index,
        end: letters[at + n - 1].index + 1,
        accent: i === 0,
        slur: g.startsWith("*"),
        same: g.includes("+"),
      });
    at += n;
  }
}
function entry(line) {
  const first = line.content.match(/[a-zᴏʀᴅ]+/i);
  if (!first) return;
  const syllable = /^glory$/i.test(first[0]) ? "Glo" : first[0];
  line.marks = [
    { start: first.index, end: first.index + syllable.length, accent: true },
  ];
}
for (const w of "al-le-lu-ia re-gard-ed hand-maid-en bless-ed gen-er-a-tions sal-va-tion gen-tiles ev-er".split(
  " ",
))
  dict.set(w.replaceAll("-", ""), w.split("-").pop());
function simple(line) {
  const word = normalize(
    line.content.match(/[a-zᴏʀᴅ]+(?:[’']s)?(?=[^a-zᴏʀᴅ]*$)/i)?.[0] || "",
  );
  if (!word) return;
  const base =
    word.endsWith("s") && /[’']s\W*$/i.test(line.content)
      ? word.slice(0, -1)
      : word;
  mark(line, [(dict.get(base) || base) + word.slice(base.length)]);
}
const pairs = [
  ["olordopenourlips", "pre1", "", "claim your praise"],
  ["ogodmakespeedtosaveus", "pre2", "speed to save us", "haste to help us"],
  ["glorybetothefather", "pre3", "", "shall be world without end amen"],
  ["praisethelord", "pre4", "lord", "name be praised"],
  ["thelordbewithyou", "sal", "lord be with you", ""],
  ["letusblessthelord", "dismiss", "the lord", "thanks be to god"],
];
// Matins, 1550, "O Lord save the King" and its answer. Apply one
// cadential model to both sets of suffrages, including new petitions.
const suffixes = [
  "on us",
  "va tion",
  "ern us",
  "and truth",
  "eous ness",
  "with joy",
  "peo ple",
  "i tance",
  "o lord",
  "pow er",
  "got ten",
  "a way",
  "o god",
  "from us",
  "peace ful",
  "good will",
  "fen ses",
  "whole world",
  "of christ",
  "to christ",
];
function suffrage(row) {
  row.score = "merbecke";
  const text = normalize(row.content);
  const tail = suffixes.find((t) => text.endsWith(t.replace(" ", "")));
  if (tail) mark(row, tail.split(" "));
  else {
    const syllables = row.content
      .match(/[a-z]+/gi)
      ?.flatMap((word) => {
        const w = word.toLowerCase(),
          last = dict.get(w);
        return last ? [w.slice(0, -last.length), last] : [w];
      })
      .filter(Boolean);
    if (syllables?.length >= 2) mark(row, syllables.slice(-2));
  }
}
function phrase(row, score) {
  row.sung = true;
  row.score = score;
  simple(row);
}
function seasonal(row, call) {
  const matches = [...row.content.matchAll(/alleluia/gi)];
  if (!matches.length) return;
  const before = matches[0].index < 3;
  row.score = before
    ? call
      ? "easter-call"
      : "easter-reply"
    : call
      ? "call-easter"
      : "reply-easter";
  const start = matches[0].index;
  row.marks ??= [];
  row.marks.push({ start, end: start + 2, accent: true });
  row.marks.sort((a, b) => a.start - b.start);
}
// Recite through line wraps. The asterisk closes the three-note
// mediation, the answering half has five independent notes.
const syllables = new Map(
  words
    .trim()
    .split(/\s+/)
    .map((w) => [w.replaceAll("-", ""), w.split("-")]),
);
for (const w of "al-le-lu-ia a-dam cov-ers be-hold-ing a-bound-ing fath-om gra-cious dawn-ing sa-cri-ficed do-min-ion al-so res-ur-rec-tion fall-en a-sleep a-live spir-it on-ly glo-ry ex-alt heav-ens ev-er right-eous right-eous-ness ma-jes-ty cher-u-bim tem-ple fa-thers pow-ers en-fold-ing a-bove glo-ri-fy wa-ters ev-il a-gain giv-ing wor-ship pres-ence ev-er-last-ing gen-er-a-tions thank-ful sing-ing a-lone oth-er por-tals en-shrouds dark-ness sal-va-tion bor-ders bright-ness al-ways o-pen off-spring ar-ray com-pas-sion de-serve sin-ners wick-ed-ness for-give re-pent good-ness prais-es a-ges a-men".split(
  " ",
))
  syllables.set(w.replaceAll("-", ""), w.split("-"));
function pointAlternate(line) {
  const count = line.content.includes("*") ? 3 : 5;
  const parts = [...line.content.matchAll(/[a-zᴏʀᴅ]+/gi)].flatMap((m) => {
    const word = normalize(m[0]);
    let start = m.index;
    return (syllables.get(word) || [word]).map((piece) => {
      const result = { start, end: start + piece.length, accent: true };
      start += piece.length;
      return result;
    });
  });
  if (parts.length) line.marks = [parts[Math.max(0, parts.length - count)]];
}
export function prepare(modules, role) {
  return modules.map((mod) => {
    const lines = mod.lines
      .filter((l) => l.line_type !== "speaker")
      .map((l) => ({ ...l }));
    const head = normalize(
      lines.find((l) => l.line_type === "heading")?.content || "",
    );
    const cant = {
      magnificat: "mag",
      nuncdimittis: "nunc",
      phoshilaron: "phos",
      venite: "venite",
      tedeumlaudamus: "te",
      benedictus: "ben",
    }[head];
    const ps = mod.name === "Psalms" || /^thepsalms?appointed/.test(head);
    const song =
      /Canticle|Nunc Dimittis|Invitatory/i.test(mod.name) ||
      /^(magnificat|nuncdimittis|phoshilaron|jubilate|paschanostrum)$/.test(
        head,
      );
    let inSuffrages = false;
    let isVerse = false,
      started = false,
      cursor = 0,
      kyrie = false;
    for (const [i, l] of lines.entries()) {
      const next = lines[i + 1],
        key = normalize(l.content || "");
      if (l.line_type === "heading") inSuffrages = key.includes("suffrages");
      const voice = ["leader", "congregation"].includes(l.line_type);
      const follows = ["leader", "congregation"].includes(next?.line_type);
      const antiphon =
        key.startsWith("guideuswaking") ||
        (mod.name === "Invitatory" &&
          (l.line_type === "leader" || lines[i - 1]?.line_type === "leader") &&
          !l.content.includes("*") &&
          !key.startsWith("ocomeletussing"));
      if (voice && key.startsWith("guideuswaking") && head === "nuncdimittis") {
        l.sung = true;
        l.score = "nunc";
        const first = { content: l.content.split(";")[0] };
        mark(first, ["us", "sleep", "ing"]);
        mark(l, ["we", "may", "rest", "in", "peace"]);
        l.marks = [...(first.marks || []), ...(l.marks || [])];
      } else if (song && voice && antiphon && !ps) {
        if (l.line_type !== "leader" || role === "leader")
          phrase(l, l.line_type === "leader" ? "rise" : "fall");
      } else if (song && voice && !cant && !ps && !l.content.includes("<")) {
        l.sung = true;
        if (!started) {
          l.score = "champneys";
          started = true;
        }
        if (
          l.content.includes("*") ||
          !follows ||
          next.content.includes("*") ||
          /[.!?;]$/.test(l.content.trim())
        )
          pointAlternate(l);
      }
      if (/creed/i.test(mod.name) && voice) {
        l.sung = true;
        if (!started) {
          l.score = "unison";
          entry(l);
          started = true;
        }
      }
      if (
        (l.line_type === "reader" || l.line_type === "leader") &&
        key === "thewordofthelord" &&
        normalize(next?.content || "") === "thanksbetogod"
      ) {
        if (role === "leader") phrase(l, "rise");
        phrase(next, "fall");
      }
      // The short prayers at Midday and Compline, BCP 2019 pp. 37 and 63.
      if (
        key === "olordhearourprayer" &&
        normalize(next?.content || "") === "andletourcrycometoyou"
      ) {
        const invitation = lines[i + 2];
        if (/prayer\s*$/i.test(l.content))
          l.content = l.content.trimEnd() + ";";
        l.sung = next.sung = true;
        if (role === "leader") {
          l.score = "hear-leader";
          mark(l, ["our", "prayer"]);
        }
        next.score = "hear-book";
        mark(next, ["to", "you"]);
        if (normalize(invitation?.content || "") === "letuspray") {
          invitation.sung = true;
          if (role === "leader") {
            invitation.score = "pray";
            mark(invitation, ["us", "pray"]);
          }
        }
      }
      if (ps) {
        if (l.line_type === "heading" && /^Psalm\s+\d/i.test(l.content))
          started = false;
        if (l.preface) {
          if (!started) l.score = "simple";
          started = true;
          isVerse = true;
        }
        if (isVerse && ["congregation", "leader"].includes(l.line_type)) {
          l.sung = true;
          if (
            l.content.includes("*") ||
            next?.preface ||
            !next ||
            !["congregation", "leader"].includes(next.line_type) ||
            normalize(next.content || "").startsWith("glorybe")
          )
            simple(l);
        }
      }
      if (cant && voice && !antiphon) {
        if (
          !started &&
          (/^(ocomeletussing|wepraiseyou|blessedbethelord)/.test(key) ||
            ["mag", "phos", "nunc"].includes(cant))
        ) {
          started = true;
          l.score = cant;
        }
        if (started && cursor < endings[cant].length) {
          l.sung = true;
          // A shortened canticle may skip verses. Resume at a matching ending.
          const at = endings[cant].findIndex(
            (g, j) =>
              j >= cursor && key.endsWith(g.join("").replace(/[+*]/g, "")),
          );
          if (at >= 0) {
            mark(l, endings[cant][at]);
            cursor = at + 1;
          }
        }
      }
      if (
        l.line_type === "leader_dialogue" &&
        next?.line_type === "congregation_dialogue"
      ) {
        const match = pairs.find(([prefix]) =>
          key.replace(/^(alleluia)+/, "").startsWith(prefix),
        );
        if (!match && !l.sung) {
          if (
            inSuffrages ||
            normalize(next.content).startsWith("weentreatyou")
          ) {
            l.sung = next.sung = true;
            if (role === "leader") suffrage(l);
            suffrage(next);
          } else {
            if (role === "leader") phrase(l, "rise");
            phrase(next, "fall");
          }
        }
        if (match) {
          const [, name, a, b] = match;
          l.sung = next.sung = true;
          next.score = name + "-book";
          if (role === "leader") {
            l.score = name + "-leader";
            const invite = lines[i + 2];
            if (
              name === "sal" &&
              normalize(invite?.content || "") === "letuspray"
            ) {
              invite.sung = true;
              invite.score = "sal-pray";
              entry(invite);
            }
          }
          if (role === "leader") {
            if (a) mark(l, a.split(" "));
            else entry(l);
          }
          if (b) mark(next, b.split(" "));
          else entry(next);
          if (name === "dismiss") {
            if (role === "leader") seasonal(l, true);
            seasonal(next, false);
          }
          if (name === "pre2" && role === "leader" && l.marks?.length) {
            const god = /\bGod\b/i.exec(l.content);
            if (god)
              l.marks.unshift({
                start: god.index,
                end: god.index + 3,
                accent: true,
              });
          }
          if (name === "pre3" && next.marks?.length) {
            const amen = /\bAmen\b/i.exec(next.content);
            if (amen)
              next.marks.push({
                start: amen.index,
                end: amen.index + 1,
                accent: true,
              });
          }
        }
      }
      if (
        !kyrie &&
        key === "lordhavemercyuponus" &&
        normalize(next?.content || "") === "christhavemercyuponus" &&
        normalize(lines[i + 2]?.content || "") === "lordhavemercyuponus" &&
        lines
          .slice(i, i + 3)
          .every((row) =>
            /^\s*(Lord|Christ),?\s+have\s+mercy\s+upon\s+us[.,;!]?\s*$/i.test(
              row.content,
            ),
          )
      ) {
        l.kyrieLines = lines
          .slice(i, i + 3)
          .map(({ content, id, line_type }) => ({ content, id, line_type }));
        next.inKyrie = lines[i + 2].inKyrie = true;
        kyrie = true;
      }
      if (
        key.startsWith("ourfatherwhoartinheaven") ||
        key.startsWith("ourfatherinheaven")
      ) {
        l.score = "father";
        entry(l);
        for (const row of lines.slice(i)) {
          if (!["leader", "congregation"].includes(row.line_type)) break;
          row.sung = true;
          if (normalize(row.content).endsWith("amen")) break;
        }
      }
      if (
        /Dismissal|Conclusion|Collect|Prayers/i.test(mod.name) &&
        l.line_type === "leader" &&
        normalize(next?.content || "") === "amen" &&
        role === "leader" &&
        !l.score &&
        !l.content.includes("<")
      )
        phrase(l, "rise");
      if (
        key === "amen" &&
        (voice || l.line_type === "congregation_dialogue")
      ) {
        l.score = "amen";
        l.sung = true;
        mark(l, ["a", "men"]);
      }
      if (key.startsWith("thegraceofourlordjesuschrist")) {
        l.score = "grace";
        l.sung = true;
        mark(l, ["ev", "er", "more"]);
        if (normalize(next?.content || "") === "amen") {
          next.sung = true;
          next.score = "amen";
          if (role === "leader") l.score = "grace-leader";
          else {
            delete l.score;
            delete l.marks;
          }
          mark(next, ["a", "men"]);
        }
      }
    }
    for (const row of lines) {
      if (row.score && !row.marks?.length) {
        if (["simple", "phos", "champneys"].includes(row.score)) entry(row);
        else simple(row);
      }
    }
    return { ...mod, lines };
  });
}

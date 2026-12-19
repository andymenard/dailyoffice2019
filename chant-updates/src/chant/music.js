import {
  printedPointing,
  printedSource,
  printedCadence,
  psalterLetters,
} from "./psalterPointing";
import { collectTone } from "./collect";
import { setting, groupOf, effectiveResponses, defaults } from "./responses";
import { cues, responseScore } from "./staffLayout";
import { veniteTrack } from "./cantor";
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
    groups.length > 1 && !groups.join("").endsWith("alleluia")
      ? line.content.replace(/(?:[\s.,;!]*alleluia[\s.,;!]*)+$/i, "")
      : line.content;
  const letters = [...text.matchAll(/[a-zᴏʀᴅ]/gi)];
  const tail = groups.join("").replace(/[+*]/g, "");
  if (!normalize(text).endsWith(tail) || letters.length < tail.length) return;
  let at = letters.length - tail.length;
  line.marks = [];
  line.pointing = [];
  for (const [i, g] of groups.entries()) {
    const n = g.replace(/[+*]/g, "").length;
    line.pointing.push(letters[at].index);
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
// The last `count` syllables of a line, as letters, for mark().
const splits = new Map(
  words
    .trim()
    .split(/\s+/)
    .map((w) => [w.replaceAll("-", ""), w.split("-")]),
);
function lastSyllables(content, count) {
  const found = [];
  const list = content.toLowerCase().match(/[a-zᴏʀᴅ]+/gi) || [];
  for (let i = list.length - 1; i >= 0 && found.length < count; i--) {
    const word = normalize(list[i]);
    const parts = splits.get(word) || [word];
    for (let k = parts.length - 1; k >= 0 && found.length < count; k--)
      found.unshift(parts[k]);
  }
  return found;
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
for (const w of "free-dom al-le-lu-ia a-dam cov-ers be-hold-ing a-bound-ing fath-om gra-cious dawn-ing sa-cri-ficed do-min-ion al-so res-ur-rec-tion fall-en a-sleep a-live spir-it on-ly glo-ry ex-alt heav-ens ev-er right-eous right-eous-ness ma-jes-ty cher-u-bim tem-ple fa-thers pow-ers en-fold-ing a-bove glo-ri-fy wa-ters ev-il a-gain giv-ing wor-ship pres-ence ev-er-last-ing gen-er-a-tions thank-ful sing-ing a-lone oth-er por-tals en-shrouds dark-ness sal-va-tion bor-ders bright-ness al-ways o-pen off-spring ar-ray com-pas-sion de-serve sin-ners wick-ed-ness for-give re-pent good-ness prais-es a-ges a-men".split(
  " ",
))
  syllables.set(w.replaceAll("-", ""), w.split("-"));
import {
  songs,
  pattern,
  selection,
  bernard,
  psalmModes,
  anglicanChants,
  anglicanFor,
  cathedralFor,
  CATHEDRAL,
} from "./repertoire";
const songNames = new Map(
  songs.flatMap(([name, id]) => [
    [normalize(name), id],
    [id, id],
  ]),
);
for (const w of `me-di-tate ac-claim ac-claims ac-cord-ance a-dor-a-ble ad-vo-cate an-a-ni-as a-pos-tles ap-peal ar-mor ar-my as-sured a-za-ri-as be-gan be-hold-est be-liev-ers be-tween bot-tom bring-ing cap-tains char-i-ots con-demn con-stant cor-ners cov-er-eth cre-a-tion day-spring de-clared draw-eth dwell-est end-less en-dur-eth en-shroud-eth e-ter-nal ev-er-liv-ing ev-ery-thing ev-ery-where fam-i-ly fath-om-less fel-low-ship fir-ma-ment first-fruits fore-fa-ther for-give-ness for-ty giv-er glad-some glo-ri-fied glo-ri-ous-ly got-ten guid-ed hand-maid-en hard-en heart-i-ly heav-en-ly hence-forth hold-est hol-pen hom-age im-ag-i-na-tion in-deed in-hab-i-tants je-sus king-ly leav-en let-test light-en light-nings like-wise liv-eth long-er low-li-ness mag-ni-fied mag-ni-fies mar-tyrs mi-sa-el moun-tain nei-ther num-bered o-pen-ly o-ver-came o-ver-come par-don pass-o-ver phar-aoh por-tals pre-pare prom-ised proph-et prov-o-ca-tion ra-di-ance reck-on re-gard-ed re-joic-ing re-mem-ber-ing re-mis-sion re-nown re-vealed rich-ly rid-er ris-en rul-er sa-ba-oth seat-ed ser-a-phim set-ting sharp-ness shin-ing show-er show-ers sin-cer-i-ty sit-test sit-teth sow-ing spir-its splen-dor suf-fer-ing sure-ly sur-pass-es sur-pass-eth sur-pass-ing tak-est temp-ta-tion tempt-ed there-fore thy-self to-day took-est tri-umphed trum-pets trust-ed un-bound-ed u-ni-verse un-leav-ened un-wor-thy up-lift-ed ves-per vir-gin vis-it-ed vouch-safe where-by will-eth work-er wor-ships your-selves bless-ed voic-es ho-ly sav-ior re-joic-es be-fore heav-en peo-ple on-ly al-so pow-er gen-tiles be-yond di-eth eat-ing go-eth a-bra-ham`.split(
  " ",
))
  syllables.set(w.replaceAll("-", ""), w.split("-"));
function units(rows) {
  return rows.flatMap((row) =>
    [...row.content.matchAll(/[a-zᴏʀᴅ]+(?:[’']s)?/gi)].flatMap((m) => {
      const word = normalize(m[0].replace(/[’']s$/i, ""));
      let start = m.index;
      const parts = syllables.get(word) || [word];
      return parts.map((s, i) => {
        const end =
          i === parts.length - 1 ? m.index + m[0].length : start + s.length;
        const u = {
          row,
          start,
          end,
          last: i === parts.length - 1,
          weak: i > 0,
        };
        start = end;
        return u;
      });
    }),
  );
}
function cue(u, slur = false, accent = true, optional = false) {
  (u.row.marks ??= []).push({
    start: u.start,
    end: u.end,
    accent,
    slur,
    optional,
  });
}
// Only merge pitches on genuinely short half-verses. The score for that
// verse is generated from the merged groups, including the same slurs.
function fitHalf(groups, n) {
  let core = groups.filter((g) => !g.optional);
  if (n >= core.length) return groups;
  while (core.length > Math.max(2, n)) {
    const i = core.length - 2;
    const j = core.length > 3 ? i - 1 : i;
    core.splice(j, 2, {
      ...core[j],
      notes: [...core[j].notes, ...core[j + 1].notes],
    });
  }
  if (n === 1) return [{ ...core[1], notes: core.flatMap((g) => g.notes) }];
  return core;
}
function pointHalf(rows, groups, sung, source, psalm, mode) {
  const parts = units(rows);
  if (!parts.length) return groups;
  const model = fitHalf(groups, parts.length);
  const printed = printedPointing(
    source,
    rows.map((row) => row.content).join(" "),
    psalm,
    mode,
  );
  const exact =
    printed &&
    printedCadence(model, parts, (part) => {
      const rowIndex = rows.indexOf(part.row);
      const start =
        rows
          .slice(0, rowIndex)
          .reduce((n, row) => n + psalterLetters(row.content).length, 0) +
        psalterLetters(part.row.content.slice(0, part.start)).length;
      return printed.slice(
        start,
        start +
          psalterLetters(part.row.content.slice(part.start, part.end)).length,
      );
    });
  if (exact) for (const row of rows) row.pointingSource = "St. Bernard Psalter";
  const use = exact || model.filter((g) => !g.optional);
  // Optional passing notes accommodate an unaccented intervening syllable.
  let spare = parts.length - use.length;
  for (let i = model.length - 1; !exact && i > 0 && spare > 0; i--) {
    if (!model[i].optional) continue;
    const k = use.indexOf(model[i + 1]);
    const u = parts[parts.length - use.length + k - 1];
    if (u?.weak) {
      use.splice(k, 0, model[i]);
      spare--;
    }
  }

  let at = parts.length - use.length;
  for (const g of use) {
    const u = parts[at++];
    if (g.cue || g.notes.length > 1 || g.optional)
      cue(u, g.notes.length > 1, g.cue || g.optional, g.optional);
  }
  if (sung) sung.push(chantLine(rows, use));
  return model;
}
// Map offsets in a sung local line back to the displayed lines it came from.
function spansForRows(rows) {
  let at = 0;
  return rows.map((row) => {
    const base = row.charOffset || 0;
    const span = {
      id: row.id,
      localStart: at,
      localEnd: at + row.content.length,
      rowStart: base,
      rowEnd: base + row.content.length,
    };
    at += row.content.length + 1;
    return span;
  });
}
function spanInRow(row, text) {
  const at = row.content.indexOf(text);
  const start = at >= 0 ? at : 0;
  return [
    {
      id: row.id,
      localStart: 0,
      localEnd: text.length,
      rowStart: start,
      rowEnd: start + text.length,
    },
  ];
}
// Keep the same optional notes and slurs as the pointed half verse.
function chantLine(rows, groups, manual) {
  const text = rows.map((l) => l.content).join(" "),
    rowSpans = spansForRows(rows);
  const optionalNotes = new Map();
  const notes = groups.map((g) => {
    if (g.optional && optionalNotes.has(g)) return optionalNotes.get(g);
    const pitches = g.notes.map((n) => n.midi);
    if (g.optional) optionalNotes.set(g, pitches);
    return pitches;
  });
  const recite = -notes[0][0];
  // Carry exact text offsets through line wraps, independent of pronunciation.
  if (manual) {
    const letters = [...text.matchAll(/[a-zᴏʀᴅ]/gi)];
    let pos = letters.length - manual.join("").replace(/[+*]/g, "").length;
    const tail = notes.slice(1).flat();
    const anchors = [];
    let entry = 1;
    const cadence = manual.flatMap((s, i) => {
      const group = tail.splice(0, s.startsWith("*") ? 2 : 1);
      return s
        .replace("*", "")
        .split("+")
        .map((piece) => {
          anchors.push({
            at: letters[pos].index,
            group,
            accent: i === 0,
            source: entry,
          });
          pos += piece.length;
          return group;
        })
        .map((group) => {
          entry++;
          return group;
        });
    });
    return { text, notes: [recite, ...cadence], anchors, rowSpans };
  }
  const stops = units(rows).slice(-groups.length);
  const anchors = stops.map((u, i) => ({
    at:
      rows
        .slice(0, rows.indexOf(u.row))
        .reduce((n, r) => n + r.content.length + 1, 0) + u.start,
    group: notes[i],
    accent: !!(groups[i].cue || groups[i].optional),
    source: i,
  }));
  return {
    text,
    notes: groups.length === 1 ? notes : [recite, ...notes.slice(1)],
    anchors,
    rowSpans,
  };
}
// Closing sentences use their published chant formulas. The modern
// Ephesians translation has two verses; the KJV has the four verses printed
// with Gregory. Phrase offsets retain the complete liturgical text.
function pointClosing(row, chunks, endings, formula, id) {
  if (chunks.length !== endings.length) return false;
  let offset = 0;
  const marks = [],
    localLines = [];
  for (const [i, text] of chunks.entries()) {
    const part = { content: text, id: row.id, charOffset: offset };
    mark(part, endings[i]);
    if (!part.marks?.length) return false;
    const first = units([part])[0];
    if (first && first.start < part.marks[0].start)
      part.marks.unshift({ start: first.start, end: first.end, recite: true });
    marks.push(
      ...part.marks.map((m) => ({
        ...m,
        start: m.start + offset,
        end: m.end + offset,
      })),
    );
    localLines.push(
      chantLine([part], formula.halves[i % formula.halves.length], endings[i]),
    );
    offset += text.length;
  }
  Object.assign(row, {
    sung: true,
    score: id,
    chantPart: "grace",
    marks,
    localLines,
    formula,
  });
  return true;
}
function gregoryDoxology(row, options) {
  const modern = normalize(row.content).startsWith("glorytogodwhosepower");
  const chunks = modern
    ? row.content.split(
        /(?=\s+can do\b|\s+glory to him\b|\s+and in christ jesus\b)/i,
      )
    : row.content.split(
        /(?=\s+to do exceeding\b|\s+according to the power\b|\s+that worketh\b|\s+unto him be glory\b|\s+in the church\b|\s+throughout all ages\b|\s+world without end\b)/i,
      );
  const endings = modern
    ? [
        ["work+ing", "in", "us"],
        ["ask", "or", "i", "mag", "ine"],
        ["in", "the", "church"],
        ["for", "ev+er", "and", "ev", "er"],
      ]
    : [
        ["that", "is", "a+ble"],
        ["all", "that+we", "ask", "or", "think"],
        ["to", "the", "pow+er"],
        ["work", "eth", "*in", "us"],
        ["him", "be", "glo+ry"],
        ["church", "by", "*christ", "je+sus"],
        ["*all", "a+ges"],
        ["*with", "*out", "end"],
      ];
  return pointClosing(
    row,
    chunks,
    endings,
    pattern("gregory1905", options),
    "gregory1905",
  );
}
function reedGrace(row) {
  const chunks = row.content.split(
    /(?=\s+and the love of god\b|\s+and the (?:fellowship|communion) of the holy\b|\s+be with\b)/i,
  );
  const spirit = /holy spirit/i.test(row.content) ? "spi+rit" : "ghost";
  const last = normalize(row.content).endsWith("evermore") ? "more" : "all";
  const formula = responseScore(
    "grace",
    [-67, 66, 64, 67, 0, -67, 66, 64, 67, 0, -67, 66, 64, 67, 0, -67, 60],
    "Grace · Archer & Reed 1901",
    [1, 5, 9, 13],
    1,
  );
  // The final C is printed as a minim; clause endings on G are semibreves.
  formula.halves.at(-1).at(-1).long = false;
  const pointed = pointClosing(
    row,
    chunks,
    [
      ["je", "sus", "christ"],
      ["love", "of", "god"],
      ["ho", "ly", spirit],
      [last],
    ],
    formula,
    "grace-leader",
  );
  if (pointed) {
    // The first three printed phrases are identical. Keep the score readable
    // on a phone and reuse that phrase for each of the three clauses.
    row.formula = {
      ...formula,
      halves: [formula.halves[0], formula.halves.at(-1)],
      repeatFirst: 3,
    };
  }
  return pointed;
}
function responseLine(row, notes, id = row.score) {
  const rowSpans = row.rowSpans || spansForRows([row]);
  const marks = (row.marks || []).filter((m) => m.accent);
  const ticks = row.responseTicks || cues[id] || [];
  const pins = marks
    .slice(0, ticks.length)
    .map((m, i) => ({ at: m.start, note: ticks[i] }));
  // Retain unbolded syllables inside the cadence as well (sal-VA-tion).
  if (
    pins.length === 1 &&
    (row.pointing?.length === notes.length - pins[0].note ||
      (id === "merbecke" &&
        notes.length === 2 &&
        row.pointing?.length === 2)) &&
    row.pointing[0] === pins[0].at
  ) {
    const anchors = row.pointing.map((at, i) => ({
      at,
      group: [Math.abs(notes[Math.min(pins[0].note + i, notes.length - 1)])],
      accent: i === 0,
      source: Math.min(pins[0].note + i, notes.length - 1),
    }));
    return { text: row.content, notes, anchors, rowSpans };
  }
  return { text: row.content, notes, pins, rowSpans };
}
export function splitSong(id, rows) {
  const parts = [];
  let part = [];
  const traditional = rows.some((l) =>
    /\b(thou|thy|thine|thee|hath|ye|art|doth)\b/i.test(l.content),
  );
  const skip =
    {
      venite: traditional ? [] : [13],
      jubilate: traditional ? [1, 3, 6] : [1, 4, 6],
      phoshilaron: [0, 3, 7],
      tedeum: traditional ? [] : [10],
      benedictus: traditional ? [] : [4, 12, 20],
      magnaetmirabilia: traditional ? [] : [0, 5],
      quaeritedominum: traditional ? [] : [9],
      paschanostrum: traditional ? [2] : [],
      gloriainexcelsis: traditional ? [2, 4] : [2, 4, 6, 8, 14, 16],
    }[id] || [];
  // A wrapped half-verse continues until its last line or an explicit star.
  rows.forEach((l, i) => {
    part.push(l);
    if (!l.content.includes("*") && skip.includes(i) && rows[i + 1]) return;
    parts.push(part);
    part = [];
  });
  return parts;
}
function recitingLine(row) {
  if (row.marks?.length) return;
  const first = units([row])[0];
  if (first) row.marks = [{ start: first.start, end: first.end, recite: true }];
}
// A local change of translation must not cancel all the other verses.
// * joins two notes on a syllable, + shares a note between syllables.
// Numbered alternatives cover the traditional wording and the long Venite.
const alternateEndings = {
  venite: {
    8: "his+and he made+it",
    12: "lord our god",
    16: "tempt ed me",
    17: "me and saw my works",
  },
  goodson16: {
    12: "lord our god",
    16: "tempt ed me",
    17: "me and saw my works",
  },
  te: {
    0: "be the lord",
    4: "sa ba oth",
    5: "of thy *glo ry",
    6: "*praise thee",
    7: "proph ets *praise thee",
    8: "*praise thee",
    12: "glo+ry o christ",
    15: "born of+a *vir gin",
    16: "sharp+ness of death",
    17: "all be *liev ers",
    24: "her i tage",
    25: "up for *ev er",
    28: "*out sin",
    29: "mer+cy up *on us",
    33: "be con *found ed",
  },
  ben: {
    1: "deemed his *peo ple",
    2: "va tion for+us",
    4: "ho ly proph+ets",
    5: "been since+the world be gan",
    6: "from our en+e+mies",
    7: "all that *hate us",
    8: "*fore fa+thers",
    9: "ho ly cov e nant",
    10: "a bra ham",
    11: "he would *give us",
    12: "hand+of our en+e+mies",
    13: "serve him+with *out fear",
    14: "ness be fore+him",
    15: "days of *our life",
    16: "of the high+est",
    17: "lord+to pre pare his ways",
    18: "un+to his peo+ple",
    19: "mis sion of their sins",
    20: "of our god",
    21: "high hath vis+it ed us",
    22: "shad+ow of death",
    23: "in+to the way of peace",
    24: "the ho+ly ghost",
    25: "*end *a men",
  },
  brown: { 0: "all ye lands", 2: "we our selves" },
  champneys: { 0: "all ye lands", 2: "we our selves" },
  monk651: {
    2: "he+hath re gard+ed",
    5: "call me *bless ed",
    8: "them that fear+him",
    10: "strength+with his arm",
    12: "from their seat",
  },
  turton: {
    1: "all for *ev er",
    3: "all for *ev er",
    5: "all for *ev er",
    7: "all for *ev er",
    9: "all for *ev er",
    11: "all for *ev er",
    13: "all for *ev er",
  },
  goss: {
    4: "di eth no+more",
    6: "*sin once",
    7: "liv eth un to god",
    8: "deed un to+sin",
    11: "first fruits+of them that slept",
  },
  mag: {
    4: "*hence forth",
    8: "*fear him",
    10: "with his arm",
    12: "from their seat",
  },
  aldrich: { 5: "peo ple *praise thee", 9: "peo ple *praise thee" },
};
function verseEnding(score, index, part) {
  const text = normalize(part.at(-1).content);
  const table = { jones: "aldrich", humphreys: "goss" }[score] || score;
  const choices = [
    alternateEndings[table]?.[index]?.split(" "),
    endings[score]?.[index],
  ];
  return choices.find(
    (row) =>
      row &&
      row.reduce((n, token) => n + (token.startsWith("*") ? 2 : 1), 0) ===
        (index % 2 ? 5 : 3) &&
      text.endsWith(row.join("").replace(/[+*]/g, "")),
  );
}
// An antiphon said before and after a canticle, such as the O Antiphons
// at the Magnificat, stands apart from it, set off by a blank line, and has
// no pointing. It is said, not sung to the canticle's chant. (Compline's
// “Guide us waking” and the Invitatory have settings of their own.)
function antiphons(rows) {
  const blocks = [[]];
  for (const l of rows) {
    if (l.line_type === "spacer") blocks.push([]);
    else if (["leader", "congregation"].includes(l.line_type))
      blocks.at(-1).push(l);
  }
  if (blocks.length < 2) return new Set();
  return new Set(
    blocks
      .filter(
        (b) =>
          b.length &&
          !b.some((l) => l.content?.includes("*")) &&
          !b.some((l) => /^\s*Glory (be )?to the Father/i.test(l.content)) &&
          !normalize(b[0].content || "").startsWith("guideuswaking"),
      )
      .flat(),
  );
}
function setChant(rows, id, score, role, options = {}) {
  let verses = [];
  const said = ["venite", "jubilate", "paschanostrum"].includes(id)
    ? new Set()
    : antiphons(rows);
  // With antiphons turned off, the Invitatory and “Guide us waking” are
  // said and only the canticle is sung.
  const noAntiphons = options.disabled?.includes("antiphons");
  for (let i = 0; i < rows.length; i++) {
    const l = rows[i],
      key = normalize(l.content || "");
    if (
      !["leader", "congregation"].includes(l.line_type) ||
      !key ||
      l.content.includes("<") ||
      said.has(l)
    )
      continue;
    if (key.startsWith("guideuswaking") && noAntiphons) continue;
    if (key.startsWith("guideuswaking")) {
      const split = l.content.indexOf(";");
      if (split >= 0) {
        const a = {
            content: l.content.slice(0, split),
            id: l.id,
            charOffset: 0,
          },
          b = {
            content: l.content.slice(split + 1),
            id: l.id,
            charOffset: split + 1,
          };
        const form = pattern(score, options);
        l.localLines = [];
        form.halves = [
          pointHalf([a], form.halves[0], l.localLines),
          pointHalf([b], form.halves[1], l.localLines),
        ];
        l.marks = [
          ...(a.marks || []),
          ...(b.marks || []).map((m) => ({
            ...m,
            start: m.start + split + 1,
            end: m.end + split + 1,
          })),
        ];
        l.sung = true;
        l.score = score;
        l.chantPassage = true;
        l.formula = form;
        continue;
      }
    }
    if (
      ["venite", "jubilate", "paschanostrum"].includes(id) &&
      (l.line_type === "leader" || rows[i - 1]?.line_type === "leader") &&
      !l.content.includes("*")
    ) {
      if (noAntiphons) continue;
      if (l.line_type !== "leader" || role === "leader")
        phrase(l, l.line_type === "leader" ? "rise" : "fall");
      continue;
    }
    l.sung = true;
    verses.push(l);
  }
  const halves = splitSong(id, verses);
  const manual = halves.map((part, i) => verseEnding(score, i, part));
  let staff;
  let last = "",
    track;
  for (let i = 0; i < halves.length; i += 2) {
    // Alternate the two strains of the double chant, ending the Gloria on II.
    const strain =
      score === "bourgeois"
        ? ["bourgeois", "bourgeois2", "bourgeois3"][Math.floor(i / 2) % 3]
        : score === "goss660" && (i % 4 === 2 || i + 2 >= halves.length)
          ? "goss660b"
          : score;
    const first = halves[i][0],
      // The Bourgeois tune already begins on C. Keep its six phrases in
      // the same key, including those whose own first pitch is not C.
      form = pattern(
        strain,
        score === "bourgeois"
          ? { ...options, commonRecitation: false }
          : options,
      );
    const sung = [];
    for (let j = 0; j < 2 && halves[i + j]; j++) {
      const part = halves[i + j];
      const ending = manual[i + j];
      if (ending) {
        mark(part.at(-1), ending);
        sung.push(chantLine(part, form.halves[j], ending));
      } else form.halves[j] = pointHalf(part, form.halves[j], sung);
      for (const line of part) recitingLine(line);
    }
    const shape = JSON.stringify(form.halves);
    if (last !== shape) {
      first.score = strain;
      first.chantPassage = true;
      if (!i && id === "venite" && ["venite", "goodson16"].includes(score))
        first.cantor = veniteTrack(halves, Boolean(manual[0]));
      track = first.localLines = [];
      staff = first.formula = form;
      last = shape;
    }
    // A single staff covers many verses. Show only the joins actually
    // used, with dashed arcs for the singer to follow on italic syllables.
    sung.forEach((line, j) => {
      let at = 1;
      for (const token of manual[i + j] || []) {
        if (token.startsWith("*")) staff.halves[j][at++].verseSlur = true;
        at++;
      }
    });
    track.push(...sung);
  }
}
// `mode` is a Gregorian tone, an Anglican chant, or a function giving
// either for the psalm number.
function gregorian(lines, mode, options = {}) {
  const source = options.psalter;
  const automatic = !psalmModes.includes(options.mode);
  const chosen = () => (typeof mode === "function" ? mode(psalm, verse) : mode);
  let psalm = 0,
    verse = 0,
    rows = [],
    show = true,
    last = "",
    track,
    pair = [];
  function finish() {
    if (!rows.length) return;
    pair.push(rows);
    rows = [];
    if (pair.length === 2) render();
  }
  function render() {
    if (!pair.length) return;
    const printedModes = automatic
      ? new Set(
          pair
            .map(
              (half) =>
                printedSource(
                  source,
                  half.map((row) => row.content).join(" "),
                  psalm,
                )?.mode,
            )
            .filter((tone) => psalmModes.includes(tone)),
        )
      : new Set();
    const selected = printedModes.size === 1 ? [...printedModes][0] : chosen();
    const score = pattern(selected, options);
    const form = { ...score, halves: [...score.halves] };
    const sung = [];
    pair.forEach((half, j) => {
      form.halves[j] = pointHalf(
        half,
        score.halves[j],
        sung,
        source,
        psalm,
        selected,
      );
    });
    const shape = JSON.stringify([selected, form.halves]);
    if (show || shape !== last) {
      const first = pair[0][0];
      first.score = selected;
      first.chantPassage = true;
      track = first.localLines = [];
      first.formula = form;
      show = false;
      last = shape;
    }
    track.push(...sung);
    pair = [];
  }
  for (const l of lines) {
    if (
      !l.sung ||
      l.content.toLowerCase().startsWith("glory be") ||
      l.preface
    ) {
      finish();
      render();
      if (l.line_type === "heading") {
        show = true;
        const heading = /^Psalm\s+(\d+)/i.exec(l.content);
        if (heading) {
          psalm = Number(heading[1]);
          verse = 0;
        }
      }
    }
    // The verse now beginning; the Gloria follows the last verse.
    if (l.sung && typeof l.preface === "number") verse = l.preface;
    else if (l.sung && /^glory be/i.test(l.content)) verse += 1;
    if (!l.sung) continue;
    delete l.marks;
    delete l.score;
    rows.push(l);
    if (l.content.includes("*")) finish();
  }
  finish();
  render();
}

import { tunes } from "./player";
function complete(lines, options) {
  for (const [i, row] of lines.entries()) {
    if (!row.score || row.localLines?.length) continue;
    const selected = setting(
      row,
      effectiveResponses(options.responses, options.fourPart),
    );
    const melody = selected?.notes ?? tunes[row.score];
    if (selected) {
      const { ticks, label } = selected;
      row.formula = {
        ...responseScore(
          row.score,
          melody,
          label,
          ticks,
          selected.key,
          selected.harmony,
          selected.long,
          selected.barsAfter,
        ),
        response: true,
      };
      if (ticks) row.responseTicks = ticks;
      if (selected.pointing === "last two")
        mark(row, lastSyllables(row.content, 2));
      else if (selected.pointing) mark(row, selected.pointing);
      else if (row.score === "merbecke" && melody.length === 2) {
        if (normalize(row.content).endsWith("inheritance"))
          mark(row, ["ri", "tance"]);
        else simple(row);
      }
      if (melody.length === 1) {
        delete row.pointing;
        entry(row);
      } else if (row.score === "sal-book") {
        mark(row, ["with", "your", "spir", "it"]);
      }
    }
    if (!melody) continue;
    let text = row.content;
    const bar = melody.indexOf(0);
    if (bar >= 0 && /easter/.test(row.score)) {
      const leading = row.score.startsWith("easter");
      const alleluia = leading
        ? /^(?:\s*alleluia[,.!; ]*)+/i
        : /(?:alleluia[,.!; ]*)+$/i;
      const hit = text.match(alleluia);
      if (hit) {
        const rest = text.replace(alleluia, "");
        const firstText = leading ? hit[0] : rest,
          secondText = leading ? rest : hit[0];
        row.localLines = [
          {
            text: firstText,
            notes: melody.slice(0, bar),
            rowSpans: spanInRow(row, firstText),
          },
          {
            text: secondText,
            notes: melody.slice(bar + 1),
            rowSpans: spanInRow(row, secondText),
          },
        ];
        continue;
      }
    }
    row.localLines = [responseLine(row, melody.filter(Boolean))];
    if (["unison", "father"].includes(row.score)) {
      for (const next of lines.slice(i + 1)) {
        if (next.score || !next.sung) break;
        row.localLines.push({
          text: next.content,
          notes: melody,
          rowSpans: spansForRows([next]),
        });
      }
    }
  }
  return lines;
}
export function prepare(modules, role, options = {}) {
  return modules.map((mod) => {
    const lines = mod.lines
      .filter((l) => l.line_type !== "speaker")
      .map((l) => ({ ...l }));
    const off = new Set(options.disabled || []);
    const original = lines.map((l) => ({ ...l }));
    const head = normalize(
      lines.find((l) => l.line_type === "heading")?.content || "",
    );
    const id = songNames.get(head) || songNames.get(normalize(mod.name || ""));
    if (id) {
      if (off.has(id)) return { ...mod, lines };
      setChant(lines, id, selection(id, options), role, options);
      return { ...mod, lines: complete(lines, options) };
    }
    const ps = mod.name === "Psalms" || /^thepsalms?appointed/.test(head);
    if (
      (ps && off.has("psalms")) ||
      (/creed/i.test(mod.name) && off.has("unison"))
    )
      return { ...mod, lines };
    let inSuffrages = false,
      section = head;
    let isVerse = false,
      started = false,
      kyrie = false;
    for (const [i, l] of lines.entries()) {
      const next = lines[i + 1],
        key = normalize(l.content || "");
      if (l.line_type === "heading") {
        section = key;
        inSuffrages = key.includes("suffrages");
      }
      const voice = ["leader", "congregation"].includes(l.line_type);
      if (/creed/i.test(mod.name) && voice) {
        l.sung = true;
        if (!started) {
          l.score = "unison";
          l.chantPassage = true;
          entry(l);
          started = true;
        }
      }
      if (
        (l.line_type === "reader" || l.line_type === "leader") &&
        key === "thewordofthelord" &&
        normalize(next?.content || "") === "thanksbetogod"
      ) {
        l.chantPart = next.chantPart = "lessons";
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
        l.chantPart = next.chantPart = "hear";
        l.sung = next.sung = true;
        if (role === "leader") {
          l.score = "hear-leader";
          mark(l, ["our", "prayer"]);
        }
        next.score = "hear-book";
        mark(next, ["to", "you"]);
        if (normalize(invitation?.content || "") === "letuspray") {
          invitation.chantPart = "hear";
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
          if (!started) {
            l.score = "simple";
            l.chantPassage = true;
          }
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
            l.chantPart = next.chantPart = "suffrages";
            l.sung = next.sung = true;
            if (role === "leader") suffrage(l);
            suffrage(next);
          } else {
            if (role === "leader") phrase(l, "rise");
            phrase(next, "fall");
          }
        }
        if (
          !match &&
          /conclusion/i.test(mod.name) &&
          key.startsWith("thealmighty")
        )
          l.chantPart = next.chantPart = "grace";
        if (match) l.chantPart = next.chantPart = match[1];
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
        !off.has("kyrie") &&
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
        l.chantPassage = true;
        entry(l);
        for (const row of lines.slice(i)) {
          if (!["leader", "congregation"].includes(row.line_type)) break;
          row.sung = true;
          row.chantPart = "father";
          recitingLine(row);
          if (normalize(row.content).endsWith("amen")) break;
        }
      }
      if (
        /Dismissal|Conclusion/i.test(mod.name) &&
        l.line_type === "leader" &&
        role === "leader" &&
        /^(glorytogodwhosepower|nowuntohimthatisable)/.test(key)
      ) {
        l.chantPart = "grace";
        const tone = options.responses?.grace || defaults.grace;
        if (tone === "historical") gregoryDoxology(l, options);
        else if (tone === "plain") {
          l.sung = true;
          l.score = "unison";
          entry(l);
        }
      }
      if (
        /Dismissal|Conclusion|Collect|Prayers/i.test(mod.name) &&
        l.line_type === "leader" &&
        normalize(next?.content || "") === "amen" &&
        !l.score &&
        !l.content.includes("<")
      ) {
        const closing = /Dismissal|Conclusion/i.test(mod.name);
        l.chantPart = closing
          ? "grace"
          : section.includes("mission")
            ? "mission"
            : section.includes("oftheday")
              ? "daycollect"
              : /Final Prayers/i.test(mod.name)
                ? "final"
                : "collect";
        if (role === "leader") {
          const tone = options.responses?.collect;
          if (closing || tone === "office") phrase(l, "rise");
          else if (tone === "plain") {
            l.sung = true;
            l.score = "unison";
            entry(l);
          } else collectTone(l, units);
        }
        if (
          !closing &&
          !options.responses?.amen &&
          !options.responses?.collect?.match(/^(office|plain)$/) &&
          !off.has(l.chantPart)
        ) {
          next.formula = {
            key: -1,
            name: "Collect Amen",
            response: true,
            halves: [
              [{ recite: true, cue: true, notes: [{ midi: 70, step: 6 }] }],
            ],
          };
          next.localLines = [
            {
              text: next.content,
              notes: [-70],
              rowSpans: spansForRows([next]),
            },
          ];
        }
      }
      if (
        key === "amen" &&
        (voice || l.line_type === "congregation_dialogue")
      ) {
        l.score = "amen";
        l.sung = true;
        mark(l, ["a", "men"]);
      }
      if (/^thegraceof(?:our|the)lordjesuschrist/.test(key)) {
        const historical =
          (options.responses?.grace || defaults.grace) === "historical";
        l.chantPart = "grace";
        l.sung = true;
        delete l.formula;
        delete l.localLines;
        if (role === "leader") {
          if (!(historical && reedGrace(l))) {
            l.score = "grace-leader";
            mark(l, ["ev", "er", "more"]);
          }
        } else {
          delete l.score;
          delete l.marks;
        }
        if (normalize(next?.content || "") === "amen") {
          next.sung = true;
          next.score = "amen";
          mark(next, ["a", "men"]);
          if (historical && !options.responses?.amen) {
            next.formula = {
              ...responseScore(
                "amen",
                [67, 67],
                "Amen · Archer & Reed 1901",
                [0],
                1,
                undefined,
                [0],
              ),
              response: true,
            };
            next.formula.halves[0][1].long = false;
            next.localLines = [
              {
                text: next.content,
                notes: [67, 67],
                rowSpans: spansForRows([next]),
              },
            ];
          }
        }
      }
    }
    if (ps && !options.gregorian && !options.anglican) {
      let track,
        half = [];
      const finish = (end = 62) => {
        if (track && half.length) {
          const content = half.map((r) => r.content).join(" ");
          const last = half.at(-1);
          const shift = content.length - last.content.length;
          const marks = (last.marks || []).map((m) => ({
            ...m,
            start: m.start + shift,
          }));
          track.push(
            responseLine(
              { content, marks, rowSpans: spansForRows(half) },
              end === 67 ? tunes.rise : tunes.fall,
              end === 67 ? "rise" : "fall",
            ),
          );
        }
        half = [];
      };
      for (const row of lines) {
        if (row.preface || !row.sung || /^glory be/i.test(row.content))
          finish();
        if (row.score === "simple") track = row.localLines = [];
        if (!row.sung || /^glory be/i.test(row.content)) track = null;
        if (!track) continue;
        half.push(row);
        if (row.content.includes("*")) finish(67);
      }
      finish();
    }
    if (ps && options.anglican) {
      // Anglican chant: a harmonized single chant to each psalm, pointed
      // like the canticles. Printed Gregorian cues do not apply.
      const fixed = anglicanChants.includes(options.chant)
        ? options.chant
        : null;
      gregorian(
        lines,
        fixed || (options.chant === CATHEDRAL ? cathedralFor : anglicanFor),
        {
          ...options,
          psalter: null,
          mode: null,
        },
      );
    } else if (ps && options.gregorian) {
      const number = Number(
        lines
          .find((l) => /^Psalm\s+\d/i.test(l.content))
          ?.content.match(/\d+/)?.[0] || 1,
      );
      gregorian(
        lines,
        psalmModes.includes(options.mode) ? options.mode : bernard(number),
        options,
      );
    }
    for (const row of lines) {
      if (row.sung && (ps || /creed/i.test(mod.name))) recitingLine(row);
      if (row.score && !row.formula && !row.marks?.length) {
        if (["simple", "phos", "champneys"].includes(row.score)) entry(row);
        else simple(row);
      }
    }
    return {
      ...mod,
      lines: creditOnce(
        complete(
          lines.map((row, i) => {
            const part = row.chantPart || (row.score && groupOf(row.score));
            return off.has(part) ? original[i] : row;
          }),
          options,
        ),
      ),
    };
  });
}
// Name a setting once under each heading: a staff whose setting has the
// same name as the one before it in the section shows no caption.
function creditOnce(lines) {
  let last = null;
  for (const row of lines) {
    if (/heading/.test(row.line_type)) last = null;
    const name = row.formula?.name;
    if (!name) continue;
    if (name === last) row.formula = { ...row.formula, sameName: true };
    last = name;
  }
  return lines;
}

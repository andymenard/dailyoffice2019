import {
  hopkinsHarmony,
  hopkinsSuffrages,
  modernHarmony,
  elhbHarmony,
  csbDismissalHarmony,
  harmonyPitch,
  harmonyAccidental,
} from "./printedHarmony";
import { spelled } from "./repertoire";
// Negative MIDI numbers are recitations. Zero divides phrases.
// Hopkins, Temple Church Choral Service Book, 2nd ed., pp. 43–47.
// Reduce to the minister and upper voice, both in treble clef. Raise the
// printed bass-clef minister line by one octave; the people stay as printed.
const ferial = {
  "pre1-leader": [-60],
  "pre1-book": [-60, 62, 62, 60],
  "pre2-leader": [64, -67, 69, -67],
  "pre2-book": [-67, 69, 67, -67],
  "pre3-leader": [-67],
  "pre3-book": [-67, 66, 67, -67, 0, 66, 67],
  "pre4-leader": [-67, 69],
  "pre4-book": [-67, 64, -62],
  "sal-leader": [-67],
  "sal-book": [-67],
  "sal-pray": [-67],
  amen: [66, 67],
};
// Barnby · Canada 1938: Joseph Barnby’s ferial responses (Toronto, 1899) as
// printed in The Book of Common Praise (1938). The first exchange stays on
// the common reciting G and the Amen ends G G; the other melodies match
// Hopkins.
const modern = {
  ...ferial,
  "pre1-leader": [-67],
  "pre1-book": [-67, 69, 69, 67],
  // 1938 p. 882: “shall | be, || world without | end. || A- | men.” The
  // last two words of the Gloria are sung on their own chords.
  "pre3-book": [-67, 66, 67, -67, 67, 0, 66, 67],
  amen: [67, 67],
};
const lord = [72, 72, 72, 72, 72, 69, 71];
const christ = Array(7).fill(72);
const merbeckeKyrie = [...lord, 0, ...christ, 0, ...lord];
const plainKyrie = [...christ, 0, ...christ, 0, ...christ];
const plain = "Monotone in C";
const hop = "Hopkins · 1869 print";
const historicKyrie = [
  71, 69, 67, 67, 67, 66, 67, 0, 71, 72, 71, 69, 67, 69, 71, 0, 71, 69, 67, 67,
  67, 66, 67,
];
const benedicamus = {
  "dismiss-leader": [-69, 65, 69],
  "dismiss-book": [67, 64, 62, 60],
  "easter-call": [-69, 0, -69, 65, 69],
  "call-easter": [-69, 65, 69, 0, -69],
  "easter-reply": [-67, 0, 67, 64, 62, 60],
  "reply-easter": [67, 64, 62, 60, 0, -60],
};
// Palmer, The Order of Compline Throughout the Year (1899), p. 13.
// The Salisbury plainsong is transposed from C to a practical reciting G.
// Each English syllable has its own printed note. Easter Alleluias are editorial.
const palmerCall = [67, 67, 67, 64, 66];
const palmerReply = [67, 67, 64, 66];
const palmer = {
  "dismiss-leader": palmerCall,
  "dismiss-book": palmerReply,
  "easter-call": [-67, 0, ...palmerCall],
  "call-easter": [...palmerCall, 0, -66],
  "easter-reply": [-67, 0, ...palmerReply],
  "reply-easter": [...palmerReply, 0, -66],
};
// Archer and Reed, The Choral Service Book (1901), p. 56. The first
// two notes of the four-syllable call are assigned to “Let us” in 2019.
const lutheranCall = [67, 69, [72, 71], 69, 71];
const csbReply = [67, 67, 67, 67];
const csb = {
  "dismiss-leader": lutheranCall,
  "dismiss-book": csbReply,
  "easter-call": [-67, 0, ...lutheranCall],
  "call-easter": [...lutheranCall, 0, -71],
  "easter-reply": [-67, 0, ...csbReply],
  "reply-easter": [...csbReply, 0, -67],
};
// The defaults follow the Book of Common Praise (Canada, 1938) wherever it
// has a setting: Barnby's preces, salutation, suffrages and Amen.
export const defaults = {
  preces: "modern",
  sal: "modern",
  suffrages: "modern",
  amen: "modern",
  kyrie: "elhb",
  dismiss: "csb",
  grace: "historical",
  collect: "collect",
};
export const officeLabels = {
  suffrages: "After Merbecke · 1550",
  preces: "Office · C",
  kyrie: "1912 transposed · C",
  dismiss: "Office · C",
  grace: "Office · C",
  collect: "Simple rise",
  sal: "Office · C",
};

const mer = "Merbecke · 1550";
const historic = {
  ferial: hop,
  modern: "Barnby · Canada 1938",
  centred: "Hopkins · centred on C",
};
export const responseGroups = [
  ["preces", "Opening Preces", { ...historic, plain }],
  [
    "sal",
    "Salutation and Let us pray",
    { merbecke: mer, ferial: hop, modern: historic.modern, plain },
  ],
  ["kyrie", "Kyrie", { elhb: "Lutheran · 1912 · G", merbecke: mer, plain }],
  ["suffrages", "Suffrages", { ...historic, plain }],
  ["hear", "O Lord, hear our prayer", { plain }],
  ["verses", "Other versicles and lesson responses", { plain }],
  [
    "dismiss",
    "Dismissal and Easter Alleluias",
    {
      csb: "Lutheran · Common Service 1918",
      palmer: "Palmer · Salisbury 1899",
      elhb: "1912 reply · adapted call",
      plain,
    },
  ],
  [
    "grace",
    "Grace and closing sentences",
    {
      historical: "Archer & Reed 1901 · Gregory 1905",
      early: "Project setting · G",
      plain,
    },
  ],
  ["collect", "Collect tone", { collect: "Traditional · B♭", plain }],
  ["amen", "Amen", { merbecke: mer, ...historic, plain }],
];
// Merbecke's suffrages are printed in unison. In four-part mode, unless a
// setting was chosen, use Hopkins, whose answers are printed in harmony.
export function effectiveResponses(responses = {}, fourPart = false) {
  return fourPart && !responses.suffrages && !defaults.suffrages
    ? { ...responses, suffrages: "ferial" }
    : responses;
}
export function readResponses(saved) {
  const result = {};
  for (const [key, , choices] of responseGroups)
    if (
      typeof saved?.[key] === "string" &&
      (Object.hasOwn(choices, saved[key]) || saved[key] === "office")
    )
      result[key] = saved[key];
  return result;
}
export function kyrieNotes(choice, fallback) {
  if (!choice || choice === "elhb") return historicKyrie;
  if (choice === "merbecke") return merbeckeKyrie;
  if (choice === "plain") return plainKyrie;
  return fallback;
}
export function groupOf(id) {
  if (/^pre[1-4]-/.test(id)) return "preces";
  if (id === "merbecke") return "suffrages";
  if (id === "pray") return "hear";
  if (["rise", "fall"].includes(id)) return "verses";
  if (id.includes("easter")) return "dismiss";
  return id.split("-")[0];
}
// Hopkins, pp. 46–47. Preserve distinct upper-part endings for the
// recognizable versicles. The modern petitions retain their 2019 words.
function ferialSuffrage(row, choice) {
  const words = row.content.toLowerCase().replace(/[^a-z]/g, "");
  const leader = row.line_type === "leader_dialogue";
  const barnby = choice === "modern" && !leader;
  if (leader && /^olordsave(thy|your)people$/.test(words))
    return { notes: [-67, 64], pointing: ["ple"] };
  if (leader && /ministerswithrighteousness$/.test(words))
    return { notes: [-67, 64, 64], pointing: ["teous", "ness"] };
  if (!leader && /bless(thine|your)inheritance$/.test(words))
    return {
      notes: [-67, 64, 64],
      pointing: ["ri", "tance"],
      harmony: "inheritance",
    };
  if (!leader && /holyspiritfromus$/.test(words))
    return {
      notes: [-67, 67, 67, 64, 66],
      pointing: ["spi", "rit", "from", "us"],
      harmony: "spirit",
    };
  // The Book of Common Praise (1938), p. 884, prints Barnby's answers
  // with the last two syllables as whole notes: “when we call up- | on |
  // thee” (E, then F♯ over B), and “sal- | va | tion”, “joy | ful”, where
  // the second-last syllable repeats the reciting chord before falling to E.
  const long = barnby ? { long: [1, 2] } : {};
  if (!leader && /defendusby(thy|your)mightypower$/.test(words))
    return {
      notes: [-67, 64, 66],
      pointing: ["pow", "er"],
      harmony: "call",
      ...long,
    };
  if (!leader && /justiceandtruth$/.test(words))
    return {
      notes: [-67, 64, 66],
      pointing: ["and", "truth"],
      harmony: "call",
      ...long,
    };
  if (barnby)
    return {
      notes: [-67, 67, 64],
      pointing: "last two",
      harmony: "answer1938",
      ...long,
    };
  return leader
    ? { notes: [-67, 64, 66] }
    : { notes: [-67, 64], harmony: "answer" };
}
// Printed chords as alto, tenor and bass pitches, moved with the melody.
function chords(list, steps = 0, lift = 0, key = 0) {
  return list?.map((chord) =>
    chord
      .split(" ")
      .map(harmonyPitch)
      .map((pitch) => {
        const move = (p) => {
          const moved = { step: p.step + steps, midi: p.midi + lift };
          return {
            ...moved,
            accidental: harmonyAccidental(moved, key, spelled),
          };
        };
        return pitch.then
          ? { ...move(pitch), then: pitch.then.map(move) }
          : move(pitch);
      }),
  );
}
export function setting(row, choices) {
  const id = row.score,
    group = groupOf(id);
  const choice = choices?.[group] || defaults[group];
  if (
    !choice ||
    !responseGroups.some(
      ([key, , options]) => key === group && Object.hasOwn(options, choice),
    )
  )
    return;
  if (choice === "csb") {
    const reply = /book|reply/.test(id);
    if (!reply)
      return {
        notes: csb[id],
        label: "Benedicamus · Archer & Reed 1901",
        key: 1,
        ticks: [],
      };
    const harmony = csbDismissalHarmony;
    const before = id === "easter-reply";
    const after = id === "reply-easter";
    return {
      notes: csb[id],
      label: "Benedicamus · Common Service 1918",
      key: 0,
      ticks: [],
      long: before ? [1, 4] : [0, 3],
      harmony: chords(
        before
          ? [harmony[0], ...harmony]
          : after
            ? [...harmony, harmony.at(-1)]
            : harmony,
      ),
    };
  }
  if (choice === "palmer")
    return {
      notes: palmer[id],
      label: "Benedicamus · Palmer 1899",
      key: 1,
      ticks: [],
    };
  if (choice === "elhb")
    return {
      notes: benedicamus[id],
      label: "Benedicamus · 1912 reply with editorial call",
      harmony: chords(elhbHarmony[id]),
    };
  if (choice === "early")
    return { notes: [-67, 71, 69, 67], label: "Grace · G", key: 1 };
  if (choice === "plain") return { notes: [-72], label: plain, ticks: [0] };
  if (choice === "merbecke") {
    if (id === "amen") return { notes: [72, 72], label: mer, ticks: [0] };
    if (id === "sal-pray") return { notes: [-72], label: mer, ticks: [0] };
    return { notes: [69, -72], label: mer, ticks: [1] };
  }
  // Hopkins pp. 46–47. Repeated G belongs to the recitation. The
  // answer drops to E on the last syllable, or on “ri” in inheritance.
  const suffrage = group === "suffrages" ? ferialSuffrage(row, choice) : null;
  const original =
    suffrage?.notes || (choice === "modern" ? modern : ferial)[id];
  if (!original) return;
  // The centred version recites every exchange on the C above middle C.
  const lift = choice === "centred" ? (id.startsWith("pre1") ? 12 : 5) : 0;
  const notes = original.map((n) => n + Math.sign(n) * lift);
  const key = choice === "centred" ? 0 : 1;
  const steps = lift === 12 ? 7 : lift === 5 ? 3 : 0;
  const harmony = chords(
    suffrage
      ? hopkinsSuffrages[suffrage.harmony]
      : (choice === "modern" ? modernHarmony : hopkinsHarmony)[id],
    steps,
    lift,
    key,
  );
  return {
    notes,
    // The barline after “shall be” in the Gloria, as printed.
    barsAfter: id === "pre3-book" ? [2] : undefined,
    pointing: suffrage?.pointing,
    label: historic[choice],
    key,
    harmony,
    ticks:
      notes.length === 1 || id === "amen"
        ? [0]
        : choice === "modern" && id === "pre3-book"
          ? [1, 5]
          : undefined,
    long: suffrage?.long,
  };
}

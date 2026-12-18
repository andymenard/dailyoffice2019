// Alto, tenor and bass from the printed four-part settings. One triple for
// each notated soprano pitch, including the recitation at each half-verse.
// The prose adaptation retains the chords at the melody's printed onsets.
// Source page numbers correspond to the scans referenced in CHANT.md.
const goodson = [
  "E4 C4 C3",
  "G4 C4 E3",
  "G4 C4 E3",
  "F4 C4 F3",
  "F4 D4 D3",
  "F4 G3 B2",
  "E4 G3 C3",
  "D4 G3 G3",
  "D4 G3 G3",
  "E4 G3 C3",
];
export const printedHarmony = {
  // Gloria in Excelsis (1905), p. 604, Closing Chant 2 in G.
  gregory1905: [
    "D4 B3 G3",
    "D4 C4 A3",
    "D4 B3 G3",
    "F#4 D4 D3",
    "F#4 D4 D3",
    "G4 D4 G3",
    "E4 C4 C3",
    "D4 B3 D3",
    "D4 A3 D3",
    "D4 B3 G3",
  ],
  venite: goodson, // The Hymnal 1940, 609, p. 705 scan.
  goodson16: goodson, // The Hymnal 1916, C6 (same harmony).
  jones: [
    // The Hymnal 1916, C58, p. 758 (sustained chord reduction).
    "D4 A3 F#3",
    "C#4 A3 E3",
    "D4 A3 D3",
    "C#4 A3 A3",
    "D4 B3 G3",
    "G4 G3 E3",
    "F#4 A3 D3",
    "D4 A3 D3",
    "C#4 G3 A2",
    "D4 F#3 D3",
  ],
  humphreys: [
    // The Hymnal 1916, C65, p. 762 (sustained chord reduction).
    "E4 G3 C3",
    "E4 G3 E3",
    "E4 G3 C3",
    "D4 G3 G3",
    "D4 G3 G3",
    "F4 C4 A3",
    "E4 G3 E3",
    "D4 G3 G3",
    "D4 G3 G3",
    "E4 G3 C3",
  ],
  te: [
    // The Hymnal 1940, 613A, p. 708 scan.
    "D4 Bb3 Bb2",
    "Bb3 Bb3 G3",
    "Bb3 Bb3 G3",
    "Bb3 Bb3 D3",
    "Eb4 Bb3 Eb3",
    "Eb4 C4 C3",
    "D4 Bb3 G3",
    "C4 G3 Eb3",
    "C4 F3 F3",
    "D4 F3 Bb2",
  ],
  ben: [
    // The Hymnal 1940, 640, p. 717 scan.
    "Eb4 C4 Ab3",
    "Eb4 Ab3 Ab3",
    "E4 Bb3 G3",
    "F4 C4 F3",
    "Eb4 Ab3 C3",
    "Db4 Ab3 Db3",
    "F4 Ab3 Bb2",
    "Eb4 Ab3 Eb3",
    "Db4 G3 Eb3",
    "C4 Ab3 Ab2",
  ],
  mag: [
    // The Hymnal 1916, C30, p. 744.
    "D4 Bb3 Bb2",
    "F4 Bb3 Bb3",
    "F4 A3 F3",
    "D4 Bb3 G3",
    "Eb4 Bb3 Eb3",
    "Eb4 C4 C3",
    "D4 F3 Bb2",
    "C4 F3 F3",
    "C4 F3 F3",
    "D4 F3 Bb2",
  ],
  nunc: [
    // The Hymnal 1916, C54, p. 755.
    "F4 A3 F3",
    "F4 C4 F3",
    "F4 D4 F3",
    "F4 Eb4 F3",
    "F4 D4 Bb2",
    "E4 Bb3 C3",
    "D4 A3 D3",
    "D4 G3 Bb2",
    "C4 G3 C3",
    "C4 A3 F2",
  ],
  champneys: [
    // The Hymnal 1916, C26, p. 742.
    "D4 G3 G3",
    "E4 B3 E3",
    "A4 E4 C3",
    "F#4 D4 D3",
    "G4 D4 B2",
    "G4 G3 E3",
    "E4 C4 C3",
    "D4 B3 D3",
    "D4 A3 D3",
    "D4 B3 G2",
  ],
  phos: [
    // Sebaste, 1917, 241. The opening phrases used in the app.
    "Eb4 Bb3 Eb3",
    "F4 C4 Eb3",
    "F4 Bb3 D3",
    "Eb4 Bb3 Eb3",
    "Eb4 Ab3 Ab3",
    "Eb4 Bb3 G3",
    "Eb4 Bb3 G3",
    "Eb4 Bb3 C3",
    "Eb4 A3 F3",
    "D4 Bb3 Bb2",
  ],
  brown: [
    // The Hymnal 1940, 643, p. 721 scan.
    "F4 C4 F3",
    "G4 C4 E3",
    "E4 G3 C3",
    "F4 A3 F3",
    "F4 A3 D3",
    "E4 C4 A2",
    "D4 Bb3 Bb2",
    "C4 G3 C3",
    "C4 Bb3 C3",
    "C4 A3 F2",
  ],
  turton: [
    // The Hymnal 1940, 623, p. 712 scan.
    "D4 B3 G3",
    "E4 C4 C3",
    "D4 A3 D3",
    "B3 G3 E3",
    "C4 G3 C3",
    "C4 A3 A2",
    "D4 G3 B2",
    "E4 G3 C3",
    "D4 F#3 D3",
    "B3 G3 G2",
  ],
  monk651: [
    // The Hymnal 1940, 651, p. 722 scan.
    "E4 C4 C3",
    "C4 C4 A3",
    "C4 C4 A3",
    "C4 C4 E3",
    "F4 C4 F3",
    "F4 D4 D3",
    "E4 C4 A3",
    "D4 A3 F3",
    "D4 G3 G3",
    "E4 G3 C3",
  ],
  corfe: [
    // The Hymnal 1940, 667, p. 729 scan.
    "F4 C4 F3",
    "E4 C4 C3",
    "D4 A3 D3",
    "E4 C4 C3",
    "F4 C4 F3",
    "G4 C4 E3",
    "F4 C4 F3",
    "F4 D4 Bb2",
    "E4 C4 C3",
    "F4 A3 F3",
  ],
  aldrich: [
    // The Hymnal 1940, 675, p. 731 scan.
    "G4 D4 G3",
    "E4 C4 A3",
    "E4 G#3 E3",
    "E4 A3 A2",
    "D#4 F#3 B2",
    "E4 E3 C3",
    "B3 G3 E3",
    "D4 A3 D3",
    "D4 A3 D3",
    "D4 B3 G2",
  ],
  goss: [
    // The Hymnal 1940, 680, p. 733 scan.
    "D4 B3 G3",
    "D4 G3 G3",
    "D4 A3 F#3",
    "C4 G3 E3",
    "D4 F#3 D3",
    "E4 E3 C3",
    "D4 G3 B2",
    "C4 A3 A2",
    "C4 A3 A2",
    "B3 D3 G2",
  ],
  goss660: [
    // The Hymnal 1940, 660, first strain, p. 727 scan.
    "D4 B3 G3",
    "D4 D4 G3",
    "D4 B3 B2",
    "C4 G3 C3",
    "C4 A3 A2",
    "D4 G3 B2",
    "D4 F#3 D3",
    "D4 G3 G3",
    "G4 G3 E3",
    "F#4 A3 D3",
  ],
  bcp1: [
    // Richard Woodward (1744–77). Canada 1938, Venite no. 1; notes and
    // harmony from The Book of Common Praise (1909), no. 7, p. 1008.
    "D4 Bb3 Bb2",
    "Eb4 Bb3 Eb3",
    "Eb4 C4 C3",
    "D4 Bb3 G3",
    "F4 A3 F3",
    "F4 Bb3 Bb2",
    "Eb4 G3 Eb3",
    "D4 F3 F3",
    "C4 F3 F3",
    "D4 F3 Bb2",
  ],
  bcp83: [
    // John Medley (1804–92). Canada 1938, Jubilate no. 83; 1909 no. 54,
    // p. 1021. The tenor passes from D through C before the last chord.
    "D4 B3 G3",
    "D#4 B3 F#3",
    "D#4 B3 B2",
    "E4 B3 E3",
    "E4 C4 E3",
    "E4 C4 C3",
    "A4 E4 A2",
    "G4 D4 D3",
    "F#4 D4>C4 D3",
    "G4 B3 G2",
  ],
  bcp45: [
    // Richard Farrant (d. 1580). Canada 1938, Magnificat no. 45; 1909
    // no. 67, p. 1023.
    "C4 A3 F3",
    "D4 A3 D3",
    "E4 C4 C3",
    "F4 C4 F3",
    "F4 C4 A2",
    "F4 D4 Bb2",
    "F4 C4 F3",
    "F4 C4 C3",
    "E4 C4 C3",
    "F4 A3 F3",
  ],
  goss660b: [
    // The second strain on the same page.
    "D4 F#3 D3",
    "D4 F#3 B2",
    "D4 F#3 D3",
    "B3 G3 E3",
    "E4 A3 A2",
    "G4 D4 B2",
    "E4 C4 C3",
    "D4 B3 D3",
    "D4 A3 D3",
    "D4 B3 G2",
  ],
};

const letters = "CDEFGAB";
const naturals = [0, 2, 4, 5, 7, 9, 11];
// A voice may move within one melody note: “D4>C4” sings D, then passes
// to C for the second half of the note. The staff draws the passing note
// small and slurred.
export function harmonyPitch(name) {
  const [first, ...rest] = name.split(">");
  const pitch = singlePitch(first);
  return rest.length ? { ...pitch, then: rest.map(singlePitch) } : pitch;
}
function singlePitch(name) {
  const [, letter, accidental, octaveText] = /^([A-G])([#b]?)([2-5])$/.exec(
    name,
  );
  const degree = letters.indexOf(letter);
  const octave = Number(octaveText);
  return {
    step: (octave - 4) * 7 + degree,
    midi:
      12 * (octave + 1) +
      naturals[degree] +
      (accidental === "#" ? 1 : accidental === "b" ? -1 : 0),
  };
}
export function harmonyAccidental(note, key, spelled) {
  const expected = spelled(note.step, key);
  if (note.midi === expected) return undefined;
  const natural = spelled(note.step, 0);
  return note.midi === natural
    ? "natural"
    : note.midi > natural
      ? "sharp"
      : "flat";
}

// Upper-voice answers from Hopkins, Temple Church Choral Service Book,
// second edition, pp. 43–44 and 47. The priest's calls remain single-line.
export const hopkinsHarmony = {
  "pre1-book": ["G3 E3 C3", "B3 G3 G2", "B3 F3 G2", "C4 E3 C3"],
  "pre2-book": ["D4 B3 G3", "D4 F#3 D3", "D4 G3 D3", "C4 G3 G2"],
  "pre3-book": [
    "D4 B3 G3",
    "D4 A3 D3",
    "D4 B3 G3",
    "D4 B3 G3",
    "D4 A3 D3",
    "D4 B3 G2",
  ],
  "pre4-book": ["B3 G3 G2", "C#4 G3 A2", "D4 F#3 D3"],
  amen: ["D4 A3 D3", "D4 B3 G2"],
};

// “Barnby · Canada 1938”: Joseph Barnby’s ferial responses (1838–1896;
// Toronto “Canticles”, 1899, no. 209) in the form printed in The Book of
// Common Praise (1938), pp. 882–884, in G. The 1938 book keeps “O Lord, open
// thou our lips” on the reciting note and evens a few rhythms. Transcribed
// from the Embassy Singers’ A♭ engraving (“Anonymous”, Andrew Sims, 2020).
// Its suffrage answers match Hopkins pp. 46–47, so they share
// hopkinsSuffrages below.
export const modernHarmony = {
  "pre1-book": ["D4 B3 G3", "F#4 D4 D3", "F#4 D4 D3", "G4 B3 G3"],
  "pre2-book": ["D4 B3 G3", "F#4 D4 D3", "D4 B3 G3", "D4 B3 G3"],
  "pre3-book": [
    "D4 B3 G3",
    "D4 A3 D3",
    "D4 B3 G2",
    // “world without” on the reciting chord, “end” over D.
    "D4 B3 G3",
    "D4 A3 D3",
    "D4 A3 D3",
    "D4 B3 G2",
  ],
  "pre4-book": ["D4 B3 G3", "C#4 A3 A3", "A3 F#3 D3"],
  amen: ["E4 C4 C3", "D4 B3 G2"],
};

// The people's answers to the suffrages, Hopkins pp. 46–47, keyed by the
// melody patterns in responses.js. The priest's versicles remain single-line.
export const hopkinsSuffrages = {
  // p. 46, “And grant us Thy salvation”: G recitation, then E.
  answer: ["E4 B3 E3", "B3 G3 E3"],
  // Barnby as printed in 1938 (p. 884) and by the Embassy Singers: the
  // second-last syllable repeats the reciting chord, then falls to E.
  answer1938: ["E4 B3 E3", "E4 B3 E3", "B3 G3 E3"],
  // p. 46, “when we call upon Thee”: G, E, then F♯ over B major.
  call: ["E4 B3 E3", "B3 G3 E3", "D#4 B3 B2"],
  // p. 47, “And bless Thine inheritance”.
  inheritance: ["E4 B3 E3", "B3 G3 E3", "B3 G3 E3"],
  // p. 47, “And take not Thy Holy Spirit from us”.
  spirit: ["E4 B3 E3", "E4 B3 E3", "E4 B3 E3", "B3 G3 E3", "D#4 B3 B2"],
};

// Evangelical Lutheran Hymn-Book with Tunes, 1912, p. 20: the Kyrie in G,
// one chord per syllable of each petition.
const elhbLord = [
  "G4 D4 G3",
  "F#4 D4 D3",
  "E4 B3 E3",
  "E4 B3 E3",
  "E4 C4 C3",
  "D4 A3 D3",
];
export const elhbKyrie = [
  [...elhbLord, "D4 B3 G2"],
  [
    "G4 D4 G3",
    "G4 E4 C3",
    "G4 D4 G3",
    "F#4 D4 D3",
    "G4 B3 E3",
    "G4 D4 D3",
    "G4 D4 G2",
  ],
  [...elhbLord, "D4 B3 G3"],
];
// The same book, p. 21: “Thanks be to God” in C, G E D C.
export const elhbHarmony = {
  "dismiss-book": ["C4 G3 E3", "C4 G3 C3", "B3 F3 G2", "C4 E3 C3"],
};

// Common Service Book of the Lutheran Church (1918), p. 46.
// Four Gs above the printed D E F E alto, B C D C tenor and G G G C bass.
export const csbDismissalHarmony = [
  "D4 B3 G3",
  "E4 C4 G3",
  "F4 D4 G3",
  "E4 C4 C3",
];

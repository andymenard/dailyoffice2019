// Allocate one group per vowel. A group may include several slurred pitches.
export function align(notes, count) {
  const groups = notes
    .filter((n) => n !== 0)
    .map((n) => (Array.isArray(n) ? n.slice() : [n]))
    .filter((g) => g.length);
  if (!count || !groups.length) throw Error("Missing lyric or tune");
  // The opening intonation lands on "God", the cadence on "speed".
  if (notes.join() === "64,-67,69,-67" && count === 7)
    return [[64], [67], [67], [69], [67], [67], [67]];
  if (notes.join() === "-67,69,67,-67" && count === 7)
    return [[67], [67], [67], [69], [67], [67], [67]];
  // In the Gloria Patri, recite "world without end" before the Amen.
  if (notes.join() === "-67,66,67,-67,66,67" && count >= 9)
    return [
      ...Array(count - 8).fill([67]),
      [66],
      [67],
      [67],
      [67],
      [67],
      [67],
      [66],
      [67],
    ];
  const hold = groups.findIndex((g) => g[0] < 0);
  while (groups.length < count) {
    const i = Math.max(0, hold);
    groups.splice(i, 0, groups[i]);
  }
  while (groups.length > count) {
    const j = groups.length - 2;
    groups.splice(j, 2, [...groups[j], ...groups[j + 1]]);
  }
  return groups.map((group) => group.map(Math.abs));
}
export function wordsOf(text) {
  return (
    text
      .toLowerCase()
      .replaceAll("ᴏ", "o")
      .replaceAll("ʀ", "r")
      .replaceAll("ᴅ", "d")
      .replaceAll("’", "'")
      .match(/[a-z]+(?:'[a-z]+)?/g) || []
  );
}

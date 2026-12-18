// PDF pointing is indexed only on this device. The liturgical text in the
// office stays authoritative, and matching requires the complete half-verse.
export function psalterLetters(text) {
  return text
    .normalize("NFD")
    .toLowerCase()
    .replace(/ᴏ/g, "o")
    .replace(/ʀ/g, "r")
    .replace(/ᴅ/g, "d")
    .replace(/[^a-z]/g, "");
}

export function printedSource(pages, text, psalm, mode) {
  const key = psalterLetters(text);
  if (!key) return null;
  let found = null;
  for (const page of pages || []) {
    if (page.psalm && page.psalm !== psalm) continue;
    if (mode && page.mode && page.mode !== mode) continue;
    let from = 0;
    while (from < page.text.length) {
      const at = page.text.indexOf(key, from);
      if (at < 0) break;
      const match = page.styles.slice(at, at + key.length);
      if (found && (match !== found.styles || page.mode !== found.mode))
        return null;
      found = { styles: match, mode: page.mode };
      from = at + key.length;
    }
  }
  return found;
}

export function printedPointing(pages, text, psalm, mode) {
  return printedSource(pages, text, psalm, mode)?.styles || null;
}

export function printedCadence(groups, parts, stylesForPart) {
  // A parenthesized pitch can carry several intervening syllables. Work
  // backwards from the end, leaving at least one syllable for recitation.
  const choices = [];
  const styles = parts.map(stylesForPart);
  function matches(group, at) {
    const expected = group.notes.length > 1 ? "i" : group.cue ? "b" : "r";
    return styles[at] && [...styles[at]].every((style) => style === expected);
  }
  function search(index, at, tail) {
    if (choices.length > 1 || at < 0) return;
    if (index === 0) {
      choices.push([groups[0], ...tail]);
      return;
    }
    const group = groups[index];
    if (group.optional) {
      search(index - 1, at, tail);
      for (let n = 1; at - n >= 0 && matches(group, at - n + 1); n++) {
        search(index - 1, at - n, [...Array(n).fill(group), ...tail]);
      }
    } else if (matches(group, at)) {
      search(index - 1, at - 1, [group, ...tail]);
    }
  }
  search(groups.length - 1, parts.length - 1, []);
  return choices.length === 1 ? choices[0] : null;
}

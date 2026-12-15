import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { phrase, render, sing, sampleRate } from "./localSinger";
import { prepare } from "./music";
import { tunes } from "./player";

it("sings one note per Kyrie vowel and changes pitch without changing duration", () => {
  const notes = tunes.kyrie.slice(0, 7);
  const line = "Lord, have mercy upon us.";
  const sound = render(phrase(line, notes));
  expect(sound.every(Number.isFinite)).toBe(true);
  expect(sound.some((x) => Math.abs(x) > 0.05)).toBe(true);
  const shifted = render(phrase(line, notes, -5));
  expect(shifted.length).toBe(sound.length);
  expect(shifted[4000]).not.toEqual(sound[4000]);
});
it("streams two half-verses at a time and stops on cancellation", () => {
  const nodes = [];
  let active = true;
  const ctx = {
    currentTime: 1,
    createBuffer: (_, n) => ({ duration: n / sampleRate, copyToChannel() {} }),
    createBufferSource: () => ({ connect() {}, start() {} }),
  };
  sing(
    ctx,
    Array(9).fill({ text: "O Lord", notes: [-65, 62] }),
    0,
    nodes,
    () => active,
    () => {},
  );
  expect(nodes.length).toBe(2);
  const second = nodes[1];
  nodes[0].onended();
  expect(nodes[0]).toBe(second);
  expect(nodes.length).toBe(2);
  active = false;
  second.onended();
  expect(nodes[0]).toBe(second);
});
it("keeps the last half and stops before the Gloria", () => {
  const lines = [
    { preface: 1, content: "O God, *" },
    { content: "my heart is fixed." },
    { content: "Glory be to the Father" },
  ].map((l) => ({ ...l, line_type: "leader" }));
  const module = { name: "Psalms", lines };
  expect(
    prepare([module], "leader")[0].lines[0].localLines.map((l) => l.notes),
  ).toEqual([
    [-65, 67],
    [-65, 62],
  ]);
  expect(
    prepare([module], "leader", { gregorian: true })[0].lines[0].localLines,
  ).toBeUndefined();
});
it.runIf(process.env.PSALMS)(
  "covers all psalm half verses in both translations",
  () => {
    const data = JSON.parse(readFileSync(process.env.PSALMS));
    expect(data.length).toBe(150);
    for (const ps of data)
      for (const row of ps.verses)
        for (const [field, s] of Object.entries(row)) {
          if (field.includes("half") && s?.trim())
            phrase(s, [-65, field.startsWith("first") ? 67 : 62]);
        }
  },
);

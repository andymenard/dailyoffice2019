import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { prepare } from "./music";
import { plan, kyrieTrack, veniteTrack } from "./cantor";
import { tracks } from "./cantor.json";
import { tunes } from "./player";
it("keeps voice and keyboard synchronized through pitch changes", () => {
  const normal = plan(kyrieTrack, 0);
  // The practice recording is sung in G, a fourth below the printed Kyrie in C.
  expect(normal.flatMap((p) => p.notes.map((n) => n.midi + 5))).toEqual(
    tunes.kyrie.filter(Boolean),
  );
  for (const keys of Object.values(tracks)) {
    const shifted = plan(keys, -12);
    const base = plan(keys, 0);
    shifted.forEach((p, i) => {
      expect(p.at).toEqual(2 * base[i].at);
      p.notes.forEach((n, j) => {
        expect(n.midi).toEqual(base[i].notes[j].midi - 12);
        expect(n.duration).toBeGreaterThan(0);
        expect(n.at).toBeLessThan(p.at + p.duration / p.rate);
      });
    });
  }
  expect(
    veniteTrack(Array(14).fill([{ content: "other words" }]), true),
  ).toBeUndefined();
});
const fixture = process.env.CANTICLE_FIXTURE;
it.runIf(fixture)("selects only matching Venite recordings", () => {
  const { texts } = JSON.parse(readFileSync(fixture)).canticles.find(
    (c) => c.slug === "venite",
  );
  for (const [style, lines] of Object.entries(texts)) {
    for (const score of ["venite", "goodson16", "s3"]) {
      const result = prepare([{ name: "venite", lines }], "leader", {
        overrides: { venite: score },
      })[0].lines;
      const track = result.find((l) => l.cantor)?.cantor;
      if (score === "s3") expect(track).toBeUndefined();
      else expect(track?.length, style + score).toBe(22);
    }
  }
});

// Optional integration test against a downloaded /api/v1/canticles response.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { prepare, splitSong } from "./music";
import { books, choices, pitches, songs } from "./repertoire";
import { staffLayout } from "./staffLayout";
import { mapLocalLinesToLayout } from "./noteMap";
import { underlay } from "./localSinger";

const fixture = process.env.CANTICLE_FIXTURE;
it.runIf(fixture)(
  "checks real canticle text against the printed cues for each permitted setting",
  () => {
    const { canticles } = JSON.parse(readFileSync(fixture, "utf8"));
    expect(canticles.map((c) => c.slug.replaceAll("-", "")).sort()).toEqual(
      songs.map((s) => s[1]).sort(),
    );
    for (const { slug, texts } of canticles) {
      const id = slug.replaceAll("-", "");
      for (const [style, lines] of Object.entries(texts))
        for (const choice of [...Object.keys(books), ...choices(id)]) {
          const pref = Object.hasOwn(books, choice)
            ? { book: choice }
            : { overrides: { [id]: choice } };
          const rendered = prepare([{ name: slug, lines }], "leader", pref)[0]
            .lines;
          const label = [slug, style, choice].join(" ");
          const verses = rendered.filter((l) => l.sung);
          expect(verses.length, label).toBeGreaterThan(0);
          expect(
            verses.every(
              (l) =>
                l.marks?.length &&
                l.marks.every(
                  (m, i, ms) =>
                    m.start >= 0 &&
                    m.end > m.start &&
                    m.end <= l.content.length &&
                    (!i || m.start >= ms[i - 1].end),
                ),
            ),
            label,
          ).toBe(true);
          const halves = splitSong(id, verses);
          expect(halves.length % 2, label).toBe(0);
          let score, linesForStaff, maps, verse;
          expect(halves[0][0].score, label).toBeTruthy();
          for (const [index, h] of halves.entries()) {
            if (h[0].score) {
              score = h[0].formula;
              linesForStaff = h[0].localLines;
              maps = mapLocalLinesToLayout(linesForStaff, staffLayout(score));
              verse = 0;
            }
            const marks = h.flatMap((l) => l.marks || []);
            expect(
              marks.some((m) => m.accent),
              label,
            ).toBe(true);
            if (!score) continue;
            const groups = score.halves[index % 2];
            expect(pitches(score).every(Number.isFinite), label).toBe(true);
            const line = linesForStaff[verse];
            const map = maps[verse++];
            const detail = label + " " + line.text;
            const sung = underlay(line);
            expect(map, detail).toBeTruthy();
            expect(
              sung.groupSources.every((refs, k) =>
                refs.every(
                  ({ entry, note }, i) =>
                    map[entry]?.[note]?.midi === sung.groups[k][i],
                ),
              ),
              detail,
            ).toBe(true);
            expect(
              marks.filter((m) => m.slur),
              detail,
            ).toHaveLength(
              line.anchors.filter((a) => a.group.length > 1).length,
            );
            for (const a of line.anchors.filter((a) => a.group.length > 1)) {
              const refs = map[a.source];
              const start = refs[0].group;
              const drawn = staffLayout(score).groups[start];
              expect(drawn.notes.length > 1 || drawn.verseSlur, detail).toBe(
                true,
              );
            }
            if (line.anchors[0]?.source === 1) {
              expect(sung.groups.slice(-line.anchors.length), detail).toEqual(
                line.anchors.map((a) => a.group),
              );
            }
            expect(
              marks.filter((m) => m.accent && !m.optional),
              label,
            ).toHaveLength(groups.filter((g) => g.cue).length);
          }
        }
    }
  },
  15000,
);

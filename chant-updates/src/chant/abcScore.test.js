import { expect, it } from "vitest";
import { toAbc, events } from "./abcScore";
import { pattern } from "./repertoire";
import { setting } from "./responses";
import { responseScore } from "./staffLayout";

const response = (id, choice) => {
  const s = setting(
    { score: id, content: "", line_type: "congregation_dialogue" },
    { preces: choice },
  );
  return {
    ...responseScore(id, s.notes, s.label, s.ticks, s.key, s.harmony),
    response: true,
  };
};

it("writes Medley's tenor tied into its passing C", () => {
  const abc = toAbc(pattern("bcp83"), "bcp83");
  expect(abc).toContain("K:G");
  expect(abc).toMatch(/\[V:T\] .*\| D2- D C \| B,4 \|\]/);
  const { notes } = events(pattern("bcp83"), "bcp83");
  const tenor = notes.filter((n) => n.part === 2).map((n) => n.midi);
  expect(tenor.slice(-3)).toEqual([62, 60, 59]);
});

it("writes Barnby's 1938 rhythms", () => {
  for (const id of ["pre1-book", "pre2-book", "pre3-book", "pre4-book"]) {
    const abc = toAbc(response(id, "modern"), id);
  }
  const pre4 = toAbc(response("pre4-book", "modern"), "pre4-book");
  expect(pre4).toMatch(/\[V:S\] G4 E3 D D4 \|\]/);
  const common = pattern("bcp83", { commonRecitation: true });
});

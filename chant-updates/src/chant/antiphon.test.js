import { expect, it } from "vitest";
import { prepare } from "./music";
import { buildPlan } from "./player";
import { staffLayout } from "./staffLayout";
import { mapLocalLinesToLayout } from "./noteMap";

const say = (id, content, line_type = "congregation") => ({
  id,
  line_type,
  content,
});
const antiphon =
  "O Root of Jesse, that stands for an ensign of the people: come, to deliver us, and tarry not.";

it("says the O Antiphon before and after the Magnificat, unsung", () => {
  const lines = [
    say("h", "MAGNIFICAT", "heading"),
    say("a1", antiphon),
    say("s1", "", "spacer"),
    say("v1", "My soul magnifies the Lord, *"),
    say("v2", "and my spirit rejoices in God my Savior;"),
    say(
      "g1",
      "Glory be to the Father, and to the Son, and to the Holy Spirit; *",
    ),
    say(
      "g2",
      "as it was in the beginning, is now, and ever shall be, world without end. Amen.",
    ),
    say("s2", "", "spacer"),
    say("a2", antiphon),
  ];
  const out = prepare([{ name: "First Canticle", lines }], "book")[0].lines;
  const byId = Object.fromEntries(out.map((l) => [l.id, l]));
  expect(byId.a1.sung).toBeFalsy();
  expect(byId.a2.sung).toBeFalsy();
  expect(byId.v1.sung).toBe(true);
  expect(byId.v1.chantPassage).toBe(true);
  expect(byId.g2.sung).toBe(true);
});

it("holds a one-syllable reciting chord as long as a cadence note", () => {
  const lines = [
    say("h", "NUNC DIMITTIS", "heading"),
    say("v1", "Lord, now let your servant depart in peace, *"),
    say("v2", "according to your word."),
  ];
  const out = prepare([{ name: "Second Canticle", lines }], "book", {
    fourPart: true,
    book: 1916,
  })[0].lines;
  const row = out.find((l) => l.formula);
  const maps = mapLocalLinesToLayout(row.localLines, staffLayout(row.formula));
  const plan = buildPlan(
    row.localLines.map((l, i) => ({ ...l, noteMap: maps[i], fourPart: true })),
    12,
    0,
  );
  // “ac-” alone on C54's reciting B flat.
  const recite = plan.notes.find((n) => n.midi === 70 && n.start > 3);
  expect(recite.end - recite.start).toBeGreaterThanOrEqual(0.53);
});

it("can leave the Invitatory antiphon unsung and still sing the Venite", () => {
  const module = () => ({
    name: "Invitatory",
    lines: [
      say("h", "Venite", "heading"),
      say("a1", "Our King and Savior now draws near:", "leader"),
      say("a2", "O come, let us adore him."),
      say("s1", "", "spacer"),
      say("v1", "O come, let us sing unto the Lord; *"),
      say("v2", "let us heartily rejoice in the strength of our salvation."),
    ],
  });
  const sing = (disabled) =>
    prepare([module()], "leader", { disabled })[0].lines;
  const byId = (lines) => Object.fromEntries(lines.map((l) => [l.id, l]));
  const on = byId(sing([]));
  expect(on.a1.localLines?.length).toBeGreaterThan(0);
  const off = byId(sing(["antiphons"]));
  expect(off.a1.localLines).toBeUndefined();
  expect(off.a2.localLines).toBeUndefined();
  expect(off.a2.sung).toBeFalsy();
  expect(off.v1.sung).toBe(true);
});

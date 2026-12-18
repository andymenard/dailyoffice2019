import { it, expect } from "vitest";
import { prepare } from "./music";
import { underlay, phrase } from "./localSinger";
function pair(a, b, name = "Preces") {
  return prepare(
    [
      {
        name,
        lines: [
          { line_type: "heading", content: name },
          { line_type: "leader_dialogue", content: a },
          { line_type: "congregation_dialogue", content: b },
        ],
      },
    ],
    "leader",
    // The office setting in C, not the 1938 default.
    { responses: { preces: "ferial", suffrages: "office" } },
  )[0]
    .lines.slice(1)
    .map((l) => l.localLines[0]);
}
it("starts the opening cadence on claim, and the next pair on God, speed and haste", () => {
  const [, answer] = pair(
    "O Lord, open our lips;",
    "And our mouth shall proclaim your praise.",
  );
  expect([...underlay(answer).emphasis]).toEqual([5]);
  expect(underlay(answer).groups.slice(-3)).toEqual([[62], [62], [60]]);
  const [lead, people] = pair(
    "O God, make speed to save us;",
    "O Lord, make haste to help us.",
  );
  expect([...underlay(lead).emphasis]).toEqual([1, 3]);
  expect([...underlay(people).emphasis]).toEqual([3]);
  expect(underlay(lead).groups.flat()).toEqual([64, 67, 67, 69, 67, 67, 67]);
});
it.each([
  "And grant us your salvation.",
  "And bless your inheritance.",
  "And defend us by your mighty power.",
  "Let not the needy, O Lord, be forgotten.",
])("keeps each cadence syllable on its own pitch in %s", (s) => {
  const [, line] = pair("O Lord, show your mercy upon us;", s, "Suffrages");
  const { groups, emphasis } = underlay(line);
  expect(groups.slice(-2)).toEqual([[69], [71]]);
  expect([...emphasis]).toEqual([groups.length - 2]);
});
it.each(["venite", "goodson16"])(
  "follows the printed Goodson pointing in %s even if another verse changes",
  (score) => {
    const lines = [
      "O come, let us sing unto the Lord; *",
      "let us heartily rejoice in the strength of our salvation.",
      "Let us come before his presence with thanksgiving *",
      "and show ourselves glad in him with psalms.",
      "For the Lord is a great God *",
      "and a different ending.",
    ].map((content) => ({ content, line_type: "congregation" }));
    const rows = prepare([{ name: "Venite", lines }], "book", {
      overrides: { venite: score },
      commonRecitation: false,
    })[0].lines;
    const [call, response, thanks, , great] = rows.flatMap(
      (r) => r.localLines || [],
    );
    const tail = (l, n) => underlay(l).groups.slice(-n);
    expect(tail(call, 4)).toEqual([[72], [72], [71], [69]]);
    expect(tail(response, 4)).toEqual([[74], [72], [72, 71], [72]]);
    expect(tail(thanks, 3)).toEqual([[72, 71], [69], [69]]);
    expect(tail(great, 2)).toEqual([[72, 71], [69]]);
    expect(rows[0].marks[0]).toMatchObject({ same: true, accent: true });
    expect(
      rows[1].marks.map((m) => rows[1].content.slice(m.start, m.end)),
    ).toEqual(["our", "va"]);
    expect(rows[1].marks[1].slur).toBe(true);
    expect(rows[0].formula.halves[1][3].verseSlur).toBe(true);
  },
);
it("makes a slur continuous and follows its printed start", () => {
  const line = {
    text: "O Lord",
    notes: [-67, [69, 67]],
    anchors: [{ at: 2, group: [69, 67], accent: true }],
  };
  const events = phrase(line.text, line.notes, 0, line);
  const i = events.findIndex((e) => e.continues);
  expect(events[i].midi).toBe(57);
  expect(events[i + 1]).toMatchObject({
    midi: 55,
    joined: true,
    c: events[i].c,
  });
});
it("recognizes the reshaped intonation and Gloria cadence in any key", async () => {
  const { alignDetailed } = await import("./alignment");
  for (const t of [0, 5, -7]) {
    const up = (notes) =>
      notes.map((n) => (n ? Math.sign(n) * (Math.abs(n) + t) : 0));
    expect(alignDetailed(up([64, -67, 69, -67]), 7).groups.flat()).toEqual(
      [64, 67, 67, 69, 67, 67, 67].map((n) => n + t),
    );
    expect(
      alignDetailed(up([-67, 66, 67, -67, 66, 67]), 10).groups.flat(),
    ).toEqual([67, 67, 66, 67, 67, 67, 67, 67, 66, 67].map((n) => n + t));
  }
});

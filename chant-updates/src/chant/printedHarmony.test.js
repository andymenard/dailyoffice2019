// @vitest-environment jsdom
import { expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { pattern, pitches, written } from "./repertoire";
import { printedHarmony } from "./printedHarmony";
import { prepare } from "./music";
import { staffLayout } from "./staffLayout";
import { mapLocalLinesToLayout } from "./noteMap";
import { buildPlan } from "./player";
import { phrase, render, renderHarmony } from "./localSinger";
import Formula from "./Formula.vue";
import MusicOptions from "./MusicOptions.vue";
import { musicPrefs } from "./settings";

it("defaults to the published key and transposes all four pitches together only on request", () => {
  for (const [id, chords] of Object.entries(printedHarmony)) {
    const score = pattern(id);
    expect(score, id).toEqual(written(id));
    const notes = score.halves.flat().flatMap((group) => group.notes);
    expect(notes, id).toHaveLength(chords.length);
    for (const note of notes) expect(note.harmony, id).toHaveLength(3);
    const common = pattern(id, { commonRecitation: true });
    const transposed = common.halves.flat().flatMap((group) => group.notes);
    const shift = transposed[0].midi - notes[0].midi;
    expect(
      transposed.map((note) => [note.midi, ...note.harmony.map((p) => p.midi)]),
      id,
    ).toEqual(
      notes.map((note) =>
        [note.midi, ...note.harmony.map((p) => p.midi)].map(
          (midi) => midi + shift,
        ),
      ),
    );
  }
  expect(pattern("venite").key).toBe(0);
  expect(pitches(pattern("venite"))[0]).toBe(-67);
  expect(pattern("I.1").key).toBe(-1);
});

it("schedules and synthesizes the verified Goodson harmony on the same syllables as the melody", () => {
  const text = [
    "O come, let us sing unto the Lord; *",
    "let us heartily rejoice in the strength of our salvation.",
  ];
  const [first] = prepare(
    [
      {
        name: "Venite",
        lines: text.map((content) => ({ content, line_type: "congregation" })),
      },
    ],
    "book",
  )[0].lines;
  const layout = staffLayout(first.formula);
  const [noteMap] = mapLocalLinesToLayout(first.localLines, layout);
  const line = { ...first.localLines[0], noteMap, fourPart: true };
  const plan = buildPlan([line], 12, 0);
  expect([plan.notes[0].midi, ...plan.notes[0].harmony]).toEqual([
    67, 64, 60, 48,
  ]);
  const melody = buildPlan([{ ...line, fourPart: false }], 12, 0);
  expect(plan.notes.map(({ harmony, ...note }) => note)).toEqual(melody.notes);
  const events = phrase(line.text, line.notes, 12, line);
  const solo = render(events);
  const choir = renderHarmony(events, line);
  expect(choir.length).toBe(solo.length);
  expect(choir.some((sample, i) => Math.abs(sample - solo[i]) > 0.03)).toBe(
    true,
  );
  expect(renderHarmony(events, { ...line, fourPart: false })).toEqual(solo);
});

it("displays harmony only when requested and keeps Gregorian chant monophonic", async () => {
  const score = written("venite");
  const view = mount(Formula, {
    props: { score, layout: staffLayout(score), fourPart: false },
  });
  expect(view.findAllComponents({ name: "HarmonyNote" })).toHaveLength(0);
  await view.setProps({ fourPart: true });
  expect(view.get("svg").attributes("aria-label")).toContain("SATB");
  // Tenor and bass sit on a bass clef: its two dots straddle the F line, and
  // a bass C3 is drawn in the second space from the top (staff step 5).
  expect(view.findAll("text").some((node) => node.text() === "8")).toBe(false);
  expect(view.findAll("circle").map((c) => c.attributes("cy"))).toEqual([
    "36",
    "31",
    "41",
  ]);
  const steps = view
    .findAllComponents({ name: "HarmonyNote" })
    .map((note) => note.props("step"));
  expect(steps).toContain(5);
  expect(
    written("I.1")
      .halves.flat()
      .flatMap((group) => group.notes)
      .every((note) => !note.harmony),
  ).toBe(true);
  view.unmount();
});

it("remembers the optional common pitch and four-part setting", async () => {
  const view = mount(MusicOptions);
  const initial = {
    commonRecitation: musicPrefs.commonRecitation,
    fourPart: musicPrefs.fourPart,
  };
  try {
    expect(initial.commonRecitation).toBe(false);
    expect(initial.fourPart).toBe(false);
    const toggle = (name) =>
      view
        .findAll("label")
        .find((label) => label.text().includes(name))
        .get("input");
    await toggle("Common reciting note").setValue(true);
    await toggle("Four-part harmony").setValue(true);
    expect(JSON.parse(localStorage.getItem("office-music-v1"))).toMatchObject({
      publishedKeyDefault: true,
      commonRecitation: true,
      fourPart: true,
    });
    expect(musicPrefs.fourPart).toBe(true);
  } finally {
    Object.assign(musicPrefs, initial);
    view.unmount();
  }
});

it("harmonizes the Hopkins suffrages, the 1912 Kyrie and the 1912 dismissal reply", async () => {
  const { hopkinsSuffrages, elhbKyrie, elhbHarmony, harmonyPitch } =
    await import("./printedHarmony");
  const { setting, kyrieNotes } = await import("./responses");
  const below = (soprano, chord) => {
    const [alto, tenor, bass] = chord.split(" ").map(harmonyPitch);
    expect(alto.midi).toBeLessThanOrEqual(soprano);
    expect(tenor.midi).toBeLessThanOrEqual(alto.midi);
    expect(bass.midi).toBeLessThan(tenor.midi);
  };
  const row = (content, line_type = "congregation") => ({
    content,
    line_type,
    score: "merbecke",
  });
  for (const [text, kind] of [
    ["And grant us your salvation.", "answer"],
    ["And bless your inheritance.", "inheritance"],
    ["And take not your Holy Spirit from us.", "spirit"],
    ["For only in you can we live in safety.", "answer"],
    ["Let truth and justice flourish.", "answer"],
  ]) {
    const hop = setting(row(text), { suffrages: "ferial" });
    expect(hop.harmony, text).toHaveLength(hop.notes.length);
    hop.notes.forEach((n, i) => below(Math.abs(n), hopkinsSuffrages[kind][i]));
    // Merbecke's suffrages are printed in unison.
    expect(
      setting(row(text), { suffrages: "office" })?.harmony,
    ).toBeUndefined();
  }
  // The priest's versicles stay single-line.
  expect(
    setting(row("O Lord, save your people.", "leader_dialogue"), {
      suffrages: "ferial",
    }).harmony,
  ).toBeUndefined();
  const kyrie = kyrieNotes("elhb").filter(Boolean);
  elhbKyrie.flat().forEach((chord, i) => below(kyrie[i], chord));
  const thanks = setting(
    { score: "dismiss-book", content: "Thanks be to God." },
    { dismiss: "elhb" },
  );
  expect(thanks.notes).toEqual([67, 64, 62, 60]);
  expect(thanks.harmony).toHaveLength(4);
  elhbHarmony["dismiss-book"].forEach((chord, i) =>
    below(thanks.notes[i], chord),
  );
});

it("sings harmonized suffrages in four-part mode unless another setting is chosen", async () => {
  const { effectiveResponses, setting } = await import("./responses");
  const row = {
    content: "And grant us your salvation.",
    line_type: "congregation",
    score: "merbecke",
  };
  expect(effectiveResponses({}, false)).toEqual({});
  // The default, Barnby's 1938 suffrages, is printed in harmony.
  expect(effectiveResponses({}, true)).toEqual({});
  expect(setting(row, {}).label).toMatch(/Barnby/);
  expect(setting(row, {}).harmony?.length).toBeGreaterThan(0);
  for (const chosen of ["office", "plain", "centred"])
    expect(effectiveResponses({ suffrages: chosen }, true).suffrages).toBe(
      chosen,
    );
  expect(
    setting(row, effectiveResponses({ suffrages: "office" }, true)),
  ).toBeUndefined();
});

it("offers Barnby · Canada 1938 on one reciting G", async () => {
  const { setting, responseGroups } = await import("./responses");
  const { harmonyPitch } = await import("./printedHarmony");
  for (const group of ["preces", "suffrages", "amen", "sal"])
    expect(responseGroups.find(([key]) => key === group)[2].modern, group).toBe(
      "Barnby · Canada 1938",
    );
  const reciting = new Set();
  for (const id of [
    "pre1-leader",
    "pre1-book",
    "pre2-leader",
    "pre2-book",
    "pre3-leader",
    "pre3-book",
    "pre4-leader",
    "pre4-book",
    "amen",
  ]) {
    const group = id === "amen" ? "amen" : "preces";
    const tune = setting({ score: id, content: "" }, { [group]: "modern" });
    expect(tune.label).toBe("Barnby · Canada 1938");
    expect(tune.key).toBe(1);
    // Each exchange opens on its reciting note (pre2's call rises to it).
    const opening = tune.notes.find((n) => n < 0);
    if (opening) reciting.add(-opening);
    if (id.endsWith("leader")) continue;
    const sung = tune.notes.filter(Boolean).map(Math.abs);
    expect(tune.harmony, id).toHaveLength(sung.length);
    tune.harmony.forEach((chord, i) => {
      const [alto, tenor, bass] = chord;
      expect(alto.midi, id).toBeLessThanOrEqual(sung[i]);
      expect(tenor.midi, id).toBeLessThanOrEqual(alto.midi);
      expect(bass.midi, id).toBeLessThanOrEqual(tenor.midi);
    });
  }
  // Every exchange recites on G; the Amen is G G.
  expect([...reciting]).toEqual([67]);
  expect(
    setting({ score: "amen", content: "" }, { amen: "modern" }).notes,
  ).toEqual([67, 67]);
  expect(harmonyPitch("C#4").midi).toBe(61);
});

it("carries Medley's tenor passing C through transposition and playback", async () => {
  const { harmonyPitch } = await import("./printedHarmony");
  expect(harmonyPitch("D4>C4")).toMatchObject({
    midi: 62,
    then: [{ midi: 60 }],
  });
  const tenor = (score) =>
    score.halves.flat().flatMap((g) => g.notes)[8].harmony[1];
  expect(tenor(pattern("bcp83")).then.map((p) => p.midi)).toEqual([60]);
  const moved = pattern("bcp83", { commonRecitation: true });
  const shift = moved.halves[0][0].notes[0].midi - 71;
  expect(tenor(moved).midi).toBe(62 + shift);
  expect(tenor(moved).then.map((p) => p.midi)).toEqual([60 + shift]);
  const wrapper = mount(Formula, {
    props: {
      score: pattern("bcp83"),
      layout: staffLayout(pattern("bcp83")),
      fourPart: true,
    },
  });
  // One small slurred passing note in the lower staff.
  expect(wrapper.findAll("path[fill='none']").length).toBeGreaterThan(0);
  expect(wrapper.html()).toContain("Q");
});

it("draws a ledger line wider than a reciting note on it", () => {
  // Brown 643: the tenor recites on middle C, one ledger line above the
  // bass staff. A ledger no wider than the box would be hidden under it.
  const score = written("brown");
  const view = mount(Formula, {
    props: { score, layout: staffLayout(score), fourPart: true },
  });
  const ledgers = view
    .findAll("path")
    .map((p) => p.attributes("d") || "")
    .filter((d) => /h38$/.test(d));
  expect(ledgers.length).toBeGreaterThan(0);
});

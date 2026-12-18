// @vitest-environment jsdom
import { expect, it, vi } from "vitest";

vi.mock("./localSinger", async (actual) => ({
  ...(await actual()),
  sing: vi.fn(),
}));

it("sings an officiant's line an octave lower on the on-device voice", async () => {
  const { sing } = await import("./localSinger");
  const { preview, changeInstrument, stop } = await import("./player");
  class FakeContext {
    currentTime = 0;
    destination = {};
    resume() {
      return Promise.resolve();
    }
  }
  window.AudioContext = FakeContext;
  window.requestAnimationFrame = () => 0;
  changeInstrument("local");
  const line = { text: "O Lord, open our lips.", notes: [-67] };
  await preview("pre1-leader", Symbol(), undefined, [line]);
  stop();
  await preview("pre1-leader", Symbol(), undefined, [line], { octave: -12 });
  stop();
  expect(sing.mock.calls.map((call) => call[2])).toEqual([0, -12]);
});

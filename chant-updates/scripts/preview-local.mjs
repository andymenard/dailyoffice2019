// node scripts/preview-local.mjs | ffmpeg -f f32le -ar 16000 -i - local-kyrie.mp3
import { phrase, render, sampleRate } from "../src/chant/localSinger.js";
const lord = ["Lord have mercy upon us", [71, 69, 67, 67, 67, 66, 67]];
const christ = ["Christ have mercy upon us", [71, 72, 71, 69, 67, 69, 71]];
for (const [line, notes] of [lord, christ, lord]) {
  process.stdout.write(Buffer.from(render(phrase(line, notes)).buffer));
  process.stdout.write(Buffer.alloc(0.32 * sampleRate * 4));
}

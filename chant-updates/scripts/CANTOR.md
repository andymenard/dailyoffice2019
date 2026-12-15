# Cantor practice recordings

These are synthetic rehearsal aids. Joe (US English, medium) supplies speech and phoneme lengths. WORLD resynthesizes the vowels at chant pitch an octave below the piano. No model, voice API or API key is needed by the website. The pitch selector changes vocal playback speed as well as pitch. The keyboard follows the vowel onsets.

The player accepts the three petitions of the Kyrie and matching 7- or 11-verse Goodson Venite texts. Sing antiphons separately. All unmatched texts and melodies retain the keyboard. The separate MP3 examples contain the Kyrie and the first seven verses of the contemporary Venite.

## Regeneration

Use Python 3.12 with piper-tts 1.9.1, onnx 1.23.2, onnxruntime 1.32.0, pyworld 0.3.5, setuptools below 81, NumPy, SciPy and FFmpeg. The alignment node is specific to this model. Download en_US-joe-medium.onnx and the companion .onnx.json from [Piper Joe](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium) and save https://api.dailyoffice2019.com/api/v1/canticles to canticles.json.

    python scripts/render-cantor.py en_US-joe-medium.onnx canticles.json
    CANTICLE_FIXTURE=canticles.json node_modules/.bin/vitest run src/chant/

Commit public/cantor and src/chant/cantor.json together. VITS can vary duration between runs. Check pronunciation by ear after rerendering. The practice recording contains separated phrases indexed by start time and duration in seconds. Each event is a relative onset and MIDI pitch.

[Joe model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/joe/medium/MODEL_CARD) · [WORLD](https://github.com/mmorise/World) · [Piper](https://github.com/OHF-Voice/piper1-gpl)

## On-device voice

The optional local voice is a JavaScript source-filter synthesizer. It uses a small English pronunciation table generated offline with Piper's eSpeak phonemizer. No neural weights or recorded tracks are used at runtime. Use the same Joe configuration as above to rebuild the table.

    python scripts/local-lexicon.py psalms.json canticles.json en_US-joe-medium.onnx
    PSALMS=psalms.json CANTICLE_FIXTURE=canticles.json node_modules/.bin/vitest run src/chant/
    node scripts/preview-local.mjs | ffmpeg -f f32le -ar 16000 -i - -b:a 64k public/cantor/local-kyrie.mp3

Get psalms.json from https://api.dailyoffice2019.com/api/v1/psalms. The table covers both Psalter translations. The voice uses isolated word pronunciations, so stress, homographs, biblical names and vowel reductions can be imperfect. Simple-tone psalms start at each psalm staff and omit the following Gloria. For other tones and texts without a local setting the button gives a piano preview. The voice queues two half-verses and transposes the pitch source without speeding up speech.

## Sampled voice for all staves

This supersedes the earlier limits. Sampled voice uses local pitch-synchronous overlap-add on 147 Hz speech units. The Kyrie has two phrase samples. Other scores use individually indexed words and bring in the required MP3 banks from this site. Each compressed bank is cached when Cache Storage is available. Only four decoded banks are retained between requests. If a word or bank is missing, the phrase uses the lighter on-device synthesizer, with approximate letter sounds for new names. On-device voice can also be selected directly for all staves. Cantor modes retain existing recordings when available, with sampled playback elsewhere.

Rebuild in the client source tree with the dependencies above. Save the four JSON responses from /api/v1/office/{office}/{date} as files named morning_prayer, evening_prayer, midday_prayer and compline in fixtures. The lexicon and word ordering depend on the inputs.

    python scripts/local-lexicon.py psalms.json canticles.json en_US-joe-medium.onnx fixtures/{morning_prayer,evening_prayer,midday_prayer,compline}
    python scripts/bank.py en_US-joe-medium.onnx
    python scripts/kyrie-bank.py en_US-joe-medium.onnx
    OFFICE_DIR=fixtures PSALMS=psalms.json CANTICLE_FIXTURE=canticles.json node_modules/.bin/vitest run src/chant/

Always deploy public/voice and voiceIndex.json together. Bump the sample cache version in sampled.js when changing the bank. The pitch control changes frequency independently of duration. Syllable allocation uses the chant groups and right-aligns cadences. Unusual stress, words with several pronunciations, and short verses need listening review.

## Current playback

The live selector now offers On-device voice and Piano. New sessions and saved voice choices use the on-device synthesizer, and an explicit piano choice persists. The recordings above remain archival examples. The player no longer loads word samples.

The printed text positions are carried by localLines. For canticles, anchors link character offsets to a group of pitches. The response pins use the same staff cue indices and text marks as the page. In the local synthesizer, underlay resolves these positions within words before rendering. A bold cue receives extra time, a slur keeps the vowel connected and a shared pitch is carried through the indicated text. Test the actual vocal output with the coverage and pointing suites as well as listening by ear.

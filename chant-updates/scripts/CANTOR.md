# Cantor practice recordings

These are synthetic rehearsal aids. Joe (US English, medium) supplies speech and phoneme lengths. WORLD resynthesizes the vowels at chant pitch an octave below the piano. No model, voice API or API key is needed by the website. The pitch selector changes vocal playback speed as well as pitch. The keyboard follows the vowel onsets.

The player accepts the three petitions of the Kyrie and matching 7- or 11-verse Goodson Venite texts. Sing antiphons separately. All unmatched texts and melodies retain the keyboard. The separate MP3 examples contain the Kyrie and the first seven verses of the contemporary Venite.

## Regeneration

Use Python 3.12 with piper-tts 1.9.1, onnx 1.23.2, onnxruntime 1.32.0, pyworld 0.3.5, setuptools below 81, NumPy, SciPy and FFmpeg. The alignment node is specific to this model. Download en_US-joe-medium.onnx and the companion .onnx.json from [Piper Joe](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium) and save https://api.dailyoffice2019.com/api/v1/canticles to canticles.json.

    python scripts/render-cantor.py en_US-joe-medium.onnx canticles.json
    CANTICLE_FIXTURE=canticles.json node_modules/.bin/vitest run src/chant/

Commit public/cantor and src/chant/cantor.json together. VITS can vary duration between runs. Check pronunciation by ear after rerendering. The practice recording contains separated phrases indexed by start time and duration in seconds. Each event is a relative onset and MIDI pitch.

[Joe model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/joe/medium/MODEL_CARD) · [WORLD](https://github.com/mmorise/World) · [Piper](https://github.com/OHF-Voice/piper1-gpl)

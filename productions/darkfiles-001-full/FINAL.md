# DARK FILES 001 - The Unabomber (full episode)

Approved by the director: preview v2 (540p), 2026-12-03.

- Narration: one free-tier Gemini TTS request (voice Charon), cut into 56 lines with Whisper
  (`.github/workflows/darkfiles-full-narration.yml`, `tools/one_take_full.py`), delivered encrypted.
- Picture: four NFP chapters sharing `shots.js` (`tools/build_full.sh` with `NARRATION=<lines dir>`),
  captured frame by frame (`tools/capture.cjs`), joined and the brand cards laid over (`tools/render_full.py`).
- Sound: `tools/sound_full.py` (synthesised score calm / tension / climax, effects, beds, voice ducking, -16 LUFS).
- Final 1080p: the same pages at full resolution (`DF_SCALE=1`), with the approved v2 sound track unchanged.
- No video or audio file is stored in the repository.

#!/bin/bash
# DARK FILES - build after the timing (silent mode: estimated timing; VOICED=1: the real narration timing).
# Silent mode (no TTS, no music, no sound effects): NFP's synth_timing + silent_wav, Timeline resolve,
# Map Motion bundle, shots, subtitles and composition with the unchanged NFP engines. Rendering is done by the caller.
# Usage (from the repository root): silent_build.sh <build dir> <local gsap.min.js>
set -euo pipefail
P=productions/darkfiles-001; B="$1"; GSAP="$2"
if [ "${VOICED:-0}" = "1" ]; then
  # narrated: timing.json and narration.wav come from NFP's own prepare / Whisper / align (real word times)
  test -f "$B/timing.json" && test -f "$B/narration.wav"
else
  python3 -B $P/tools/silent_timing.py $P "$B"
fi
python3 - "$B" <<'PY'
import json, sys
sys.path[:0] = ["nfp/film/engine", "scripts"]
import compose
P, B = "productions/darkfiles-001", sys.argv[1]
proj = json.load(open(f"{P}/project.json", encoding="utf-8")); timing = compose.estimate_untimed(json.load(open(f"{B}/timing.json", encoding="utf-8")))  # same word times as compose
json.dump(compose.words_data(proj, timing, float(proj["meta"]["target_duration"])), open(f"{B}/words.pre.json", "w"), indent=1)
PY
python3 -B nfp/timeline/cli.py resolve $P/timeline.json --words "$B/words.pre.json" --out "$B/timeline.resolved.json"
cp "$B/timeline.resolved.json" $P/timeline.json
python3 -B $P/tools/place_map.py $P "$B/words.pre.json"
python3 -B $P/tools/build_shots.py $P
python3 -B nfp/timeline/cli.py check $P/timeline.json --assets $P/assets.json --words "$B/words.pre.json"
python3 -B nfp/film/engine/run.py subs --project $P --build "$B"
python3 -B nfp/film/engine/run.py compose --project $P --build "$B"
# render offline: the page loads GSAP from the local copy instead of the CDN
cp "$GSAP" "$B/story/gsap.min.js"
sed -i 's#<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"#<script src="gsap.min.js"#' "$B/story/index.html"
grep -q 'src="gsap.min.js"' "$B/story/index.html"
echo "silent build ready: $B/story"

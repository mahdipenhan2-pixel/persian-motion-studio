#!/bin/bash
# DARK FILES 001 (full episode) - silent build in NFP chapters with the unchanged NFP engines:
# estimated timing (no TTS) -> split into chapters -> per chapter: Timeline resolve, Map Motion bundles, subtitles,
# composition (one page per chapter, shared shots.js). Rendering, chapter joining and the brand-card overlay: render_full.sh
# Usage (from the repository root): build_full.sh <build dir> <local gsap.min.js>
set -euo pipefail
P=productions/darkfiles-001-full; B="$1"; GSAP="$2"
if [ -n "${NARRATION:-}" ]; then   # voiced: the approved narration (one_take_full.py split delivery)
  python3 -B $P/tools/voiced_timing_full.py $P "$B" "$NARRATION"
else
  python3 -B $P/tools/silent_timing_full.py $P "$B"
fi
python3 -B $P/tools/split_chapters.py $P "$B"
python3 -B $P/tools/assemble_src.py $P
python3 -B $P/tools/build_shots.py $P
for C in c1 c2 c3 c4; do
  python3 - "$B/$C" "$P/project_$C.json" <<'PY'
import json, sys
sys.path[:0] = ["nfp/film/engine", "scripts"]
import compose, project as PJ
B, pj = sys.argv[1], sys.argv[2]
proj = PJ.load(pj); timing = compose.estimate_untimed(json.load(open(f"{B}/timing.json", encoding="utf-8")))
json.dump(compose.words_data(proj, timing, float(proj["meta"]["target_duration"])), open(f"{B}/words.pre.json", "w"), indent=1)
PY
  if [ -f "$P/timeline_$C.json" ]; then
    python3 -B nfp/timeline/cli.py resolve $P/timeline_$C.json --words "$B/$C/words.pre.json" --out "$B/$C/timeline.resolved.json" >/dev/null
    cp "$B/$C/timeline.resolved.json" $P/timeline_$C.json
    if [ "$C" = "c2" ]; then python3 -B $P/tools/place_map_full.py $P $P/timeline_c2.json "$B/c2/words.pre.json"; fi
    python3 -B nfp/timeline/cli.py check $P/timeline_$C.json --assets $P/assets.json --words "$B/$C/words.pre.json" | tail -1
  fi
  python3 -B nfp/film/engine/run.py subs --project $P/project_$C.json --chapter $C --build "$B/$C" > "$B/$C/subs.log"; head -1 "$B/$C/subs.log"
  python3 -B nfp/film/engine/run.py compose --project $P/project_$C.json --chapter $C --build "$B/$C" | tail -2
  cp "$GSAP" "$B/$C/story/gsap.min.js"
  sed -i 's#<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"#<script src="gsap.min.js"#' "$B/$C/story/index.html"
  grep -q 'src="gsap.min.js"' "$B/$C/story/index.html"
done
echo "silent build ready: $B/c1..c4/story"

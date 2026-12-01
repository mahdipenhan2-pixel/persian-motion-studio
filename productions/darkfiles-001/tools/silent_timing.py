"""DARK FILES - silent mode (no TTS request): estimated word timing + a silent narration track, made with NFP's own
synth_timing and silent_wav (nfp/film/tests/film_equivalence_check.py, imported unchanged) at a slow narrator's pace with
the project's lead-in / gap / tail.   Usage: silent_timing.py <project folder> <build dir>"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path[:0] = [str(ROOT / "nfp" / "film" / "tests"), str(ROOT / "nfp" / "film" / "engine"), str(ROOT / "nfp")]
from film_equivalence_check import silent_wav, synth_timing  # noqa: E402

CPS = 12.5   # characters per second of a slow, dark narration

def main(project, build):
    proj = json.loads((Path(project) / "project.json").read_text(encoding="utf-8"))
    a = proj["audio"]
    t = synth_timing(proj["chapters"][0], cps=CPS, lead=a["lead_in_ms"] / 1000, gap=a["gap_ms"] / 1000, tail=a["tail_ms"] / 1000)
    b = Path(build); b.mkdir(parents=True, exist_ok=True)
    (b / "timing.json").write_text(json.dumps(t, indent=1), encoding="utf-8")
    silent_wav(b / "narration.wav", t["audio"]["total"])
    print(f"silent timing: {len(t['sentences'])} sentences, {t['audio']['total']:.1f} s (estimated, no TTS)")

if __name__ == "__main__":
    main(*sys.argv[1:3])

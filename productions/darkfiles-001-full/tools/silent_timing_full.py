"""DARK FILES 001 (full episode) - silent mode: estimated word timing in NFP's core timing.json shape, the same per-word
formula as NFP's synth_timing (nfp/film/tests/film_equivalence_check.py), plus the episode's own pauses: the brand-kit
slots (opening logo, five chapter interludes, the mid-roll card, the closing logo and the end card) are pauses in the
narration, and the two narrated brand lines (29a mid-roll, 49 end card) sit where the brand clips expect them.
Writes <build>/timing.json, <build>/narration.wav (silence) and <build>/brand_plan.json (which brand clip goes where).
Usage: silent_timing_full.py <project folder> <build dir>"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path[:0] = [str(ROOT / "nfp" / "film" / "tests")]
from film_equivalence_check import silent_wav  # noqa: E402

CPS = 13.5          # the Achird take of the test episode: 1474 characters in 133 s (lead, tail and gaps removed)
GAP = 0.9
INTERLUDE = 4.5     # brand kit i2 card
CHAPTERS = {"s3": ("CHAPTER 01", "THE PACKAGES"), "s11": ("CHAPTER 02", "THE MAN IN THE WOODS"),
            "s18a": ("CHAPTER 03", "THE HUNT"), "s29a": ("CHAPTER 04", "THE MANIFESTO"), "s34": ("CHAPTER 05", "THE BROTHER")}
# mid-roll card (brand kit "mid", 8 s): its own word times, relative to the card start
MID = [0.45, 0.85, 1.45, 1.8, 2.45, 2.65, 2.85, 3.15, 3.35, 3.55, 3.9, 4.5, 5.1, 5.3, 5.55, 5.7, 5.85, 6.15]
MID_END, MID_DUR = 6.6, 8.0
ENDING_IN, ENDING_TURN, ENDING_TAIL = 1.8, 2.4, 7.5   # one ending: logo in, turn to the question, room for the end screen
LEAD = 5.0                   # the typed cold-open title


def words_at(text, start, dur):
    words = text.split(); tot = sum(len(w) for w in words); acc, rows = 0, []
    for i, w in enumerate(words):
        a = start + dur * acc / tot; acc += len(w); b = start + dur * acc / tot
        rows.append({"i": i, "text": w, "abs_start": round(a, 3), "abs_end": round(b, 3), "status": "exact"})
    return rows


def main(project, build):
    proj = json.loads((Path(project) / "episode.json").read_text(encoding="utf-8"))
    sents_in = proj["chapters"][0]["sentences"]
    cur, out, plan = LEAD, [], []
    for s in sents_in:
        sid, text = s["id"], s["text"]
        if sid == "s29a":                               # the mid-roll card carries this line
            card = cur - GAP + 0.9; start = card + MID[0]
            ws = text.split(); rows = []
            for i, w in enumerate(ws):
                a = card + MID[i]; b = card + (MID[i + 1] if i + 1 < len(ws) else MID_END)
                rows.append({"i": i, "text": w, "abs_start": round(a, 3), "abs_end": round(b - 0.04, 3), "status": "exact"})
            dur = round(card + MID_END - start, 3)
            plan.append({"kind": "mid", "start": round(card, 3), "dur": MID_DUR})
            out.append({"id": sid, "text": text, "offset": round(start, 3), "duration": dur, "words": rows})
            ch, title = CHAPTERS[sid]
            i2 = card + MID_DUR + 0.25
            plan.append({"kind": "i2", "start": round(i2, 3), "dur": INTERLUDE, "info": {"file": "CASE FILE 001", "ch": ch, "title": title}})
            cur = i2 + INTERLUDE + 0.6
            continue
        if sid == "s48":                                # the ending: the logo comes up in the pause before this line
            cur += ENDING_IN - GAP
        if sid == "s49":                                # the same picture shrinks, then the question
            cur += ENDING_TURN - GAP
        dur = round(len(text) / CPS, 3)
        out.append({"id": sid, "text": text, "offset": round(cur, 3), "duration": dur, "words": words_at(text, cur, dur)})
        cur += dur
        if sid in CHAPTERS:                             # a chapter interlude: pause, card, pause
            ch, title = CHAPTERS[sid]
            plan.append({"kind": "i2", "start": round(cur + 0.45, 3), "dur": INTERLUDE, "info": {"file": "CASE FILE 001", "ch": ch, "title": title}})
            cur += 0.45 + INTERLUDE + 0.6
        else:
            cur += GAP
    total = round(cur - GAP + ENDING_TAIL, 3)          # end screen time after the last line
    t = {"summary": {"status": "OK"}, "audio": {"total": total, "gap": GAP}, "sentences": out}
    b = Path(build); b.mkdir(parents=True, exist_ok=True)
    (b / "timing.json").write_text(json.dumps(t, indent=1), encoding="utf-8")
    (b / "brand_plan.json").write_text(json.dumps(plan, indent=1), encoding="utf-8")
    silent_wav(b / "narration.wav", total)
    print(f"silent timing: {len(out)} sentences, {total:.1f} s ({int(total // 60)}:{total % 60:04.1f}), {len(plan)} brand cards (estimated, no TTS)")


if __name__ == "__main__":
    main(*sys.argv[1:3])

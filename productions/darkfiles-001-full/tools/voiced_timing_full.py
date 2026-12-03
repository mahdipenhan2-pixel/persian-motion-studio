"""DARK FILES 001 (full episode) - the REAL narration on the episode timeline: the approved Charon take, cut into its 56
lines by Whisper (one_take_full.py split, delivered encrypted), laid out with the same pauses as the silent plan
(silent_timing_full.py): 5 s typed cold open, a pause between lines, the five chapter interludes, the mid-roll card (it
carries line 29a: the card gets the line's real word times), the one ending (logo in, turn, end-screen room).
Writes <build>/timing.json (NFP core shape: word abs times from Whisper; a word Whisper did not time stays null and is
estimated by NFP's estimate_untimed, as in compose), <build>/narration.wav (the lines placed on the timeline, 24 kHz)
and <build>/brand_plan.json.   Usage: voiced_timing_full.py <project folder> <build dir> <narration dir>"""
import json, sys, wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from silent_timing_full import CHAPTERS, INTERLUDE, LEAD, ENDING_IN, ENDING_TURN, ENDING_TAIL  # noqa: E402

GAP = 0.9               # between two lines (the take's own breaths are trimmed off each line)
MID_LEAD, MID_MIN, MID_TAIL = 0.45, 8.0, 0.9   # mid card: the line starts 0.45 s in; the card lasts at least 8 s


def main(project, build, narr):
    N = Path(narr); L = json.loads((N / "lines.json").read_text(encoding="utf-8"))
    ep = json.loads((Path(project) / "episode.json").read_text(encoding="utf-8"))
    lines = {l["id"]: l for l in L["lines"]}; rate = L["rate"]
    order = [s["id"] for s in ep["chapters"][0]["sentences"]]
    assert set(order) == set(lines), "the delivered lines are not the episode's lines"
    cur, out, plan, place = LEAD, [], [], []

    def lay(sid, start):
        l = lines[sid]
        cl = lambda v: min(max(v, 0.0), l["duration"])     # a word time Whisper put just past the cut stays inside its line
        words = [{"i": w["i"], "text": w["text"], "abs_start": None if w["start"] is None else round(start + cl(w["start"]), 3),
                  "abs_end": None if w["end"] is None else round(start + cl(w["end"]), 3), "status": "exact" if w["start"] is not None else "untimed"}
                 for w in l["words"]]
        out.append({"id": sid, "text": l["text"], "offset": round(start, 3), "duration": l["duration"], "words": words})
        place.append((sid, start))
        return start + l["duration"]

    for sid in order:
        if sid == "s29a":                                   # the mid card carries this line
            card = cur; end = lay(sid, card + MID_LEAD)
            ws = [[w["text"], round(MID_LEAD + (w["start"] if w["start"] is not None else 0), 3)] for w in lines[sid]["words"]]
            for k in range(1, len(ws)):                    # an untimed word gets its neighbour's time
                if lines[sid]["words"][k]["start"] is None: ws[k][1] = ws[k - 1][1] + 0.25
            dur = round(max(MID_MIN, end - card + MID_TAIL), 3)
            plan.append({"kind": "mid", "start": round(card, 3), "dur": dur, "info": {"words": ws}})
            ch, title = CHAPTERS[sid]; i2 = card + dur + 0.25
            plan.append({"kind": "i2", "start": round(i2, 3), "dur": INTERLUDE, "info": {"file": "CASE FILE 001", "ch": ch, "title": title}})
            cur = i2 + INTERLUDE + 0.6
            continue
        if sid == "s48":
            cur += ENDING_IN - GAP
        if sid == "s49":
            cur += ENDING_TURN - GAP
        cur = lay(sid, cur)
        if sid in CHAPTERS:
            ch, title = CHAPTERS[sid]
            plan.append({"kind": "i2", "start": round(cur + 0.45, 3), "dur": INTERLUDE, "info": {"file": "CASE FILE 001", "ch": ch, "title": title}})
            cur += 0.45 + INTERLUDE + 0.6
        else:
            cur += GAP
    total = round(cur - GAP + ENDING_TAIL, 3)
    B = Path(build); B.mkdir(parents=True, exist_ok=True)
    (B / "timing.json").write_text(json.dumps({"summary": {"status": "OK"}, "audio": {"total": total, "gap": GAP}, "sentences": out}, indent=1), encoding="utf-8")
    (B / "brand_plan.json").write_text(json.dumps(plan, indent=1), encoding="utf-8")
    track = np.zeros(int(round(total * rate)) + rate, dtype=np.int16)
    for sid, start in place:
        with wave.open(str(N / "lines" / f"{sid}.wav"), "rb") as w:
            assert w.getframerate() == rate
            x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")
        i = int(round(start * rate)); track[i:i + len(x)] = x[: len(track) - i]
    with wave.open(str(B / "narration.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(track[: int(round(total * rate))].tobytes())
    print(f"voiced timing: {len(out)} lines, {total:.1f} s ({int(total // 60)}:{total % 60:04.1f}), {len(plan)} brand cards, "
          f"{sum(w['abs_start'] is None for s in out for w in s['words'])} untimed words (NFP estimates them)")


if __name__ == "__main__":
    main(*sys.argv[1:4])

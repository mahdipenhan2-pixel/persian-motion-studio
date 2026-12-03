"""DARK FILES 001 (full episode) - NFP builds long films in chapters (core limit: 40 sentences / 180 s per run;
nfp/film/engine/assemble.py joins them). This splits the episode (episode.json + the episode-wide estimated timing)
into four NFP chapter projects that share shots.js, at frame-exact boundaries inside the brand-card pauses:
  c1  cold open + chapter 1 (s1-s11)      opening logo card .. the chapter 2 interlude
  c2  chapters 2-3 (s12-s29)               maps m21 / m26 / m29 live here
  c3  mid-roll + chapter 4 (s29a-s34)      mid card, chapter 4 interlude .. chapter 5 interlude
  c4  chapter 5 + ending (s35-s49)         closing logo card, end card
Writes project_cN.json (+ timeline_cN.json when the chapter has Timeline clips) in the project folder and
<build>/cN/{timing.json, narration.wav} (chapter-local times), <build>/chapters.json (global offsets).
Usage: split_chapters.py <project folder> <build dir>"""
import json, math, sys, wave
from pathlib import Path

FPS = 30
PARTS = [("c1", "s1", "s11"), ("c2", "s12", "s29"), ("c3", "s29a", "s34"), ("c4", "s35", "s49")]
# where each chapter (after the first) starts: in the pause before its first line (frame-snapped)
LEAD = {"c2": 1.0, "c4": 1.2}


def main(project, build):
    P, B = Path(project), Path(build)
    ep = json.loads((P / "episode.json").read_text(encoding="utf-8"))
    T = json.loads((B / "timing.json").read_text(encoding="utf-8")); plan = json.loads((B / "brand_plan.json").read_text(encoding="utf-8"))
    total = T["audio"]["total"]; byid = {s["id"]: s for s in T["sentences"]}; order = [s["id"] for s in ep["chapters"][0]["sentences"]]
    starts = []
    for cid, a, _ in PARTS:
        if cid == "c1": t = 0.0
        elif cid == "c3": t = next(p["start"] for p in plan if p["kind"] == "mid")
        else: t = byid[a]["offset"] - LEAD[cid]
        starts.append(math.floor(t * FPS) / FPS)
    ends = starts[1:] + [math.ceil(total * FPS) / FPS]
    tl = json.loads((P / "timeline.json").read_text(encoding="utf-8"))
    rows = []
    for (cid, a, b), t0, t1 in zip(PARTS, starts, ends):
        ids = order[order.index(a):order.index(b) + 1]
        sents = []
        for sid in ids:
            s = json.loads(json.dumps(byid[sid])); s["offset"] = round(s["offset"] - t0, 3)
            for w in s["words"]:
                w["abs_start"] = None if w["abs_start"] is None else round(w["abs_start"] - t0, 3); w["abs_end"] = None if w["abs_end"] is None else round(w["abs_end"] - t0, 3)
            sents.append(s)
        frames = int(round((t1 - t0) * FPS)); dur = frames / FPS
        d = B / cid; d.mkdir(parents=True, exist_ok=True)
        (d / "timing.json").write_text(json.dumps({"summary": {"status": "OK"}, "audio": {"total": dur, "gap": T["audio"]["gap"]}, "sentences": sents}, indent=1), encoding="utf-8")
        pcm = b"\0\0" * (frames * 800)                       # silent mode: silence
        if (B / "narration.wav").exists():                    # voiced: this chapter's slice of the episode narration
            with wave.open(str(B / "narration.wav"), "rb") as g:
                assert g.getframerate() == 24000 and g.getnchannels() == 1
                g.setpos(min(g.getnframes(), int(round(t0 * FPS)) * 800)); got = g.readframes(frames * 800)
            pcm = got + b"\0\0" * (frames * 800 - len(got) // 2)
        with wave.open(str(d / "narration.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        proj = {k: v for k, v in ep.items() if k not in ("chapters", "timeline")}
        proj["meta"] = dict(ep["meta"], target_duration=dur)
        proj["chapters"] = [{"id": cid, "target_duration": dur, "sentences": [x for x in ep["chapters"][0]["sentences"] if x["id"] in ids]}]
        clips = [c for c in tl["clips"] if c["anchors"]["start"][0] in ids and c["anchors"]["end"][0] in ids]
        if clips:
            (P / f"timeline_{cid}.json").write_text(json.dumps(dict(tl, duration=int(round(dur * FPS)), clips=clips), indent=1), encoding="utf-8")
            proj["timeline"] = {"file": f"timeline_{cid}.json", "assets": "assets.json"}
        (P / f"project_{cid}.json").write_text(json.dumps(proj, indent=1, ensure_ascii=False), encoding="utf-8")
        rows.append({"id": cid, "first": a, "last": b, "start": t0, "end": t1, "dur": dur, "frames": frames, "clips": [c["id"] for c in clips]})
        print(f"{cid}: {a}..{b}  {len(ids)} sentences  {t0:7.2f} .. {t1:7.2f}  ({dur:.1f} s)  timeline: {[c['id'] for c in clips]}")
    (B / "chapters.json").write_text(json.dumps(rows, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:3])

"""DARK FILES 001 (full episode) - local 540p silent preview: captures every frame of the four NFP chapter pages
(tools/capture.cjs, 30 fps), renders the approved brand-kit cards (brand/brand.html, brand/cap2.cjs), joins the chapters
frame-exactly (as nfp/film/engine/assemble.py plans them: whole frames per chapter) and lays the brand cards over
their pauses (brand_plan.json). No audio, no TTS, no network.
Usage: render_full.py <project folder> <build dir> <out.mp4>
Final 1080p: DF_SCALE=1 DF_JPEG=95 DF_CRF=17 (same pages, same frames, full resolution)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

FPS = 30


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        raise SystemExit(f"FAILED: {' '.join(map(str, cmd))[:300]}\n{r.stdout[-800:]}\n{r.stderr[-800:]}")
    return r.stdout


def encode(frames_dir, out, n_expected):
    n = len(list(Path(frames_dir).glob("*.jpg")))
    if n != n_expected:
        raise SystemExit(f"{frames_dir}: {n} frames, expected {n_expected}")
    run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{frames_dir}/%05d.jpg", "-c:v", "libx264", "-preset", "veryfast",
         "-crf", os.environ.get("DF_CRF", "19"), "-pix_fmt", "yuv420p", "-r", str(FPS), str(out)])


def main(project, build, out):
    P, B = Path(project).resolve(), Path(build)
    node_env = dict(os.environ, NODE_PATH=run(["npm", "root", "-g"]).strip())
    chapters = json.loads((B / "chapters.json").read_text())
    plan = json.loads((B / "brand_plan.json").read_text())

    def chapter(c):
        if (B / f"{c['id']}.mp4").exists() and os.environ.get("REUSE"):      # resume: chapter video already made
            return c["id"]
        fd = B / "frames" / c["id"]; fd.mkdir(parents=True, exist_ok=True)
        for f in fd.glob("*.jpg"): f.unlink()
        log = run(["node", str(P / "tools" / "capture.cjs"), str(B / c["id"] / "story" / "index.html"), str(fd), str(FPS), "0", f"{c['frames'] / FPS:.6f}"], env=node_env)
        print(c["id"], log.strip()[:200], flush=True)
        encode(fd, B / f"{c['id']}.mp4", c["frames"])
        return c["id"]

    def card(i, p):
        fd = B / "frames" / f"brand{i}"; fd.mkdir(parents=True, exist_ok=True)
        for f in fd.glob("*.jpg"): f.unlink()
        log = run(["node", str(P / "brand" / "cap2.cjs"), p["kind"], f"{p['dur']:.4f}", str(FPS), str(fd), json.dumps(p.get("info") or "")], env=node_env)
        n = len(list(fd.glob("*.jpg"))); encode(fd, B / f"brand{i}.mp4", n)
        return i, n

    with ThreadPoolExecutor(2) as ex:
        for r in ex.map(chapter, chapters): print("chapter done", r, flush=True)
        cards = list(ex.map(lambda a: card(*a), enumerate(plan)))
    print("brand cards", cards, flush=True)
    lst = B / "concat.txt"; lst.write_text("".join(f"file '{(B / (c['id'] + '.mp4')).resolve()}'\n" for c in chapters))
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(B / "story.mp4")])
    # brand cards over their pauses
    inputs, flt, last = ["-i", str(B / "story.mp4")], [], "0:v"
    for i, p in enumerate(plan):
        inputs += ["-i", str(B / f"brand{i}.mp4")]
        flt.append(f"[{i + 1}:v]setpts=PTS-STARTPTS+{p['start']:.4f}/TB[b{i}]")
        flt.append(f"[{last}][b{i}]overlay=eof_action=pass:enable='between(t,{p['start']:.4f},{p['start'] + p['dur'] - 0.001:.4f})'[v{i}]")
        last = f"v{i}"
    run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(flt), "-map", f"[{last}]", "-c:v", "libx264", "-preset", os.environ.get("DF_PRESET", "veryfast"),
         "-crf", os.environ.get("DF_CRF", "20"), "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", str(out)])
    print("done", out, run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height,nb_frames", "-of", "csv=p=0", str(out)]).strip(), flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:4])

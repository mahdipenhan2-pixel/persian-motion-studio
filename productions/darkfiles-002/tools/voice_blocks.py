"""DARK FILES 002 - narration in emotional PERFORMANCE BLOCKS: one free-tier Gemini TTS request per block (each block has
its own acting direction = Gemini 'style'), then each block is cut into its lines with Whisper.
Same method and safety as productions/darkfiles-001-full/tools/one_take_full.py (its helpers are imported unchanged; nothing in
nfp/ or scripts/ is changed):
  - NFP's Gemini provider only (free-model allow-list, GEMINI_FREE_TIER_CONFIRMED gate, key only from the environment,
    never printed; HTTP 429 stops the run)
  - one request per block, never a retry; every block is cached under its own digest, so a later run only asks for
    blocks that are still missing (a stopped run never repeats a paid-for or quota-used request)
  - hard cap: at most len(blocks) requests per run

  voice_blocks.py digest            print one digest per block (model + voice + style + spoken lines) and the overall digest
  voice_blocks.py plan              how many requests are still needed (0 when every block is cached); sends nothing
  voice_blocks.py tts               the missing blocks only, spaced, in order; stops at the first error
  voice_blocks.py split <out dir>   voice treatment + Whisper word times per block; one WAV per line + lines.json
Run from the repository root."""
import hashlib, json, sys
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PROJ = ROOT / "productions" / "darkfiles-002"
TAKES = ROOT / ".cache" / "story" / "darkfiles002_blocks"
sys.path[:0] = [str(ROOT / "productions" / "darkfiles-001" / "tools"), str(ROOT / "productions" / "darkfiles-001-full" / "tools"),
                str(ROOT / "nfp"), str(ROOT / "nfp" / "film" / "engine"), str(ROOT / "scripts")]
import one_take as OT          # noqa: E402  (number spelling, quiet cuts, PCM helpers) - unchanged
import one_take_full as OTF    # noqa: E402  (MODEL, RATE, VOICE_FX, trim_at) - unchanged

MODEL, RATE, VOICE_FX = OTF.MODEL, OTF.RATE, OTF.VOICE_FX
SPACING_S = 30          # between two requests (free-tier per-minute limit)


def load():
    return json.loads((PROJ / "narration.json").read_text(encoding="utf-8"))


def block_digest(nar, b):
    blob = {"v": 1, "model": MODEL, "voice": nar["voice"], "style": b["style"], "lines": [[l["id"], l["text"]] for l in b["lines"]]}
    return hashlib.sha256(json.dumps(blob, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:20]


def all_digest(nar):
    return hashlib.sha256("|".join(block_digest(nar, b) for b in nar["blocks"]).encode()).hexdigest()[:20]


def missing(nar):
    return [b for b in nar["blocks"] if not (TAKES / f"{block_digest(nar, b)}.wav").exists()]


def cmd_tts(nar):
    todo = missing(nar)
    if not todo:
        print("every block is cached - no request"); return
    from voice.providers.gemini import GeminiProvider
    prov = GeminiProvider({"model": MODEL, "max_requests": len(nar["blocks"]), "spacing_s": SPACING_S, "timeout_s": 600})
    TAKES.mkdir(parents=True, exist_ok=True)
    print(f"{len(todo)} Gemini request(s) planned: {[b['id'] for b in todo]} (model {MODEL}, voice {nar['voice']})")
    for b in todo:
        d = block_digest(nar, b); out = TAKES / f"{d}.wav"; tmp = out.with_suffix(".tmp.wav")
        text = "\n\n".join(l["text"] for l in b["lines"])
        row = {"voice": "gemini:" + nar["voice"], "text": text, "style": b["style"]}
        print(f"  {b['id']} ({b['name']}): {len(text)} characters, {len(b['lines'])} lines")
        try:
            info = prov.produce(row, tmp, RATE)
        except Exception as e:
            sys.exit(f"block {b['id']} FAILED - the run stops here, nothing is retried; cached blocks stay: {e}")
        tmp.replace(out)
        (TAKES / f"{d}.json").write_text(json.dumps({"block": b["id"], "digest": d, "requests_used": prov.used, **info}, indent=1))
        print(f"  {b['id']} saved: {info['duration']:.1f} s (requests used this run: {prov.used})")


def split_block(nar, b, x, rate, model, out):
    import numpy as np  # noqa: F401
    segs, _ = model.transcribe(str(out / f"_{b['id']}_fx.wav"), language="en", word_timestamps=True, beam_size=5)
    heard = []
    for sg in segs:
        for w in sg.words or []:
            toks = OT.norm_tokens(w.word)
            for k, tk in enumerate(toks):
                heard.append((tk, w.start + (w.end - w.start) * k / len(toks), w.start + (w.end - w.start) * (k + 1) / len(toks)))
    ss = b["lines"]
    script, owner, wordof = [], [], []
    for si, s in enumerate(ss):
        for wi, word in enumerate(s["text"].split()):
            for tk in OT.norm_tokens(word):
                script.append(tk); owner.append(si); wordof.append(wi)
    sm = SequenceMatcher(None, script, [h[0] for h in heard], autojunk=False)
    match = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            match[blk.a + k] = blk.b + k
    ratio = len(match) / max(1, len(script))
    per = [[i for i in range(len(script)) if owner[i] == si and i in match] for si in range(len(ss))]
    bad = [ss[si]["id"] for si in range(len(ss)) if len(per[si]) < max(1, 0.5 * sum(o == si for o in owner))]
    print(f"  {b['id']}: {len(match)}/{len(script)} script words heard ({ratio:.0%})")
    if ratio < 0.8 or bad:
        raise SystemExit(f"block {b['id']} does not follow the script well enough (lines {bad}); no new request is made")
    cuts = [0.0]
    for si in range(len(ss) - 1):
        e = heard[match[per[si][-1]]][2]; s2 = heard[match[per[si + 1][0]]][1]
        a0, b0 = (min(s2, e) - 0.3, max(s2, e) + 0.3) if s2 <= e else (e, s2)
        cuts.append(OT.quietest_cut(x, rate, a0, b0))
    cuts.append(len(x) / rate)
    rows = []
    for si, s in enumerate(ss):
        y, s0 = OTF.trim_at(x[int(cuts[si] * rate): int(cuts[si + 1] * rate)], rate); t0 = cuts[si] + s0 / rate
        OT.write_pcm(out / "lines" / f"{s['id']}.wav", y, rate)
        words = {}
        for i in per[si]:
            h = heard[match[i]]; wi = wordof[i]
            w = words.setdefault(wi, [h[1], h[2]]); w[0] = min(w[0], h[1]); w[1] = max(w[1], h[2])
        wl = [{"i": wi, "text": tx, "start": round(words[wi][0] - t0, 3) if wi in words else None,
               "end": round(words[wi][1] - t0, 3) if wi in words else None} for wi, tx in enumerate(s["text"].split())]
        rows.append({"id": s["id"], "block": b["id"], "text": s["text"], "duration": round(len(y) / rate, 3), "words": wl})
        print(f"    {s['id']:>4}: {len(y) / rate:5.2f} s  {s['text'][:50]}")
    return rows, ratio


def cmd_split(nar, outdir):
    import subprocess
    import numpy as np
    from faster_whisper import WhisperModel
    out = Path(outdir); (out / "lines").mkdir(parents=True, exist_ok=True)
    model = WhisperModel("small", device="cpu", compute_type="int8")
    rows, ratios = [], {}
    for b in nar["blocks"]:
        take = TAKES / f"{block_digest(nar, b)}.wav"
        if not take.exists():
            print(f"  {b['id']}: not produced (no cached take) - skipped"); continue
        fx = out / f"_{b['id']}_fx.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(take), "-af", VOICE_FX, "-ar", str(RATE), "-ac", "1",
                        "-c:a", "pcm_s16le", str(fx)], check=True)
        x, rate = OT.read_pcm(fx); x = x * min(1.0, 0.89 / (float(np.max(np.abs(x))) or 1.0))
        r, ratio = split_block(nar, b, x, rate, model, out)
        rows += r; ratios[b["id"]] = round(ratio, 3)
        fx.unlink()
    (out / "lines.json").write_text(json.dumps({"digest": all_digest(nar), "voice": nar["voice"], "rate": RATE,
                                                "match_ratio": ratios, "lines": rows}, indent=1), encoding="utf-8")
    print(f"{len(rows)} lines -> {out}")


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("digest", "plan", "tts", "split"):
        sys.exit(__doc__)
    nar = load()
    if sys.argv[1] == "digest":
        for b in nar["blocks"]:
            print(b["id"], block_digest(nar, b))
        print("all", all_digest(nar))
    elif sys.argv[1] == "plan":
        print(len(missing(nar)))
    elif sys.argv[1] == "tts":
        cmd_tts(nar)
    else:
        cmd_split(nar, sys.argv[2])


if __name__ == "__main__":
    main()

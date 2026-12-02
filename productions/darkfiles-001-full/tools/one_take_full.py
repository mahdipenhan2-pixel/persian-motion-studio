"""DARK FILES 001 (full episode) - the whole narration (all 56 lines of episode.json) in ONE Gemini TTS request, then cut
into the lines with Whisper. Same method as productions/darkfiles-001/tools/one_take.py (imported, unchanged); nothing in
nfp/ or scripts/ is changed. The episode is longer than one NFP chapter, so the lines are NOT written into the core's
cache here: they are delivered (encrypted) as one WAV per line + their Whisper word times, and the local build lays them
on the episode timeline (tools/voiced_timing_full.py).

  one_take_full.py digest     print the script digest (model + voice + style + every spoken line)
  one_take_full.py tts        ONE request with NFP's Gemini provider (free-model allow-list, confirmation gate, key never
                              printed). Skipped when the take for this digest is cached. No retry, ever.
  one_take_full.py split <out dir>   voice treatment, faster-whisper word times on the whole take, a cut in the quietest
                              point between every two lines, one WAV per line + lines.json (word times per line)
Run from the repository root."""
import hashlib, json, sys
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PROJ = ROOT / "productions" / "darkfiles-001-full"
TAKES = ROOT / ".cache" / "story" / "one_take_full"
sys.path[:0] = [str(ROOT / "productions" / "darkfiles-001" / "tools"), str(ROOT / "nfp"), str(ROOT / "nfp" / "film" / "engine"), str(ROOT / "scripts")]
import one_take as OT  # noqa: E402  (the test episode's tool: number spelling, quiet cuts, trims, PCM helpers)

MODEL = "gemini-3.8-flash-tts"          # NFP's default free TTS model (studio.defaults.json, on the provider allow-list)
RATE = 24000
SPOKEN = {"001": "zero zero one"}         # what the narrator says where the subtitle keeps the written form
# deep documentary voice: rumble cut, a little low body, gentle compression; no room echo
VOICE_FX = ("highpass=f=60,equalizer=f=140:t=q:w=0.9:g=2.0,equalizer=f=3000:t=q:w=1.2:g=1.0,"
            "equalizer=f=7500:t=q:w=1.5:g=-2.0,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=180:makeup=2")


def lines():
    ep = json.loads((PROJ / "episode.json").read_text(encoding="utf-8"))
    return ep, ep["chapters"][0]["sentences"]


def spoken(text):
    for a, b in SPOKEN.items():
        text = text.replace(a, b)
    return text


def digest(ep, ss):
    v = ep["voice"]
    blob = {"v": 1, "model": MODEL, "voice": v["voice"], "style": v.get("style", ""), "sentences": [[s["id"], spoken(s["text"])] for s in ss]}
    return hashlib.sha256(json.dumps(blob, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:20]


def cmd_tts(ep, ss):
    d = digest(ep, ss); out = TAKES / f"{d}.wav"
    if out.exists():
        print(f"one take already cached ({d}) - no request"); return
    from voice.providers.gemini import GeminiProvider
    prov = GeminiProvider({"model": MODEL, "max_requests": 1, "spacing_s": 0, "timeout_s": 900})
    TAKES.mkdir(parents=True, exist_ok=True)
    text = "\n\n".join(spoken(s["text"]) for s in ss)
    row = {"voice": "gemini:" + ep["voice"]["voice"], "text": text, "style": ep["voice"].get("style") or None}
    print(f"ONE Gemini request: model {MODEL}, voice {ep['voice']['voice']}, {len(text)} characters, {len(ss)} lines")
    tmp = out.with_suffix(".tmp.wav")
    try:
        info = prov.produce(row, tmp, RATE)
    except Exception as e:
        sys.exit(f"one take FAILED (no retry, no second request): {e}")
    tmp.replace(out)
    (TAKES / f"{d}.json").write_text(json.dumps({"digest": d, "requests_used": prov.used, **info}, indent=1))
    print(f"one take saved: {info['duration']:.1f} s, requests used: {prov.used}")


def trim_at(x, rate, pre=0.08, post=0.22):
    """OT.trim, also returning where the kept audio starts (to move the word times with it)"""
    import numpy as np
    win = int(0.01 * rate); n = len(x) // win
    if n < 3:
        return x, 0
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1))
    on = np.where(rms > max(rms.max() * 0.04, 0.004))[0]
    if len(on) == 0:
        return x, 0
    s = max(0, on[0] * win - int(pre * rate)); e = min(len(x), (on[-1] + 1) * win + int(post * rate))
    y = x[s:e].copy(); f = min(len(y) // 4, int(0.012 * rate))
    if f > 1:
        y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y, s


def cmd_split(ep, ss, outdir):
    import subprocess
    import numpy as np
    d = digest(ep, ss); take = TAKES / f"{d}.wav"
    if not take.exists():
        sys.exit(f"no cached take for digest {d}: the tts step did not produce it")
    out = Path(outdir); (out / "lines").mkdir(parents=True, exist_ok=True)
    fx = out / "take_fx.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(take), "-af", VOICE_FX, "-ar", str(RATE), "-ac", "1", "-c:a", "pcm_s16le", str(fx)], check=True)
    x, rate = OT.read_pcm(fx); peak = float(np.max(np.abs(x))) or 1.0; x = x * min(1.0, 0.89 / peak)
    print(f"take: {len(x) / rate:.1f} s after voice treatment")
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(fx), language="en", word_timestamps=True, beam_size=5)
    heard = []
    for sg in segs:
        for w in sg.words or []:
            toks = OT.norm_tokens(w.word)
            for k, tk in enumerate(toks):
                heard.append((tk, w.start + (w.end - w.start) * k / len(toks), w.start + (w.end - w.start) * (k + 1) / len(toks)))
    script, owner, wordof = [], [], []
    for si, s in enumerate(ss):
        for wi, word in enumerate(s["text"].split()):          # word index = the subtitle / compose word index
            for tk in OT.norm_tokens(spoken(word)):
                script.append(tk); owner.append(si); wordof.append(wi)
    sm = SequenceMatcher(None, script, [h[0] for h in heard], autojunk=False)
    match = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            match[blk.a + k] = blk.b + k
    ratio = len(match) / max(1, len(script))
    print(f"Whisper heard {len(heard)} words; {len(match)}/{len(script)} script words matched ({ratio:.0%})")
    n = len(ss)
    per = [[i for i in range(len(script)) if owner[i] == si and i in match] for si in range(n)]
    missing = [ss[si]["id"] for si in range(n) if len(per[si]) < max(1, 0.5 * sum(o == si for o in owner))]
    if ratio < 0.8 or missing:
        sys.exit(f"the take does not follow the script well enough (lines with too few matched words: {missing}); "
                 "nothing was delivered as usable - report to the director, no new request is made")
    cuts = [0.0]
    for si in range(n - 1):
        end_i = heard[match[per[si][-1]]][2]; start_j = heard[match[per[si + 1][0]]][1]
        if start_j <= end_i:
            a0, b0 = min(start_j, end_i) - 0.3, max(start_j, end_i) + 0.3
            cuts.append(OT.quietest_cut(x, rate, a0, b0)); print(f"  boundary {ss[si]['id']}|{ss[si + 1]['id']}: word times touch - quiet cut")
        else:
            cuts.append(OT.quietest_cut(x, rate, end_i, start_j))
    cuts.append(len(x) / rate)
    rows, total = [], 0.0
    for si, s in enumerate(ss):
        a = cuts[si]; y, s0 = trim_at(x[int(a * rate): int(cuts[si + 1] * rate)], rate); t0 = a + s0 / rate
        OT.write_pcm(out / "lines" / f"{s['id']}.wav", y, rate)
        words = {}
        for i in per[si]:                                   # first / last token of each script word
            h = heard[match[i]]; wi = wordof[i]
            w = words.setdefault(wi, [h[1], h[2]]); w[0] = min(w[0], h[1]); w[1] = max(w[1], h[2])
        wl = [{"i": wi, "text": tx, "start": round(words[wi][0] - t0, 3) if wi in words else None,
               "end": round(words[wi][1] - t0, 3) if wi in words else None} for wi, tx in enumerate(s["text"].split())]
        rows.append({"id": s["id"], "text": s["text"], "duration": round(len(y) / rate, 3), "take_start": round(t0, 3), "words": wl})
        total += len(y) / rate
        print(f"  {s['id']:>5}: {len(y) / rate:5.2f} s  {sum(w['start'] is not None for w in wl)}/{len(wl)} words timed  {s['text'][:44]}")
    (out / "lines.json").write_text(json.dumps({"digest": d, "voice": ep["voice"]["voice"], "rate": rate, "match_ratio": round(ratio, 3),
                                                "speech_seconds": round(total, 2), "lines": rows}, indent=1), encoding="utf-8")
    print(f"speech {total:.1f} s in {n} lines -> {out}")


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("digest", "tts", "split"):
        sys.exit(__doc__)
    ep, ss = lines()
    if sys.argv[1] == "digest":
        print(digest(ep, ss))
    elif sys.argv[1] == "tts":
        cmd_tts(ep, ss)
    else:
        cmd_split(ep, ss, sys.argv[2])


if __name__ == "__main__":
    main()

"""DARK FILES - the whole narration in ONE Gemini TTS request ("one take"), then cut into the project's sentences so the
unchanged NFP pipeline (core tts cache -> prepare -> Whisper -> align -> subtitles -> compose) uses it with zero further
requests.  Nothing in nfp/ or scripts/ is changed: their functions are only imported.

  one_take.py digest           print the script digest (voice + style + model + every sentence)
  one_take.py tts              ONE request (NFP's Gemini provider: free-model allow-list, confirmation gate, key never
                               printed). Skipped when the take for this digest is already cached. No retry, ever.
  one_take.py split            voice treatment (ffmpeg), word times with faster-whisper on the whole take, a cut in the
                               quietest point between every two sentences, then one WAV per sentence written straight into
                               the core's cache under the core's own sentence hash. Also sets meta.target_duration (in the
                               CI workspace only) to the real narration length.
Run from the repository root.
"""
import base64  # noqa: F401  (kept for parity with the provider; nothing is decoded here)
import json
import math
import os
import re
import subprocess
import sys
import wave
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PROJ = ROOT / "productions" / "darkfiles-001"
CACHE = ROOT / ".cache" / "story"
TAKES = CACHE / "one_take"
sys.path[:0] = [str(ROOT / "scripts"), str(ROOT / "nfp" / "film" / "engine"), str(ROOT / "nfp")]

RATE = 24000
# warm, close narrator: rumble cut, a little body, less harshness, gentle compression, a very small room
VOICE_FX = ("highpass=f=70,equalizer=f=180:t=q:w=0.9:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.2,"
            "equalizer=f=7500:t=q:w=1.5:g=-2.5,"
            "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=2,"
            "aecho=0.85:0.5:35|60:0.10|0.06")


def load():
    proj = json.loads((PROJ / "project.json").read_text(encoding="utf-8"))
    import project as P                     # NFP Film project helpers (unchanged)
    ch = P.chapter(proj)
    tts = P.core_config(proj, ch)["tts"]
    return proj, ch, tts


def digest(proj, ch, tts):
    import hashlib
    blob = {"v": 1, "model": tts["model"], "voice": tts["voice"], "style": tts.get("style", ""),
            "sentences": [[s["id"], s.get("speak") or s["text"]] for s in ch["sentences"]]}
    return hashlib.sha256(json.dumps(blob, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:20]


def full_text(ch):
    return "\n\n".join(s.get("speak") or s["text"] for s in ch["sentences"])


def cmd_tts(proj, ch, tts):
    d = digest(proj, ch, tts)
    out = TAKES / f"{d}.wav"
    if out.exists():
        print(f"one take already cached ({d}) - no request")
        return
    from voice.providers.gemini import GeminiProvider    # NFP's own provider: gates, free models, key scrubbing
    prov = GeminiProvider({"model": tts["model"], "max_requests": 1, "spacing_s": 0, "timeout_s": 300})
    TAKES.mkdir(parents=True, exist_ok=True)
    row = {"voice": "gemini:" + tts["voice"], "text": full_text(ch), "style": tts.get("style") or None}
    print(f"ONE Gemini request: model {tts['model']}, voice {tts['voice']}, {len(row['text'])} characters, "
          f"{len(ch['sentences'])} sentences")
    tmp = out.with_suffix(".tmp.wav")
    try:
        info = prov.produce(row, tmp, RATE)
    except Exception as e:                  # the provider already scrubs the key from every message
        sys.exit(f"one take FAILED (no retry, no second request): {e}")
    tmp.replace(out)
    (TAKES / f"{d}.json").write_text(json.dumps({"digest": d, "requests_used": prov.used, **info}, indent=1))
    print(f"one take saved: {info['duration']:.1f} s, requests used: {prov.used}")


# ----------------------------------------------------------------------------- split
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen " \
       "seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def n2w(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000:
        return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + n2w(n % 100))
    if n < 1000000:
        return n2w(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + n2w(n % 1000))
    return str(n)


def spell(tok):
    """How a narrator says a number Whisper may write as digits."""
    t = tok.replace(",", "")
    if not t.isdigit():
        return tok
    if len(t) > 1 and t.startswith("0"):
        return " ".join(ONES[int(c)] for c in t)
    n = int(t)
    if 1100 <= n <= 2099 and n % 100 != 0:                      # years: nineteen seventy-eight
        return n2w(n // 100) + " " + n2w(n % 100)
    return n2w(n)


def norm_tokens(text):
    out = []
    for raw in re.split(r"\s+", text.strip()):
        raw = re.sub(r"(?<=\d)[-x×](?=\d)", " by ", raw)            # 10x12, 10-12 -> ten by twelve
        for piece in re.split(r"[-\s]+", raw):
            p = re.sub(r"[^0-9a-z',]", "", piece.lower()).strip("',")
            if not p:
                continue
            out += spell(p).split() if re.fullmatch(r"[0-9,]+", p) else [p.replace(",", "")]
    return out


def read_pcm(path):
    import numpy as np
    with wave.open(str(path), "rb") as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2, "expected mono 16-bit"
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype("float32") / 32768.0, w.getframerate()


def write_pcm(path, x, rate):
    import numpy as np
    y = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(y.tobytes())


def quietest_cut(x, rate, a, b):
    """Middle of the longest quiet run in [a, b] seconds (the pause between two sentences)."""
    import numpy as np
    win = int(0.02 * rate)
    i0, i1 = max(0, int(a * rate)), min(len(x), int(b * rate))
    if i1 - i0 < 2 * win:
        return (a + b) / 2
    seg = x[i0:i1]
    n = len(seg) // win
    rms = np.sqrt(np.mean(seg[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    floor = max(np.percentile(rms, 10), 1e-4)
    quiet = rms < max(floor * 3, 0.012)
    best, cur, start, bstart = 0, 0, 0, 0
    for k, q in enumerate(quiet):
        if q:
            if cur == 0:
                start = k
            cur += 1
            if cur > best:
                best, bstart = cur, start
        else:
            cur = 0
    if best == 0:
        k = int(np.argmin(rms))
        return a + (k + 0.5) * win / rate
    return a + (bstart + best / 2) * win / rate


def trim(x, rate, pre=0.08, post=0.18):
    import numpy as np
    win = int(0.01 * rate)
    n = len(x) // win
    if n < 3:
        return x
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1))
    on = np.where(rms > max(rms.max() * 0.04, 0.004))[0]
    if len(on) == 0:
        return x
    s = max(0, on[0] * win - int(pre * rate))
    e = min(len(x), (on[-1] + 1) * win + int(post * rate))
    y = x[s:e].copy()
    f = min(len(y) // 4, int(0.012 * rate))                         # tiny fades: no clicks at the cut
    if f > 1:
        y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y


def cmd_split(proj, ch, tts):
    import numpy as np
    import story_stage2 as core                         # only sentence_hash / spoken (unchanged)
    d = digest(proj, ch, tts)
    take = TAKES / f"{d}.wav"
    if not take.exists():
        sys.exit(f"no cached take for digest {d}: run `one_take.py tts` first")
    work = ROOT / "build" / "one_take"
    work.mkdir(parents=True, exist_ok=True)
    fx = work / "take_fx.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(take), "-af", VOICE_FX, "-ar", str(RATE), "-ac", "1",
                    "-c:a", "pcm_s16le", str(fx)], check=True)
    x, rate = read_pcm(fx)
    peak = float(np.max(np.abs(x))) or 1.0
    x = x * min(1.0, 0.89 / peak)
    print(f"take: {len(x) / rate:.1f} s after voice treatment")

    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(fx), language=proj["meta"]["lang"], word_timestamps=True, beam_size=5)
    heard = []
    for sg in segs:
        for w in sg.words or []:
            toks = norm_tokens(w.word)
            for k, tk in enumerate(toks):                 # a "1978" becomes 3 tokens sharing the word's time span
                a = w.start + (w.end - w.start) * k / len(toks)
                b = w.start + (w.end - w.start) * (k + 1) / len(toks)
                heard.append((tk, a, b))
    script, owner = [], []
    for si, s in enumerate(ch["sentences"]):
        for tk in norm_tokens(core.spoken(s)):
            script.append(tk); owner.append(si)
    sm = SequenceMatcher(None, script, [h[0] for h in heard], autojunk=False)
    match = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            match[blk.a + k] = blk.b + k
    ratio = len(match) / max(1, len(script))
    print(f"Whisper heard {len(heard)} words; {len(match)}/{len(script)} script words matched ({ratio:.0%})")
    n = len(ch["sentences"])
    per = [[i for i in range(len(script)) if owner[i] == si and i in match] for si in range(n)]
    missing = [ch["sentences"][si]["id"] for si in range(n) if len(per[si]) < max(1, 0.5 * sum(o == si for o in owner))]
    if ratio < 0.8 or missing:
        sys.exit(f"the take does not follow the script well enough (sentences with too few matched words: {missing}); "
                 "nothing was written - report to the director, no new request is made")
    cuts = [0.0]
    for si in range(n - 1):
        end_i = heard[match[per[si][-1]]][2]
        start_j = heard[match[per[si + 1][0]]][1]
        if start_j <= end_i:     # Whisper gave the two edge words touching / overlapping times: look ~0.3 s around them
            a0, b0 = min(start_j, end_i) - 0.3, max(start_j, end_i) + 0.3
            c = quietest_cut(x, rate, a0, b0)
            print(f"  boundary {ch['sentences'][si]['id']}|{ch['sentences'][si + 1]['id']}: word times touch "
                  f"({end_i:.2f}/{start_j:.2f} s) - cut at the quietest point {c:.2f} s in [{a0:.2f}, {b0:.2f}]")
            cuts.append(c)
            continue
        cuts.append(quietest_cut(x, rate, end_i, start_j))
    cuts.append(len(x) / rate)
    audio = CACHE / "audio"
    audio.mkdir(parents=True, exist_ok=True)
    total = 0.0
    for si, s in enumerate(ch["sentences"]):
        y = trim(x[int(cuts[si] * rate): int(cuts[si + 1] * rate)], rate)
        h = core.sentence_hash(tts, core.spoken(s))
        write_pcm(audio / f"{h}.wav", y, rate)
        write_pcm(work / f"{s['id']}.wav", y, rate)                  # for the report / listening
        total += len(y) / rate
        print(f"  {s['id']:>4}: {len(y) / rate:5.2f} s  -> cache {h[:12]}  {core.spoken(s)[:48]}")
    a = proj["audio"]
    full = a["lead_in_ms"] / 1000 + total + a["gap_ms"] / 1000 * (n - 1) + a["tail_ms"] / 1000
    target = math.ceil(full) + 1
    p = PROJ / "project.json"
    t = p.read_text(encoding="utf-8")
    t2 = re.sub(r'"target_duration":\s*[0-9.]+', f'"target_duration": {target}', t, count=1)
    p.write_text(t2, encoding="utf-8")
    print(f"speech {total:.1f} s, film {full:.1f} s -> meta.target_duration {target} (CI workspace only)")


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ("digest", "tts", "split"):
        sys.exit(__doc__)
    proj, ch, tts = load()
    if sys.argv[1] == "digest":
        print(digest(proj, ch, tts))
    elif sys.argv[1] == "tts":
        cmd_tts(proj, ch, tts)
    else:
        cmd_split(proj, ch, tts)


if __name__ == "__main__":
    main()

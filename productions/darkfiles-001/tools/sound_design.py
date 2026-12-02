"""DARK FILES - sound design after the NFP render (free: everything is synthesised here from numbers - no samples,
no service, no cost, no licence question). Test-version score; the 8-minute film will use real library tracks.

MUSIC in three intensity levels that follow the story (a per-sentence intensity curve, crossfaded):
  calm          low drone + a soft A-minor pad                       (mystery, the cabin, the victims - restrained)
  tension       + a slow heartbeat pulse, a ticking clock, a high trembling cluster   (the investigation)
  climax        + a driving low ostinato, a dark brass swell, risers into the big moments
The music always ducks under the voice (about -10 dB while he speaks) and fades in / out.
EFFECTS on the picture's own cues (D.W = a word's abs_start in timing.json, the anchors the shots use):
  typewriter, stamps, blasts, title hits; paper / file / page sounds; office room tone with a clock; wind at the cabin;
  the jet's hum; soft pings on the map's cities; counter ticks on the statistics; soft whooshes on the chapter-like cuts.
Then two-pass loudness normalisation (about -16 LUFS, true peak under -1.5 dB) and back into the MP4 (video copied).
Usage: sound_design.py <story.mp4> <timing.json> <out.mp4>
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 48000
RNG = np.random.default_rng(7)


def read_audio(mp4):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype="<f4").astype("float64")


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def lowpass(x, hz):
    return fft_filter(x, hi=hz)


def bandpass(x, lo, hi):
    return fft_filter(x, lo=lo, hi=hi)


def noise(n):
    return RNG.normal(0, 1, n)


def smooth(x, sec):
    n = max(1, int(sec * SR)); k = np.ones(n) / n; m = len(x) + n
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(k, m), m)[n // 2: n // 2 + len(x)]


# ----------------------------------------------------------------------------- one-shot sounds
def key_click():
    n = int(0.045 * SR); t = np.arange(n) / SR
    body = bandpass(noise(n), 1800, 6000) * np.exp(-t / 0.006)
    thock = np.sin(2 * np.pi * RNG.uniform(140, 190) * t) * np.exp(-t / 0.012) * 0.5
    return (body * 0.6 + thock) * RNG.uniform(0.7, 1.0)


def stamp_thud():
    n = int(0.45 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (75 - 25 * t) * t) * np.exp(-t / 0.09) + lowpass(noise(n), 2500) * np.exp(-t / 0.015) * 0.7


def boom(size=1.0):
    dur = 1.4 + 1.6 * size; n = int(dur * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (58 * np.exp(-t / 0.5) + 28) * t) * np.exp(-t / (0.35 + 0.5 * size))
    rumble = lowpass(noise(n), 180 + 220 * size) * np.exp(-t / (0.25 + 0.6 * size)) * 2.2
    crack = bandpass(noise(n), 400, 5000) * np.exp(-t / 0.035) * 0.5 * size
    return (sub + rumble + crack) * (0.55 + 0.45 * size)


def hit(depth=1.0):
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (90 * np.exp(-t / 0.12) + 38) * t) * np.exp(-t / (0.2 + 0.2 * depth))
            + lowpass(noise(n), 900) * np.exp(-t / 0.05) * 0.6)


def whoosh(dur=0.7):
    """air moving past: noise through a band that sweeps up and back down"""
    n = int(dur * SR); t = np.arange(n) / SR; x = noise(n); out = np.zeros(n); seg = int(0.04 * SR)
    for i in range(0, n, seg):
        f = 300 + 2600 * np.sin(np.pi * min(1.0, (i + seg / 2) / n)) ** 1.5
        out[i:i + seg] = bandpass(x[i:i + seg], f * 0.6, f * 1.6)
    return out * np.sin(np.pi * t / dur) ** 2 * RNG.uniform(0.8, 1.0)


def paper_rustle(dur=0.6):
    n = int(dur * SR); out = np.zeros(n)
    for _ in range(int(dur * 70)):                                 # many tiny crinkles
        g = int(RNG.uniform(0.004, 0.02) * SR); i = int(RNG.uniform(0, n - g))
        out[i:i + g] += bandpass(noise(g), 1500, 7000) * np.hanning(g) * RNG.uniform(0.2, 1.0)
    return out * np.sin(np.pi * np.arange(n) / n) ** 0.7


def page_flip():
    n = int(0.38 * SR); t = np.arange(n) / SR
    flutter = 0.6 + 0.4 * np.sin(2 * np.pi * (28 - 40 * t) * t)
    return bandpass(noise(n), 900, 6500) * flutter * np.exp(-((t - 0.12) / 0.09) ** 2) * 1.2


def ping(freq=880.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) * 0.6 + np.sin(2 * np.pi * freq * 0.5 * t) * 0.4) * np.exp(-t / 0.28) * np.minimum(1, t / 0.004)


def tick():
    n = int(0.03 * SR); t = np.arange(n) / SR
    return bandpass(noise(n), 2500, 8000) * np.exp(-t / 0.004)


def place(track, snd, t, gain):
    i = int(t * SR)
    if i < 0 or i >= len(track):
        return
    j = min(len(track), i + len(snd)); track[i:j] += snd[: j - i] * gain


def typing(track, t0, text, cps, gain=0.22):
    for k, c in enumerate(text):
        place(track, key_click(), t0 + k / cps + RNG.uniform(-0.008, 0.008), gain * (0.45 if c == " " else 1.0))
    return t0 + len(text) / cps


def window(n, a, b, fade=1.0):
    """0..1 gate between a and b seconds with soft edges"""
    t = np.arange(n) / SR
    return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)


# ----------------------------------------------------------------------------- ambience beds
def bed_room(n):          # office room tone: soft air + a slow clock
    x = lowpass(noise(n), 900) * 0.25 + lowpass(noise(n), 160) * 0.5
    for k in range(int(n / SR)):
        place(x, tick(), k + 0.5, 0.35)
    return x


def bed_wind(n):
    t = np.arange(n) / SR; gust = 0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.047 * t + 1)
    return lowpass(noise(n), 650) * gust * 0.8


def bed_jet(n):
    t = np.arange(n) / SR
    return lowpass(noise(n), 380) * 0.8 + 0.25 * np.sin(2 * np.pi * 96 * t) + 0.12 * np.sin(2 * np.pi * 192 * t)


# ----------------------------------------------------------------------------- music: three intensity levels
def saw(freq, t, harm=10):
    return sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, harm + 1))


def music(n, intensity, risers):
    t = np.arange(n) / SR
    calm_w = 1 - 0.25 * np.clip(intensity - 1, 0, 1)
    ten_w = np.clip(intensity, 0, 1)
    cli_w = np.clip(intensity - 1, 0, 1)
    # calm: drone + pad (A minor, slow breathing)
    drone = (np.sin(2 * np.pi * 55.0 * t) + 0.8 * np.sin(2 * np.pi * 55.35 * t) + 0.35 * np.sin(2 * np.pi * 82.4 * t)) / 2.2
    brown = np.cumsum(noise(n)); brown -= smooth(brown, 0.5); brown = lowpass(brown, 260); brown /= np.max(np.abs(brown)) + 1e-9
    pad = np.zeros(n)
    for f, a in ((110.0, 1.0), (130.81, 0.8), (164.81, 0.7), (246.94, 0.25)):
        vib = 1 + 0.002 * np.sin(2 * np.pi * RNG.uniform(0.15, 0.3) * t)
        pad += a * sum(np.sin(2 * np.pi * f * k * vib * t) / k ** 1.6 for k in range(1, 6))
    pad = lowpass(pad, 900) / 6 * (0.75 + 0.25 * np.sin(2 * np.pi * 0.05 * t))
    calm = (drone * 0.8 + brown * 0.3 + pad * 0.9) * calm_w
    # tension: heartbeat (64 bpm), clock ticks, a high trembling cluster
    beat = 60 / 64; hb = np.zeros(n); m = int(0.25 * SR); tt = np.arange(m) / SR
    thump = np.sin(2 * np.pi * (60 - 20 * tt) * tt) * np.exp(-tt / 0.07)
    for k in range(int(n / SR / beat)):
        place(hb, thump, k * beat, 1.0); place(hb, thump, k * beat + 0.22, 0.6)
    ticks = np.zeros(n)
    for k in range(int(n / SR / (beat / 2))):
        place(ticks, tick(), k * beat / 2, 0.25 if k % 2 else 0.4)
    trem = (np.sin(2 * np.pi * 466.16 * t) + np.sin(2 * np.pi * 493.88 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * 0.12
    tension = (hb * 1.1 + ticks * 0.5 + trem) * ten_w
    # climax: driving ostinato (96 bpm, eighths on A1), brass swell
    b2 = 60 / 96 / 2; ost = np.zeros(n); m = int(b2 * SR); tt = np.arange(m) / SR
    note = lowpass(saw(55.0, tt, 12), 700) * np.exp(-tt / 0.16)
    for k in range(int(n / SR / b2)):
        place(ost, note, k * b2, 1.0 if k % 4 == 0 else 0.6)
    brass = lowpass(saw(110.0, t, 8) + 0.7 * saw(164.81, t, 8), 600) / 5 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t))
    climax = (ost * 0.55 + brass * 0.6) * cli_w
    out = calm + tension + climax
    for r0, r1 in risers:                                          # noise + rising tone into a big moment
        a, b = int(max(0, r0) * SR), int(min(n / SR, r1) * SR)
        if b - a > SR // 2:
            tt = np.arange(b - a) / SR; d = (b - a) / SR
            out[a:b] += (bandpass(noise(b - a), 500, 6000) * (tt / d) ** 2.2 * 0.6
                         + np.sin(2 * np.pi * (110 + 330 * (tt / d) ** 2) * tt) * (tt / d) ** 2 * 0.3)
    fi, fo = int(3.0 * SR), int(5.0 * SR)
    out[:fi] *= np.linspace(0, 1, fi) ** 2; out[-fo:] *= np.linspace(1, 0, fo) ** 2
    return out


# per-sentence intensity (0 calm, 1 tension, 2 climax); the victims' toll is held back on purpose
INTENSITY = {"s1": 0.2, "s2": 0.6, "s3": 0.9, "s4": 1.0, "s5": 0.1, "s6": 0.2, "s7": 0.7, "s8": 1.6, "s9": 1.2,
             "s10": 1.3, "s11": 1.0, "s12": 0.4, "s13": 1.0, "s14": 1.3, "s15": 1.5, "s16": 1.6, "s17": 1.9,
             "s18": 2.0, "s19": 0.3}


def main(mp4, timing_path, out):
    timing = json.loads(Path(timing_path).read_text(encoding="utf-8"))
    sents = {s["id"]: s for s in timing["sentences"]}

    def W(sid, i):            # a word's start; untimed words (Whisper heard digits) fall back to the nearest timed one
        ws = sents[sid]["words"]; i = min(i, len(ws) - 1)
        for k in list(range(i, len(ws))) + list(range(i - 1, -1, -1)):
            if ws[k].get("abs_start") is not None:
                return ws[k]["abs_start"]
        return sents[sid]["offset"]
    O = lambda sid: sents[sid]["offset"]
    E = lambda sid: sents[sid]["offset"] + sents[sid]["duration"]
    voice = read_audio(mp4); n = len(voice); dur = n / SR
    # ---- intensity curve: each sentence's value from its start (the intro breathes in at 0.15) ----
    curve = np.full(n, 0.15)
    for sid, v in INTENSITY.items():
        if sid in sents:
            curve[int(O(sid) * SR):] = v
    curve[int(E("s19") * SR):] = 0.1
    curve = smooth(curve, 2.0)
    score = music(n, curve, [(W("s8", 4) - 2.5, W("s8", 4)), (O("s17") - 2.5, O("s17"))])
    # ---- effects ----
    sfx = np.zeros(n); amb = np.zeros(n)
    t1 = typing(sfx, 0.30, "DARK FILES", 14)                      # opening card (same numbers as the intro shot)
    place(sfx, paper_rustle(0.35), t1 + 0.05, 0.30)               # the file opens under the title
    t2 = typing(sfx, t1 + 0.25, "CASE FILE 00_1", 20)
    t3 = typing(sfx, t2 + 0.15, "THE UNABOMBER", 18)
    place(sfx, stamp_thud(), t3 + 0.35, 0.55)
    place(sfx, paper_rustle(0.5), W("s2", 5), 0.22)               # the handwritten label
    place(sfx, boom(0.55), W("s2", 12), 0.40)                     # "...a bomb." flash
    place(sfx, hit(), W("s3", 13), 0.45)                          # UNABOMBER title
    place(sfx, stamp_thud(), W("s7", 8), 0.25)                    # the X over the fingerprints
    for i in range(5):                                            # false-clue arrows
        place(sfx, whoosh(0.35), W("s7", 11) + i * 0.32 - 0.12, 0.10)
    place(sfx, hit(0.4), W("s7", 12), 0.22)                       # FALSE CLUES
    place(sfx, boom(1.0), W("s8", 4), 0.60)                       # the campus blast
    place(sfx, paper_rustle(0.7), W("s8", 7), 0.28)               # the newspaper on the detective's desk
    place(sfx, boom(0.35), W("s9", 4), 0.30)                      # smoke in the cargo hold (muffled)
    place(sfx, stamp_thud(), W("s10", 9), 0.50)                   # UNABOM stamp
    for k in (0, 1, 2, 3, 6, 7):                                  # the map's cities: soft pings
        place(sfx, ping(880 if k % 2 == 0 else 660), W("s11", k), 0.10)
    for t0, d in ((W("s12", 0), 0.9), (W("s12", 3), 1.2)):        # the toll: soft, respectful counter ticks
        for k in range(14):
            place(sfx, tick(), t0 + d * (1 - (1 - k / 14) ** 0.5), 0.18)
    place(sfx, hit(0.6), W("s12", 7), 0.25)                       # the question mark
    place(sfx, paper_rustle(0.6), O("s14") + 0.1, 0.25)           # the demand letter
    t = typing(sfx, W("s14", 6), "PUBLISH IT", 12, 0.13)
    typing(sfx, W("s14", 12), "AND THE BOMBINGS", 14, 0.13)
    typing(sfx, max(t, W("s14", 12) + 16 / 14) + 0.15, "WILL STOP.", 12, 0.13)
    place(sfx, paper_rustle(0.8), W("s15", 8), 0.30)              # the newspapers print it
    for k in range(3):                                            # 35,000 words: pages flip
        place(sfx, page_flip(), O("s16") + 0.15 + k * 0.42, 0.28)
    for k in range(20):
        place(sfx, tick(), O("s16") + 0.1 + 1.4 * (1 - (1 - k / 20) ** 0.5), 0.15)
    place(sfx, hit(0.5), W("s16", 3), 0.22)                       # READ BY MILLIONS
    place(sfx, page_flip(), O("s18") + 0.2, 0.30); place(sfx, paper_rustle(0.6), O("s18") + 0.6, 0.22)   # the letters
    for sid in ("s5", "s10", "s13", "s14", "s17", "s19"):         # soft whooshes on the chapter-like cuts
        place(sfx, whoosh(0.7), O(sid) - 0.5, 0.12)
    amb += bed_wind(n) * window(n, O("s5") - 0.3, O("s6") + 0.5) * 0.5          # the cabin in the woods
    amb += bed_jet(n) * window(n, O("s9") - 0.2, O("s10") + 0.2) * 0.45          # the jet
    amb += bed_room(n) * (window(n, W("s8", 7), O("s9"), 0.6) + window(n, O("s13"), O("s14"), 0.6)) * 0.35  # FBI office
    # ---- mix: voice first; music and ambience duck under it ----
    env = np.sqrt(np.maximum(smooth(voice ** 2, 0.25), 0))
    thr = max(np.percentile(env[env > 1e-5], 60), 1e-4) if np.any(env > 1e-5) else 1
    duck = smooth(1 - 0.68 * np.clip(env / thr, 0, 1), 0.15)
    vrms = np.sqrt(np.mean(voice[env > thr * 0.5] ** 2)) if np.any(env > thr * 0.5) else 0.1
    s_rms = np.sqrt(np.mean(score ** 2)) + 1e-9
    a_rms = np.sqrt(np.mean(amb[np.abs(amb) > 0] ** 2)) if np.any(amb) else 1.0
    mix = voice + score / s_rms * vrms * 0.30 * duck + amb / a_rms * vrms * 0.12 * duck + sfx * vrms * 2.2
    mix = np.nan_to_num(mix); mix /= max(1.0, np.max(np.abs(mix)) / 0.95)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "mix.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
        p1 = subprocess.run(["ffmpeg", "-v", "info", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
                             "-f", "null", "-"], capture_output=True, text=True).stderr
        m = json.loads(p1[p1.rindex("{"): p1.rindex("}") + 1])
        ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-i", str(wav), "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-af", ln + ",aresample=48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k",
                        "-movflags", "+faststart", str(out)], check=True)
    print(f"sound design: {dur:.1f} s | music calm/tension/climax by sentence | effects + ambience | "
          f"loudness {m['input_i']} LUFS -> -16")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:4])

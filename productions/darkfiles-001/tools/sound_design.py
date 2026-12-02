"""DARK FILES - sound design after the NFP render (free, made here from numbers: no samples, no service, no cost).
Adds under the narration that is already in the rendered film:
  * a low, slow dark drone (two detuned A1 sines + a fifth + filtered brown noise), ducked under the voice
  * typewriter keys on every typed line, a stamp thud on CLASSIFIED / UNABOM, impacts on the blasts and title hits
then loudness-normalises the mix (about -16 LUFS, peaks under -1.5 dBTP) and puts it back into the MP4 (video copied).
The cue times come from the same word anchors the shots use (D.W = a word's abs_start in timing.json).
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


def lowpass(x, hz):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / hz) ** 4)
    return np.fft.irfft(X, len(x))


def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4)) * (1 / (1 + (f / hi) ** 4))
    return np.fft.irfft(X, len(x))


def smooth(x, sec):
    n = max(1, int(sec * SR)); k = np.ones(n) / n
    return np.convolve(x, k, mode="same") if len(x) < 4 * SR else np.fft.irfft(
        np.fft.rfft(x, len(x) + n) * np.fft.rfft(k, len(x) + n), len(x) + n)[n // 2: n // 2 + len(x)]


# ----------------------------------------------------------------------------- one-shot sounds
def key_click():
    n = int(0.045 * SR); t = np.arange(n) / SR
    body = bandpass(RNG.normal(0, 1, n), 1800, 6000) * np.exp(-t / 0.006)
    thock = np.sin(2 * np.pi * RNG.uniform(140, 190) * t) * np.exp(-t / 0.012) * 0.5
    return (body * 0.6 + thock) * RNG.uniform(0.7, 1.0)


def stamp_thud():
    n = int(0.45 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * (75 - 25 * t) * t) * np.exp(-t / 0.09)
    slap = lowpass(RNG.normal(0, 1, n), 2500) * np.exp(-t / 0.015) * 0.7
    return low + slap


def boom(size=1.0):
    dur = 1.4 + 1.6 * size; n = int(dur * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (58 * np.exp(-t / 0.5) + 28) * t) * np.exp(-t / (0.35 + 0.5 * size))
    rumble = lowpass(RNG.normal(0, 1, n), 180 + 220 * size) * np.exp(-t / (0.25 + 0.6 * size)) * 2.2
    crack = bandpass(RNG.normal(0, 1, n), 400, 5000) * np.exp(-t / 0.035) * 0.5 * size
    return (sub + rumble + crack) * (0.55 + 0.45 * size)


def hit():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (90 * np.exp(-t / 0.12) + 38) * t) * np.exp(-t / 0.35)
            + lowpass(RNG.normal(0, 1, n), 900) * np.exp(-t / 0.05) * 0.6)


def place(track, snd, t, gain):
    i = int(t * SR)
    if i < 0 or i >= len(track):
        return
    j = min(len(track), i + len(snd)); track[i:j] += snd[: j - i] * gain


def typing(track, t0, text, cps, gain=0.22):
    for k, c in enumerate(text):
        place(track, key_click(), t0 + k / cps + RNG.uniform(-0.008, 0.008), gain * (0.45 if c == " " else 1.0))
    return t0 + len(text) / cps


# ----------------------------------------------------------------------------- the score
def drone(n):
    t = np.arange(n) / SR
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.06 * t - 1.2)
    tone = (np.sin(2 * np.pi * 55.0 * t) + 0.8 * np.sin(2 * np.pi * 55.35 * t) + 0.35 * np.sin(2 * np.pi * 82.4 * t)
            + 0.12 * np.sin(2 * np.pi * 110.2 * t + 0.4 * np.sin(2 * np.pi * 0.11 * t)))
    brown = np.cumsum(RNG.normal(0, 1, n)); brown -= smooth(brown, 0.5); brown = lowpass(brown, 260)
    brown /= np.max(np.abs(brown)) + 1e-9
    d = (tone / 2.3 * 0.75 + brown * 0.35) * lfo
    fade_in, fade_out = int(3.0 * SR), int(4.0 * SR)
    d[:fade_in] *= np.linspace(0, 1, fade_in) ** 2; d[-fade_out:] *= np.linspace(1, 0, fade_out) ** 2
    return d


def main(mp4, timing_path, out):
    timing = json.loads(Path(timing_path).read_text(encoding="utf-8"))
    words = {s["id"]: [w["abs_start"] for w in s["words"]] for s in timing["sentences"]}
    W = lambda sid, i: words[sid][min(i, len(words[sid]) - 1)]
    voice = read_audio(mp4); n = len(voice)
    sfx = np.zeros(n)
    # the opening card (same numbers as the intro shot: start, characters per second)
    t1 = typing(sfx, 0.30, "DARK FILES", 14)
    t2 = typing(sfx, t1 + 0.25, "CASE FILE 00_1", 20)
    t3 = typing(sfx, t2 + 0.15, "THE UNABOMBER", 18)
    place(sfx, stamp_thud(), t3 + 0.35, 0.55)
    place(sfx, boom(0.55), W("s2", 12), 0.40)          # "...a bomb." flash
    place(sfx, hit(), W("s3", 13), 0.45)                # UNABOMBER title
    place(sfx, boom(1.0), W("s8", 4), 0.60)             # the campus blast
    place(sfx, boom(0.35), W("s9", 4), 0.30)            # smoke in the cargo hold (muffled)
    place(sfx, stamp_thud(), W("s10", 9), 0.50)         # UNABOM stamp
    place(sfx, hit(), W("s12", 0), 0.28); place(sfx, hit(), W("s12", 3), 0.28); place(sfx, hit(), W("s12", 7), 0.35)
    t = typing(sfx, W("s14", 6), "PUBLISH IT", 12, 0.13)
    typing(sfx, W("s14", 12), "AND THE BOMBINGS", 14, 0.13)
    typing(sfx, max(t, W("s14", 12) + 16 / 14) + 0.15, "WILL STOP.", 12, 0.13)
    # the drone, ducked under the voice (about -8 dB while he speaks), quiet but present in the pauses
    env = np.sqrt(np.maximum(smooth(voice ** 2, 0.25), 0)); thr = max(np.percentile(env[env > 1e-5], 60), 1e-4) if np.any(env > 1e-5) else 1
    duck = 1 - 0.6 * np.clip(env / thr, 0, 1); duck = smooth(duck, 0.15)
    bed = drone(n) * duck
    vrms = np.sqrt(np.mean(voice[env > thr * 0.5] ** 2)) if np.any(env > thr * 0.5) else 0.1
    mix = voice + bed * vrms * 0.95 + sfx * vrms * 2.2
    mix = np.nan_to_num(mix); mix /= max(1.0, np.max(np.abs(mix)) / 0.95)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "mix.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
        # two-pass loudness normalisation to about -16 LUFS integrated, true peak under -1.5 dB
        p1 = subprocess.run(["ffmpeg", "-v", "info", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
                             "-f", "null", "-"], capture_output=True, text=True).stderr
        m = json.loads(p1[p1.rindex("{"): p1.rindex("}") + 1])
        ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-i", str(wav), "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-af", ln + ",aresample=48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k",
                        "-movflags", "+faststart", str(out)], check=True)
    print(f"sound design: {n / SR:.1f} s, drone + {int((np.abs(sfx) > 0).sum() / SR * 10) / 10} s of effects, "
          f"loudness in {m['input_i']} LUFS -> -16")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:4])

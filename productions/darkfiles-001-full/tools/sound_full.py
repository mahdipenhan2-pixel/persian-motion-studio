"""DARK FILES 001 (full episode) - sound design and mix on the joined picture: the approved Charon narration first;
a score in three intensity levels (calm / investigation tension / climax) that follows the story line by line; effects
on the picture's own cues (word times of the real narration, the brand cards' times); ambience beds; the music and the
beds duck under the voice. Synthesised here, free, from numbers (the sound functions of the test episode,
productions/darkfiles-001/tools/sound_design.py, imported unchanged). Two-pass loudness normalisation for YouTube.
Usage: sound_full.py <video.mp4> <build dir> <out.mp4>"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "darkfiles-001" / "tools"))
import sound_design as SDx  # noqa: E402
SDx.SR = 24000            # an 8-minute score at 48 kHz does not fit the 7 GB of this machine; 24 kHz, resampled at the end
from sound_design import (RNG, bandpass, boom, bed_room, bed_wind, bed_jet, hit, lowpass, music, noise, page_flip,  # noqa: E402
                          paper_rustle, ping, place, smooth, stamp_thud, tick, typing, whoosh, window)

# story intensity per line: 0 calm, 1 investigation tension, 2 climax. The victims' lines and names stay calm.
INTENSITY = {"s1": .3, "s2": .6, "s3": .9, "s4": .5, "s5": 1.0, "s6": .6, "s7": .9, "s8": .7, "s9": 1.0, "s10": 1.2, "s11": 1.1,
             "s12": .3, "s13": .3, "s14": .4, "s15": .5, "s16": .9, "s17": 1.1, "s18": 1.0, "s18a": .9,
             "s19": 1.0, "s20": 1.1, "s21": 1.3, "s21a": 1.0, "s22": .15, "s23": .8, "s24": 1.0, "s25": .35, "s26": 1.2, "s26a": 1.0,
             "s27": .15, "s28": .15, "s29": .3, "s29a": 1.0,
             "s30": 1.3, "s31": 1.6, "s32": 1.4, "s32a": 1.3, "s33": 1.7, "s34": 1.5,
             "s35": .3, "s36": .6, "s37": .4, "s38": .9, "s38a": 1.0, "s39": 1.4, "s40": 1.6, "s41": 1.9, "s42": 1.8, "s42a": 1.5, "s43": .8,
             "s44": 1.2, "s45": .4, "s46": .3, "s47": .12, "s48": .5, "s49": .6}


SR = SDx.SR


def read_wav(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype="<f4").astype(np.float64)


def bed_press(n):          # a printing press: low rumble + a fast mechanical rhythm
    t = np.arange(n) / SR
    return lowpass(noise(n), 240) * (0.6 + 0.4 * (np.sin(2 * np.pi * 5.5 * t) > 0)) + bandpass(noise(n), 1500, 4000) * 0.15 * (np.sin(2 * np.pi * 11 * t) > 0.6)


def bed_rain(n):
    out = bandpass(noise(n), 1200, 9000) * 0.35 + lowpass(noise(n), 400) * 0.25
    for _ in range(int(n / SR * 25)):                               # drops
        place(out, bandpass(noise(int(0.01 * SR)), 2500, 9000) * np.hanning(int(0.01 * SR)), RNG.uniform(0, n / SR), RNG.uniform(0.1, 0.4))
    return out


def scratch(dur):          # a pencil drawing on paper
    n = int(dur * SR); out = np.zeros(n)
    for _ in range(int(dur * 9)):
        g = int(RNG.uniform(0.08, 0.25) * SR); i = int(RNG.uniform(0, max(1, n - g)))
        out[i:i + g] += bandpass(noise(g), 2500, 8000) * np.hanning(g) * RNG.uniform(0.3, 0.8)
    return out


def metal_ping():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 2210 * t)) * np.exp(-t / 0.35) * 0.4


def main(video, build, out):
    B = Path(build)
    T = json.loads((B / "timing.json").read_text(encoding="utf-8")); plan = json.loads((B / "brand_plan.json").read_text(encoding="utf-8"))
    S = {s["id"]: s for s in T["sentences"]}
    voice = read_wav(B / "narration.wav"); n = len(voice)

    def W(sid, i):            # a word's start; an untimed word falls back to its nearest timed neighbour
        ws = S[sid]["words"]; i = min(i, len(ws) - 1)
        for k in list(range(i, len(ws))) + list(range(i - 1, -1, -1)):
            if ws[k].get("abs_start") is not None:
                return ws[k]["abs_start"]
        return S[sid]["offset"]
    O = lambda sid: S[sid]["offset"]
    E = lambda sid: S[sid]["offset"] + S[sid]["duration"]

    # ---------------- score: intensity line by line (pauses keep the previous level), risers into big moments
    curve = np.full(n, 0.3)
    order = list(S)
    for k, sid in enumerate(order):
        a = O(sid); b = O(order[k + 1]) if k + 1 < len(order) else n / SR
        curve[int(a * SR): int(b * SR)] = INTENSITY.get(sid, .5)
    for p in plan:                                                    # chapter cards: a breath of calm, the mid card: tension
        a, b = int(p["start"] * SR), int((p["start"] + p["dur"]) * SR)
        curve[a:b] = 0.55 if p["kind"] == "i2" else 1.0
    curve = smooth(curve, 2.5)
    risers = [(D - 2.4, D) for D in (W("s5", 12), O("s31"), O("s41"), W("s44", 6))]
    score = music(n, curve, risers); del curve
    import gc; gc.collect()

    # ---------------- effects on the picture's cues
    sfx = np.zeros(n); amb = np.zeros(n)
    t1 = typing(sfx, 0.30, "DARK FILES", 14); place(sfx, paper_rustle(0.35), t1 + 0.05, 0.28)       # cold open (the intro shot's numbers)
    t2 = typing(sfx, t1 + 0.25, "CASE FILE 001", 20); t3 = typing(sfx, t2 + 0.15, "THE UNABOMBER", 18)
    place(sfx, stamp_thud(), t3 + 0.35, 0.60)
    place(sfx, hit(0.4), W("s1", 17), 0.22)                                                         # 1 / 16
    place(sfx, paper_rustle(0.6), W("s2", 9), 0.25)                                                 # the label
    place(sfx, hit(1.0), W("s3", 6), 0.45); place(sfx, whoosh(0.6), W("s3", 7) - 0.3, 0.12)         # THE UNABOMBER, both sides
    for p in plan:
        if p["kind"] == "i2":                                                                       # chapter card
            place(sfx, whoosh(0.8), p["start"] - 0.25, 0.16); place(sfx, hit(0.5), p["start"] + 1.5, 0.16)
            typing(sfx, p["start"] + 2.1, p["info"]["title"], 22, 0.12)
        elif p["kind"] == "mid":                                                                    # mid-roll card
            ws = p["info"]["words"]; place(sfx, paper_rustle(0.6), p["start"] + 0.3, 0.25)
            place(sfx, stamp_thud(), p["start"] + ws[4][1], 0.45)
            for k in range(3):
                place(sfx, stamp_thud(), p["start"] + ws[11][1] + 0.35 * k, 0.18)
    place(sfx, paper_rustle(0.5), O("s4") + 0.2, 0.22)
    place(sfx, boom(0.8), W("s5", 12), 0.50)                                                        # the first blast (flash only on screen)
    place(sfx, paper_rustle(0.5), O("s6") + 0.3, 0.18)
    place(sfx, boom(0.35), W("s7", 3), 0.30); amb += bed_jet(n) * window(n, O("s7") - 0.3, O("s8"), 0.6) * 0.45
    amb += bed_rain(n) * (window(n, O("s1") - 0.5, O("s2"), 0.8) * 0.6 + window(n, O("s8") - 0.3, O("s9"), 0.6) * 0.7 + window(n, O("s44") - 0.3, O("s45"), 0.8) * 0.8)
    place(sfx, stamp_thud(), W("s9", 11), 0.60)                                                     # FBI
    place(sfx, page_flip(), W("s10", 9), 0.32); place(sfx, boom(0.5), W("s10", 19), 0.42)           # the book
    place(sfx, stamp_thud(), W("s11", 9), 0.60)                                                     # UNABOM
    amb += bed_wind(n) * (window(n, O("s12") - 0.8, O("s14"), 1.0) + window(n, O("s41") - 0.5, O("s42"), 0.8) + window(n, O("s45") - 0.3, O("s46"), 0.8))
    place(sfx, hit(0.4), W("s14", 3), 0.18)
    for w in (10, 20): place(sfx, paper_rustle(0.4), W("s14", w), 0.20)
    place(sfx, whoosh(0.7), O("s15") - 0.3, 0.10)
    for k in range(int((E("s16") - O("s16")) / 0.4)):                                               # the work at the bench
        place(sfx, tick(), O("s16") + 0.4 + k * 0.4 + RNG.uniform(-0.03, 0.03), 0.30)
    place(sfx, stamp_thud(), W("s17", 2), 0.30)
    for i in range(5): place(sfx, whoosh(0.35), O("s17") + 0.05 + W("s17", 3) - O("s17") + i * 0.3, 0.09)
    place(sfx, metal_ping(), W("s17", 11), 0.25)                                                    # FC engraved
    place(sfx, hit(0.6), O("s18") + 0.1, 0.15); place(sfx, page_flip(), O("s18a") + 0.3, 0.25); place(sfx, page_flip(), O("s18a") + 1.1, 0.2)
    amb += bed_room(n) * (window(n, O("s9") - 0.2, O("s10"), 0.6) + window(n, O("s19") - 0.3, O("s21"), 0.8) + window(n, O("s32") - 0.2, O("s32a"), 0.6)
                          + window(n, O("s40") - 0.2, O("s41"), 0.6)) * 0.9
    for w in (8, 10, 13): place(sfx, hit(0.3), W("s19", w), 0.14)                                   # the three agencies
    for k in range(20): place(sfx, tick(), W("s20", 3) + 1.4 * (1 - (1 - k / 20) ** 0.5), 0.18)     # 150+
    place(sfx, hit(0.5), W("s20", 11), 0.18)
    for w in (4, 7, 8, 9, 11, 13): place(sfx, ping(880 if w % 2 else 660), W("s21", w), 0.12)       # map: devices 5-10
    place(sfx, paper_rustle(0.7), O("s21a") + 0.3, 0.22)
    place(sfx, scratch(max(1.0, W("s24", 10) - O("s24") - 0.3)), O("s24") + 0.3, 0.35)              # the sketch is drawn
    for k in range(int((E("s25") - O("s25") + 0.6) / 0.5)): place(sfx, tick(), O("s25") + k * 0.5, 0.45)   # six years of silence
    for w in (13, 18): place(sfx, ping(880), W("s26", w), 0.14)
    place(sfx, stamp_thud(), O("s26a") + 0.5, 0.30)                                                 # the postmark
    place(sfx, ping(660), O("s29") + 0.35, 0.12); place(sfx, ping(660), O("s29") + 0.75, 0.12); place(sfx, hit(0.6), W("s29", 9), 0.22)
    place(sfx, paper_rustle(0.5), O("s30") + 0.2, 0.22)
    t = typing(sfx, W("s30", 6), "TO THE NEWSPAPERS", 16, 0.10)
    typing(sfx, W("s31", 0), "PUBLISH IT", 12, 0.14); typing(sfx, W("s31", 3), "35,000 WORDS", 14, 0.12)
    te = typing(sfx, W("s31", 8), "AND THE KILLING WILL STOP.", 16, 0.12); place(sfx, ping(1760), te + 0.1, 0.10)   # the carriage bell
    place(sfx, paper_rustle(0.6), O("s32") + 0.3, 0.25)
    place(sfx, paper_rustle(0.6), O("s32a") + 0.2, 0.22)
    amb += bed_press(n) * window(n, O("s33") - 0.3, O("s34"), 0.6) * 0.8
    place(sfx, stamp_thud(), W("s33", 8), 0.45)
    for k in range(20): place(sfx, tick(), O("s34") + 0.1 + 1.4 * (1 - (1 - k / 20) ** 0.5), 0.15)
    for k in range(3): place(sfx, page_flip(), O("s34") + 0.2 + k * 0.45, 0.22)
    place(sfx, hit(0.5), W("s34", 10), 0.18)
    amb += bed_room(n) * window(n, O("s35") - 1.0, O("s38"), 1.0) * 0.5                             # the kitchen at night
    typing(sfx, O("s36") + 0.5, "A QUESTION HE DOES NOT WANT TO HEAR", 18, 0.08)
    typing(sfx, W("s36", 12), "COULD YOUR BROTHER", 16, 0.11); typing(sfx, W("s36", 15), "BE THE UNABOMBER?", 16, 0.11)
    place(sfx, page_flip(), O("s38") + 0.2, 0.28); place(sfx, paper_rustle(0.8), O("s38") + 1.2, 0.22); place(sfx, paper_rustle(0.6), O("s38a") + 0.3, 0.2)
    place(sfx, hit(0.7), W("s39", 16), 0.18)
    place(sfx, stamp_thud(), W("s40", 21), 0.60)                                                    # MATCH
    for w in (1, 3, 10): place(sfx, paper_rustle(0.3), W("s42", w), 0.22); place(sfx, hit(0.3), W("s42", w), 0.12)
    place(sfx, hit(0.6), O("s42a") + 0.3, 0.2)
    place(sfx, stamp_thud(), W("s44", 6), 0.65); place(sfx, hit(0.6), W("s44", 15), 0.18)          # GUILTY
    place(sfx, hit(0.5), E("s47") + 0.5, 0.14)                                                      # the logo comes up
    place(sfx, stamp_thud(), W("s48", 14), 0.55)                                                    # CASE CLOSED
    place(sfx, whoosh(1.1), E("s48") + 0.6, 0.14)
    typing(sfx, O("s49"), "WHO SHOULD BE THE NEXT CASE?", 24, 0.10)
    for k in range(3): place(sfx, stamp_thud(), W("s49", 7) + 0.35 * k, 0.20)

    # ---------------- mix: the voice first; music and beds duck under it
    env = np.sqrt(np.maximum(smooth(voice ** 2, 0.25), 0))
    thr = max(np.percentile(env[env > 1e-5], 60), 1e-4)
    duck = smooth(1 - 0.82 * np.clip(env / thr, 0, 1), 0.2)     # under the voice the music sits about 14 dB lower
    vrms = np.sqrt(np.mean(voice[env > thr * 0.5] ** 2))
    s_rms = np.sqrt(np.mean(score ** 2)) + 1e-9
    a_rms = np.sqrt(np.mean(amb[np.abs(amb) > 1e-9] ** 2)) if np.any(amb) else 1.0
    end_fade = np.clip((n / SR - np.arange(n) / SR) / 2.5, 0, 1)                                    # the end screen fades out with the picture
    mix = voice + (score / s_rms * vrms * 0.40 * duck + amb / a_rms * vrms * 0.13 * duck + sfx * vrms * 2.0) * end_fade
    bgm = (score / s_rms * vrms * 0.40 * duck + amb / a_rms * vrms * 0.13 * duck + sfx * vrms * 2.0) * end_fade
    rep = []
    for sid in S:                                                    # report: the voice over everything else, line by line
        a, b = int((O(sid) + .3) * SR), int((E(sid) - .3) * SR)
        if b - a > SR:
            rep.append(20 * np.log10(np.std(voice[a:b]) / (np.std(bgm[a:b]) + 1e-9)))
    print(f"voice over music + effects while he speaks: mean {np.mean(rep):.1f} dB, lowest {np.min(rep):.1f} dB")
    mix = np.nan_to_num(mix); mix /= max(1.0, np.max(np.abs(mix)) / 0.95)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "mix.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
        p1 = subprocess.run(["ffmpeg", "-v", "info", "-i", str(wav), "-af", "loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                            capture_output=True, text=True).stderr
        m = json.loads(p1[p1.rindex("{"): p1.rindex("}") + 1])
        ln = (f"loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
              f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", ln + ",aresample=48000", "-ac", "2", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    print(f"sound: {n / SR:.1f} s | score calm/tension/climax by line | effects + beds | loudness {m['input_i']} LUFS -> -15")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:4])

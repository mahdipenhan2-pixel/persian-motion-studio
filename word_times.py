"""Word times of each finished voice with faster-whisper, so the lines can be cut. No key here; prints no words."""
import json, os
from pathlib import Path
from faster_whisper import WhisperModel
out = Path(os.environ["WORK"]) / "out"
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
for f in sorted(out.glob("*.flac")):
    seg, _ = m.transcribe(str(f), language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    w = [[x.word.strip(), round(x.start, 3), round(x.end, 3), round(x.probability, 3)] for s in seg for x in s.words]
    (out / (f.stem + ".words.json")).write_text(json.dumps(w), "utf-8")
    print("timed one voice:", len(w), "words", flush=True)

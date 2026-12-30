"""Three short voice samples through the existing NFP Gemini provider (used read-only from ./nfp-src).
Its gates, request budget, spacing and key scrubbing apply. A 429 stops the run; nothing is retried."""
import sys
from pathlib import Path
sys.path.insert(0, "nfp-src")
from nfp.voice.providers import gemini
from nfp.voice.providers.base import ProviderError

CRISIS = ("Second-person narrator inside a medical emergency. Low, urgent, close to the ear, short of breath. Real fear held down. Short hard pauses.",
          "His heart has stopped. Everyone in this room is looking at you.")
CALM = ("The same narrator, much later at night. Quiet, tired, tender, honest. Slow, with room between the sentences.",
        "You used to think a doctor always knows what to do. <short pause> But first... how you got here.")
NURSE = [("Veteran hospital nurse. Bone-dry humour, completely unimpressed, warm underneath. Deadpan timing.",
          "You're the new doctor? <short pause> You're standing in the way of the old ones."),
         ("The same nurse, suddenly in a crisis, shouting across the room, sharp and commanding.", "Come on. Come on. Doctor! Now!")]
JOBS = [("narrator-A-charon", "Charon", [CRISIS, CALM]), ("narrator-B-fenrir", "Fenrir", [CRISIS, CALM]), ("nurse-gacrux", "Gacrux", NURSE)]


def body(model, voice, parts, style=None):
    content = [{"type": "text", "text": t, "annotations": [{"type": "speech_metadata", "style": s}]} for s, t in parts]
    return {"model": model, "input": [{"type": "user_input", "content": content}], "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice}]}}


def main(transport=None, env=None, spacing=25.0):
    gemini.request_body = body
    p = gemini.GeminiProvider({"model": "gemini-3.8-flash-tts", "max_requests": 3, "spacing_s": spacing, "timeout_s": 120}, transport, env)
    out = Path("samples"); out.mkdir(exist_ok=True)
    for name, voice, parts in JOBS:
        f = out / f"{name}.wav"
        if f.exists():
            print("kept", name); continue
        try:
            info = p.produce({"voice": f"gemini:{voice}", "text": parts}, f, 24000)
        except ProviderError as e:
            print(f"::error::{name}: {e}"); return 1
        print(name, info["duration"], "s; requests used", info["requests_used"])
    return 0


if __name__ == "__main__":
    sys.exit(main())

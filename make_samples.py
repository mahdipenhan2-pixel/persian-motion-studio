"""Voice samples for one short light scene through the existing NFP Gemini provider (used read-only from ./nfp-src).
Its gates, request budget, spacing and key scrubbing apply. A 429 stops the run; nothing is retried."""
import sys
from pathlib import Path
sys.path.insert(0, "nfp-src")
from nfp.voice.providers import gemini
from nfp.voice.providers.base import ProviderError

NURSE = [("Veteran hospital nurse, nineteen years on the ward. Bone-dry, looks the newcomer up and down. Unhurried, flat, not mean.", "You're the new doctor?"),
         ("Same nurse, deadpan, perfectly matter-of-fact, as if giving directions.", "You're standing in the way of the old ones."),
         ("Same nurse, mouth half full of a stolen sandwich, completely sincere and innocent, no smile in the voice at all.", "It looked lonely."),
         ("Same nurse, quiet and dry, thrown away under the breath, a tiny hint of affection.", "Strong start.")]
YOU = [("Narrator speaking quietly to a friend about a colleague, amused and a little in awe, then a flat beat of realisation on the last sentence.",
        "That's Dot. Nineteen years on this ward. <short pause> That is your sandwich in her hand."),
       ("Same narrator, inner voice, quick and hopeful, building confidence like someone about to give the perfect answer.",
        "You know this. You have known it for years. You open your mouth."),
       ("A nervous young doctor out loud, mind completely blank, one tiny helpless sound.", "Um."),
       ("Same narrator, suddenly small, ashamed and honest. Slow and very quiet.", "You think: a real doctor would have known.")]
HALE = [("Senior hospital consultant, brisk, low and precise, reading a chart without looking up. Never cruel, never warm.",
         "Eleven patients. Tell me why bed four is in pain."),
        ("Same consultant, one short unimpressed closed-mouth hum.", "Hm."),
        ("Same consultant, already walking away, dry practical advice, almost kind.", "Next time, say you don't know. It's faster.")]
JOBS = [("day1-nurse", "Gacrux", NURSE), ("day1-narrator", "Charon", YOU), ("day1-consultant", "Algenib", HALE)]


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

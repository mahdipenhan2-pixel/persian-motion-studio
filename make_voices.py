"""Up to three requests in one run, stopping at the first finished voice marked "final".
One request per voice through the existing NFP Gemini provider (used read-only from ./nfp-src).
Its gates, budget, spacing and key scrubbing apply. The text is only ever in $WORK, never in this repository or the log.
A 429 stops the run; nothing is retried. Voices already made in this run are kept."""
import json, os, re, sys
from pathlib import Path
sys.path.insert(0, "nfp-src")
from nfp.voice.providers import gemini
from nfp.voice.providers.base import ProviderError


def body(model, voice, parts, style=None):
    content = [{"type": "text", "text": p["text"], "annotations": [{"type": "speech_metadata", "style": p["style"]}]} for p in parts]
    return {"model": model, "input": [{"type": "user_input", "content": content}], "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice}]}}


def main(transport=None, env=None, spacing=65.0):
    work = Path((env or os.environ)["WORK"]); out = work / "out"; out.mkdir(exist_ok=True)
    jobs = json.loads((work / "jobs.json").read_text("utf-8"))["jobs"]
    gemini.request_body = body
    p = gemini.GeminiProvider({"model": "gemini-3.8-flash-tts", "max_requests": min(3, len(jobs)), "spacing_s": spacing, "timeout_s": 900}, transport, env)
    bad = 0
    for n, j in enumerate(jobs, 1):
        try:
            info = p.produce({"voice": "gemini:" + j["voice"], "text": j["parts"]}, out / (j["name"] + ".wav"), 24000)
            print(f"voice {n}/{len(jobs)}: {info['duration']} s; requests used {info['requests_used']}", flush=True)
            if j.get("final"):
                return 0
        except ProviderError as e:
            bad += 1
            with (out / "errors.txt").open("a", encoding="utf-8") as f:
                f.write(f"{j['name']}: {e}\n")
            code = re.search(r"HTTP \d+", str(e))
            print(f"::error::voice {n}/{len(jobs)}: {code.group(0) if code else 'provider error'} (details are in the encrypted result)", flush=True)
            if isinstance(e, gemini.QuotaError) or not p.used:
                break
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())

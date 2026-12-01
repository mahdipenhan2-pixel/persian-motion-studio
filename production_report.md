# Production report - ronaldo-60s / c1

verdict: FAIL   production_ready: NO
  reason: verify: 1 new problem(s)

## preflight: OK (0 error(s), 0 warning(s))
  - online / paid: whisper: faster-whisper may download its model on first use (once)

## steps (production.json; status complete_with_problems)
  audio    done      run.py tts             Audio ready for 10 sentences; API requests used: 0
  fit      done      run.py fit             Narration 77.8s speech, 83.5s with gaps (target 88.0)
  prepare  done      run.py prepare              s10: offset 77.87s, speech 4.38s
  whisper  done      run.py whisper         s9: transcribed 11 words
  align    done      run.py align           | 8 | score. | score. | 81.18 | 81.62 | exact | exact | exact normalized token match; Whisper word timestamp |
  subs     done      run.py subs            Subtitle files: /home/runner/work/persian-motion-studio/persian-motion-studio/build/film/ronaldo-60s/c1/subtit
  compose  done      run.py compose         graphic warning: g-manchester: box: vignette: [96, 635.4, 343, 170.6]: the film's vignette darkens a corner of
  smoke    done      tool smoke             timeline 88 s, 0 page errors, 0 Director warning(s), 0 outside request(s) refused
  render   done      tool render            1920x1080 30/1 h264 + aac, 88.0 s, 332572 KB (lint exit 0)
  verify   problems  run.py verify          exit 1: VERIFY: voice onset differs from first caption word by 860 ms; s1: caption highlight already on before
  output   done      tool output            OK: 0 error(s), 0 warning(s)

## engines
  tts: {"model": "gemini-3.8-flash-tts", "voice": "Charon", "sentences": 10}
  subtitles: {"status": "WARN", "cues": 17, "errors": 0, "warnings": 1, "issues": [{"level": "warning", "code": "gap", "cue": 3, "message": "only 0 ms after cue 2 (min 67 ms)"}, {"level": "info", "code": "estimated_words", "message": "3 word(s) Whisper 
  character: {"summary": "14 instance(s), speakers ['narrator only']", "instances": 14, "unresolved_words": 0}
  graphics: {"clips": [{"clip": "g-title", "kind": "title", "mode": "final", "issues": [{"level": "warning", "code": "vignette", "element": "box", "message": "[419.0, 54, 1082, 170.6]: the film's vignette darkens a corner of it by 24% (> 20%)"}]}, {"cl

## smoke: ok - timeline 88 s, 0 Director warning(s), 0 outside request(s) refused

## render: /home/runner/work/persian-motion-studio/persian-motion-studio/build/film/ronaldo-60s/c1/story.mp4
  1920x1080 30/1 h264 + aac, 88.0 s, HyperFrames 0.9.83 offline

## verify.py: 1 new problem(s), 1 known limitation(s), 1 not applicable
  NEW: voice onset differs from first caption word by 860 ms
  not applicable: s1: caption highlight already on before the first word (441 px)
      reason: s1 starts with 'Eighty', which Whisper did not time: the highlight verify.py sees before the first timed word is that word's own estimated highlight
  known (verify.near_static): long near-static stretches (film grain keeps the baseline above 0.5): [[4.67, 15.17], [21.5, 26.67], [31.17, 34.83], [46.83, 50.17], [50.5, 55.17], [58.83, 64.0], [66.5, 70.67], [77.83, 81.0], [81.33, 85.0]]
      source: Film verify.py motion check; accepted for map holds / quiet shots in M2g (nfp/mapmotion README, M2g limits)
      look at: watch the listed stretches: a quiet shot is fine, a frozen picture is not

## output QC: OK (0 error(s), 0 warning(s))
  video h264 High yuv420p; audio aac 48000 Hz x2; faststart True; 30959 kb/s (232.2 MB/min)
  loudness -18.1 LUFS, true peak -1.5 dBTP
  sync: 9 sentence(s) measured, 1 not measurable; offsets {'s1': None, 's2': 0, 's3': -130, 's4': -30, 's5': 0, 's6': 0, 's7': -20, 's8': 0, 's9': -10, 's10': -10} ms (limit 250, warning only)
  subtitles: mode karaoke (explicit subtitles.mode)

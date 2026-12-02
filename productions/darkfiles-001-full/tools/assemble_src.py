"""DARK FILES 001 (full episode) - assembles shots.src.js: the approved test episode's look and helpers (header of
productions/darkfiles-001/shots.src.js, unchanged), the episode helpers (src/50_full_helpers.js, with the brother /
detective rig data and the 16 approved drawn scenes inlined) and the episode's shots (src/60_shots.js).
Usage: assemble_src.py <project folder>"""
import json, sys
from pathlib import Path

def main(project):
    P = Path(project).resolve(); root = P.parents[1]
    test = (root / "productions" / "darkfiles-001" / "shots.src.js").read_text(encoding="utf-8")
    head = test[:test.index("/* =================================== SHOTS")]
    head = head.replace("Case File 00_1: The Unabomber.", "Case File 001: The Unabomber (full episode).")
    scenes = (P / "src" / "scenes.html").read_text(encoding="utf-8")
    body = scenes[scenes.index("const P={"):scenes.index("window.show=")]
    body = body.replace('href="crim_side.webp"', 'href="${CAST.crim_side.src}"')
    helpers = (P / "src" / "50_full_helpers.js").read_text(encoding="utf-8")
    helpers = helpers.replace("/*R2*/", json.dumps(json.loads((P / "rig2.json").read_text(encoding="utf-8"))))
    helpers = helpers.replace("/*SCENES*/", body)
    shots = (P / "src" / "60_shots.js").read_text(encoding="utf-8")
    (P / "shots.src.js").write_text(head + helpers + "\n" + shots + "\nsoftCuts();\n", encoding="utf-8")
    print(f"shots.src.js: {(P / 'shots.src.js').stat().st_size // 1024} KB")

if __name__ == "__main__":
    main(sys.argv[1])

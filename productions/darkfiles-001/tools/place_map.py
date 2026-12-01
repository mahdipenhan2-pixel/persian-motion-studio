"""DARK FILES - writes the Map Motion bundle (maps/) for the UNABOM bomb-sites map on the film's real or estimated word
timing: the map's window = the Timeline clip "m-sites" frames (resolved timeline.json), each city lights up on the word
the narrator says it. Usage: place_map.py <project folder> <words.json (nfp.film.words/1, from compose.words_data)>"""
import hashlib, json, sys
from pathlib import Path

TODAY = "2026-12-01"
SRC = [{"type": "gazetteer", "title": "GeoNames (city centre coordinates)", "author": None, "url": "https://www.geonames.org/",
        "accessed": TODAY, "page": None, "license": "CC BY 4.0", "citation": None}]
# (id, lat, lon, English name, word index in the sentence that names it)
CITIES = [("chicago", 42.0565, -87.6753, "Chicago", 0), ("nashville", 36.1447, -86.8027, "Nashville", 1),
          ("berkeley", 37.8716, -122.2727, "Berkeley", 2), ("slc", 40.7608, -111.8910, "Salt Lake City", 3),
          ("sacramento", 38.5816, -121.4944, "Sacramento", 6), ("newjersey", 40.8640, -74.2582, "New Jersey", 7)]
SENTENCE = "s11"

def frame(t):
    import math
    x = t * 30; r = math.floor(x); return int(r + 1 if x - r >= 0.5 else r)

def main(project, words_path):
    P = Path(project); m = P / "maps"
    tl = json.loads((P / "timeline.json").read_text(encoding="utf-8"))
    clip = next(c for c in tl["clips"] if c["id"] == "m-sites")
    a, b = clip["start"], clip["end"]
    W = json.loads(Path(words_path).read_text(encoding="utf-8"))
    sent = next(s for s in W["sentences"] if s["id"] == SENTENCE)
    geo = m / "geo" / "north-america.geojson"
    assets = {"schema": "nfp.assets/1", "assets": [{"id": "na", "kind": "map", "local_path": "geo/north-america.geojson",
              "sha256": hashlib.sha256(geo.read_bytes()).hexdigest(), "width": None, "height": None, "duration": None,
              "source_url": "https://www.naturalearthdata.com/", "author": "Natural Earth", "license": "public-domain",
              "license_url": "https://www.naturalearthdata.com/about/terms-of-use/", "retrieved_at": TODAY, "modifications": "USA, Canada and Mexico only; coordinates rounded",
              "license_verified": True, "attribution": "Made with Natural Earth", "restrictions": [], "real_person": False}]}
    (m / "assets.json").write_text(json.dumps(assets, indent=1), encoding="utf-8")
    locs = [{"id": i, "kind": "city", "point": {"lat": la, "lon": lo}, "datum": "WGS84", "precision": "centroid", "uncertainty_m": 5000,
             "names": [{"text": en, "lang": "en", "type": "current"}], "sources": SRC, "reviewed": {"by": "Dark Files production", "date": TODAY},
             "confidence": {"level": "high", "reason": "city centre of a documented UNABOM bombing location"}, "notes": "UNABOM bombing site (city level)"}
            for i, la, lo, en, _ in CITIES]
    (m / "locations.json").write_text(json.dumps({"schema": "nfp.locations/1", "locations": locs}, indent=1), encoding="utf-8")
    pts = []
    for i, _, _, _, wi in CITIES:
        f = max(a, min(b - 2, frame(sent["words"][wi]["start"])))
        pts.append({"id": i, "location": i, "start": f, "end": b})
    md = {"schema": "nfp.mapmotion/1", "id": "unabom-sites", "mode": "final", "window": {"start": a, "end": b},
          "labels": {"lang": "en", "year": None}, "viewport": {"bounds": {"north": 50.5, "south": 24.0, "west": -126.0, "east": -66.0}},
          "points": pts, "routes": [{"id": "trail", "stops": [c[0] for c in CITIES], "start": pts[0]["start"], "end": pts[-1]["start"], "samples": 24}], "areas": []}
    (m / "sites.map.json").write_text(json.dumps(md, indent=1), encoding="utf-8")
    mid = (a + b) // 2
    sc = {"schema": "nfp.mapmotion.scene/1", "id": "unabom-scene", "mode": "final", "map": "unabom-sites", "graticule": {"show": False, "step_deg": 10},
          "style": {"preset": "documentary-dark", "colors": {"background": "#030406", "land": "#121820", "lakes": "#030406", "coastline": "#3c4652", "borders": "#262e38",
                    "point": "#ff2e3a", "point_stroke": "#030406", "route": "#e0222d", "label": "#f1ece3"}},
          "basemap": [{"id": "na", "asset": "na", "role": "land"}], "labels": {"size": 34, "weight": 700},
          "points": {i: {"marker": "dot", "size": 26} for i, *_ in CITIES},
          "routes": {"trail": {"color": "#e0222d", "width": 4, "dash": [12, 8]}},
          "animation": {"routes": {"trail": {"marker": "dot", "ease": "linear"}}},
          "camera": {"keyframes": [{"frame": a, "view": {"full": True}},
                                   {"frame": mid, "view": {"points": [c[0] for c in CITIES], "pad_px": 160}, "ease": "linear"},
                                   {"frame": b - 1, "view": {"points": [c[0] for c in CITIES], "pad_px": 120}, "ease": "linear"}]}}
    (m / "sites.scene.json").write_text(json.dumps(sc, indent=1), encoding="utf-8")
    (m / "sites.clip.json").write_text(json.dumps({"schema": "nfp.mapmotion.clip/1", "map": "sites.map.json", "locations": "locations.json",
                                                   "scene": "sites.scene.json", "assets": "assets.json", "today": TODAY}, indent=1), encoding="utf-8")
    print(f"map window {a}..{b}, points at {[p['start'] for p in pts]}")

if __name__ == "__main__":
    main(*sys.argv[1:3])

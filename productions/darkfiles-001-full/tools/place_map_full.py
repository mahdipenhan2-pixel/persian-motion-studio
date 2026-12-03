"""DARK FILES 001 (full episode) - writes the three Map Motion bundles of the episode on the film's (real or estimated)
word timing. The 16 UNABOM devices are dots in date order; no route line is drawn between them (no back-and-forth).
  m21: line 21   - devices 1-4 already lit (dim), 5-10 light up on the words that name them
  m26: line 26   - devices 1-12 lit (dim), 13 (California) and 14 (New Haven) light up on their words
  m29: line 29   - all 16 devices; the three fatal ones (Sacramento 1985, New Jersey 1994, Sacramento 1995) in bright red
Red lines (the director's choice): every device is joined by a thin red line to the cabin near Lincoln, Montana, where
they were built - a star around one point, never a back-and-forth through the dates. Lines of earlier devices are
already there, dim; the line of a new device is drawn from the cabin as its city is named.
Map windows = the Timeline clips m21 / m26 / m29 (resolved timeline.json).
Usage: place_map_full.py <project folder> <timeline json (resolved)> <words.json (nfp.film.words/1, from compose.words_data)>"""
import hashlib, json, math, sys
from pathlib import Path

TODAY = "2026-12-02"
SRC = [{"type": "gazetteer", "title": "GeoNames (city centre coordinates)", "author": None, "url": "https://www.geonames.org/",
        "accessed": TODAY, "page": None, "license": "CC BY 4.0", "citation": None}]
# the 16 devices in date order (FBI case history; see the episode doc, "Verified facts"): id, lat, lon, label
SITES = [("d01", 42.0565, -87.6753, "Evanston"), ("d02", 42.0565, -87.6753, "Evanston"), ("d03", 38.9531, -77.4565, "Dulles Airport"),
         ("d04", 42.2586, -87.8406, "Lake Forest"), ("d05", 40.7649, -111.8421, "Salt Lake City"), ("d06", 36.1447, -86.8027, "Nashville"),
         ("d07", 37.8716, -122.2727, "Berkeley"), ("d08", 37.8716, -122.2727, "Berkeley"), ("d09", 47.3073, -122.2285, "Boeing, Auburn"),
         ("d10", 42.2780, -83.7382, "Ann Arbor"), ("d11", 38.5816, -121.4944, "Sacramento"), ("d12", 40.7608, -111.8910, "Salt Lake City"),
         ("d13", 37.8735, -122.4566, "California"), ("d14", 41.3163, -72.9223, "New Haven"), ("d15", 40.8640, -74.2582, "New Jersey"),
         ("d16", 38.5816, -121.4944, "Sacramento")]
CABIN = ("cabin", 46.9666, -112.6326, "The cabin · Lincoln, Montana")
OLD_LABEL = {"d01": "Chicago area · 1978–80", "d03": "Dulles · 1979"}      # one quiet label for the earlier cluster
FATAL = {"d11", "d15", "d16"}
RED, DIM, DIMLINE = "#ff2e3a", "#8a3036", "#6e2228"
# per map: sentence, devices lit from the start, devices that light up on a word index (None = a fixed delay in seconds)
MAPS = {"m21": ("s21", 4, {5: 4, 6: 7, 7: 8, 8: 9, 9: 11, 10: 13}),
        "m26": ("s26", 12, {13: 13, 14: 18}),
        "m29": ("s29", 14, {15: ("t", 0.35), 16: ("t", 0.75)})}


def frame(t):
    x = t * 30; r = math.floor(x); return int(r + 1 if x - r >= 0.5 else r)


def main(project, tl_path, words_path):
    P = Path(project); m = P / "maps"
    tl = json.loads(Path(tl_path).read_text(encoding="utf-8"))
    W = json.loads(Path(words_path).read_text(encoding="utf-8"))
    geo = m / "geo" / "north-america.geojson"
    assets = {"schema": "nfp.assets/1", "assets": [{"id": "na", "kind": "map", "local_path": "geo/north-america.geojson",
              "sha256": hashlib.sha256(geo.read_bytes()).hexdigest(), "width": None, "height": None, "duration": None,
              "source_url": "https://www.naturalearthdata.com/", "author": "Natural Earth", "license": "public-domain",
              "license_url": "https://www.naturalearthdata.com/about/terms-of-use/", "retrieved_at": TODAY, "modifications": "USA, Canada and Mexico only; coordinates rounded",
              "license_verified": True, "attribution": "Made with Natural Earth", "restrictions": [], "real_person": False}]}
    (m / "assets.json").write_text(json.dumps(assets, indent=1), encoding="utf-8")
    locs = [{"id": i, "kind": "city", "point": {"lat": la, "lon": lo}, "datum": "WGS84", "precision": "centroid", "uncertainty_m": 5000,
             "names": [{"text": en, "lang": "en", "type": "current"}], "sources": SRC, "reviewed": {"by": "Dark Files production", "date": TODAY},
             "confidence": {"level": "high", "reason": "city of a documented UNABOM device (FBI case history)"}, "notes": f"UNABOM device {int(i[1:])}"}
            for i, la, lo, en in SITES]
    i, la, lo, en = CABIN
    locs.append({"id": i, "kind": "site", "point": {"lat": la, "lon": lo}, "datum": "WGS84", "precision": "centroid", "uncertainty_m": 10000,
                 "names": [{"text": en, "lang": "en", "type": "current"}], "sources": SRC, "reviewed": {"by": "Dark Files production", "date": TODAY},
                 "confidence": {"level": "medium", "reason": "the cabin stood in the hills near Lincoln, Montana (FBI case history); town centre used"}, "notes": "Kaczynski's cabin"})
    for l in locs:
        if l["id"] in OLD_LABEL: l["names"] = [{"text": OLD_LABEL[l["id"]], "lang": "en", "type": "current"}]
    (m / "locations.json").write_text(json.dumps({"schema": "nfp.locations/1", "locations": locs}, indent=1), encoding="utf-8")
    for mid, (sid, pre, new) in MAPS.items():
        clip = next(c for c in tl["clips"] if c["id"] == mid)
        a, b = clip["start"], clip["end"]
        sent = next(s for s in W["sentences"] if s["id"] == sid)
        pts, routes, pstyle, rstyle = [{"id": "cabin", "location": "cabin", "start": a, "end": b, "label": mid != "m29"}], [], {"cabin": {"marker": "ring", "size": 30, "color": "#e8b56c"}}, {}
        for k, (i, *_rest) in enumerate(SITES, start=1):
            if k <= pre:
                lab = mid == "m21" and i in OLD_LABEL
                pts.append({"id": i, "location": i, "start": a, "end": b, "label": lab})
                bright = mid == "m29" and i in FATAL
                pstyle[i] = {"marker": "dot", "size": 26 if bright else 18, "color": RED if bright else DIM}
                routes.append({"id": "r" + i, "stops": ["cabin", i], "start": a + 4, "end": a + 22, "samples": 48})
                rstyle["r" + i] = {"color": RED if bright else DIMLINE, "width": 3.2 if bright else 2.0, "dash": None}
            elif k in new:
                w = new[k]; f = a + frame(w[1]) if isinstance(w, tuple) else frame(sent["words"][w]["start"])
                f = max(a + 20, min(b - 2, f))
                lab = not (mid == "m21" and i == "d08")         # the second Berkeley: its line and dot, no second label
                pts.append({"id": i, "location": i, "start": f, "end": b, "label": lab})
                bright = mid != "m29" or i in FATAL
                pstyle[i] = {"marker": "dot", "size": 28 if bright else 18, "color": RED if bright else DIM}
                routes.append({"id": "r" + i, "stops": ["cabin", i], "start": f - 16, "end": f, "samples": 48})
                rstyle["r" + i] = {"color": RED if bright else DIMLINE, "width": 3.4 if bright else 2.0, "dash": None}
        md = {"schema": "nfp.mapmotion/1", "id": f"unabom-{mid}", "mode": "final", "window": {"start": a, "end": b},
              "labels": {"lang": "en", "year": None}, "viewport": {"bounds": {"north": 50.5, "south": 24.0, "west": -126.0, "east": -66.0}},
              "points": pts, "routes": routes, "areas": []}
        (m / f"{mid}.map.json").write_text(json.dumps(md, indent=1), encoding="utf-8")
        sc = {"schema": "nfp.mapmotion.scene/1", "id": f"unabom-{mid}-scene", "mode": "final", "map": f"unabom-{mid}", "graticule": {"show": False, "step_deg": 10},
              "style": {"preset": "documentary-dark", "colors": {"background": "#030406", "land": "#18202b", "lakes": "#030406", "coastline": "#55616f", "borders": "#2e3844",
                        "point": "#ff2e3a", "point_stroke": "#030406", "route": "#e0222d", "label": "#f1ece3"}},
              "basemap": [{"id": "na", "asset": "na", "role": "land"}], "labels": {"size": 34, "weight": 700},
              "points": pstyle, "routes": rstyle,
              "animation": {"defaults": {"ease": "in-out", "marker": "none", "appear": "fade", "fade_frames": 8}},
              "camera": {"keyframes": [{"frame": a, "view": {"full": True}}, {"frame": b - 1, "view": {"full": True}, "ease": "linear"}]}}
        (m / f"{mid}.scene.json").write_text(json.dumps(sc, indent=1), encoding="utf-8")
        (m / f"{mid}.clip.json").write_text(json.dumps({"schema": "nfp.mapmotion.clip/1", "map": f"{mid}.map.json", "locations": "locations.json",
                                                        "scene": f"{mid}.scene.json", "assets": "assets.json", "today": TODAY}, indent=1), encoding="utf-8")
        print(f"{mid}: window {a}..{b}, {len(pts) - 1} devices + the cabin, {len(routes)} red lines, new at {[p['start'] for p in pts if p['start'] > a]}")


if __name__ == "__main__":
    main(*sys.argv[1:4])

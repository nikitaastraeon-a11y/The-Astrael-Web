"""Fit each plate to the sky from hand-matched anchor stars, then export a cleaned texture + warp for the 3D map.

seeds.json: {slug: {"units": "sheet" | "plate", "pts": {"<sheet number>" | "h<HIP>": [x, y]}}}
Writes public/sky/art/<slug>.webp and src/data/starArt.json.
"""
import json, math, sys, numpy as np, cv2
from PIL import Image
from plates import PLATES
from sheets import STARS, aeqd, load_plate
from figure_mask import figure_mask, ink_alpha, star_symbols

HIP = {s[0]: s for s in STARS}
OUT_IMG = "../../public/sky/art/"
OUT_JSON = "../../src/data/starArt.json"
MAX_DIM = 1024

def hip_for(key, meta):
    """'7' = sheet number, 'h1234' = HIP, '@22.28,-7.8' = brightest star within 1° of RA (hours), Dec."""
    if key.startswith("h"):
        return int(key[1:])
    if key.startswith("@"):
        ra_h, dec = map(float, key[1:].split(","))
        ra = ra_h * 15
        best = min((s for s in STARS if s[3] < 5.2),
                   key=lambda s: (math.degrees(math.acos(max(-1, min(1, math.sin(math.radians(dec)) * math.sin(math.radians(s[2])) + math.cos(math.radians(dec)) * math.cos(math.radians(s[2])) * math.cos(math.radians(ra - s[1]))))))) + 0.15 * s[3])
        return best[0]
    return meta["index"][key]

def basis(u, v, order):
    return [1, u, v] if order == 1 else [1, u, v, u * u, u * v, v * v]

def fit(slug, seeds, meta, crop, size):
    ra0, dec0 = meta["center"]
    rows, targets, labels = [], [], []
    x0, y0, cw, ch = crop
    for key, (x, y) in seeds["pts"].items():
        hip = hip_for(key, meta)
        if seeds.get("units", "sheet") == "sheet":
            x, y = x / meta["sheet_scale"], y / meta["sheet_scale"]
        u, v = (x - x0) / cw, (y - y0) / ch
        _, ra, dec, _ = HIP[hip]
        rows.append((u, v)); targets.append(aeqd(ra, dec, ra0, dec0)); labels.append(key)
    n = len(rows)
    order = 2 if n >= 8 else 1
    A = np.array([basis(u, v, order) for u, v in rows]); T = np.array(targets)
    cx, *_ = np.linalg.lstsq(A, T[:, 0], rcond=None)
    cy, *_ = np.linalg.lstsq(A, T[:, 1], rcond=None)
    res = np.hypot(A @ cx - T[:, 0], A @ cy - T[:, 1]) * 180 / math.pi
    if res.max() > 1.2 and n >= 5:
        # Leave-one-out: a mis-matched star predicts badly when the others fit it.
        loo = []
        for i in range(n):
            keep = [j for j in range(n) if j != i]
            o = 2 if len(keep) >= 8 else 1
            Ak = np.array([basis(rows[j][0], rows[j][1], o) for j in keep])
            ax, *_ = np.linalg.lstsq(Ak, T[keep, 0], rcond=None); ay, *_ = np.linalg.lstsq(Ak, T[keep, 1], rcond=None)
            b = np.array(basis(rows[i][0], rows[i][1], o))
            loo.append((labels[i], round(float(np.hypot(b @ ax - T[i, 0], b @ ay - T[i, 1]) * 180 / math.pi), 2)))
        print("    leave-one-out:", sorted(loo, key=lambda x: -x[1]))
    return cx, cy, order, res, labels

def export(slug):
    img = load_plate(slug)
    h, w = img.shape[:2]
    alpha = ink_alpha(img) * figure_mask(img) * (1 - 0.92 * star_symbols(img))
    ys, xs = np.where(alpha > 0.02)
    pad = 8
    x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + pad)
    y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + pad)
    crop = alpha[y0:y1, x0:x1]
    sc = min(1, MAX_DIM / max(crop.shape))
    out = cv2.resize(crop, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
    Image.fromarray((out * 255).astype(np.uint8), "L").save(f"{OUT_IMG}{slug}.webp", quality=80, method=6)
    return (x0, y0, x1 - x0, y1 - y0), out.shape[::-1]

if __name__ == "__main__":
    import os
    os.makedirs(OUT_IMG, exist_ok=True)
    seeds = json.load(open("seeds.json"))
    sheets = json.load(open(".cache/sheets.json"))
    data = json.load(open(OUT_JSON)) if os.path.exists(OUT_JSON) else {"plates": []}
    by_id = {p["id"]: p for p in data["plates"]}
    only = sys.argv[1:] or list(seeds)
    for slug in only:
        crop, size = export(slug)
        cx, cy, order, res, labels = fit(slug, seeds[slug], sheets[slug], crop, size)
        flag = "  <-- check" if res.max() > 1.2 else ""
        print(f"{slug:18s} n={len(res):2d} order={order} rms={math.sqrt((res**2).mean()):.2f}° max={res.max():.2f}° ({labels[int(res.argmax())]}){flag}")
        by_id[slug] = {
            "id": slug, "file": f"/sky/art/{slug}.webp", "size": list(size),
            "center": [round(c, 4) for c in sheets[slug]["center"]], "order": order,
            "cx": [round(float(c), 6) for c in cx], "cy": [round(float(c), 6) for c in cy],
            "constellations": PLATES[slug], "rmsDeg": round(float(math.sqrt((res ** 2).mean())), 2),
        }
    data["plates"] = sorted(by_id.values(), key=lambda p: p["id"])
    data["credit"] = "Sidney Hall, Urania's Mirror (1824). Public domain."
    json.dump(data, open(OUT_JSON, "w"), indent=1)

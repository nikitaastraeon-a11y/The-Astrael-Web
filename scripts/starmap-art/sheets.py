"""Matching sheets: plate with a pixel grid beside the catalogue sky for the same constellations, bright stars numbered."""
import json, math, sys, numpy as np, cv2
from plates import PLATES, CROPS
ROOT = "../../src/data/birthsky/"
STARS = [(f["id"], *f["geometry"]["coordinates"], f["properties"]["mag"]) for f in json.load(open(ROOT + "stars.6.json"))["features"]]
LINES = {f["id"]: f["geometry"]["coordinates"] for f in json.load(open(ROOT + "constellations.lines.json"))["features"]}
LABELS = {f["id"]: f["geometry"]["coordinates"] for f in json.load(open(ROOT + "constellations.json"))["features"]}
D = math.pi / 180

def unit(ra, dec):
    return np.array([math.cos(dec * D) * math.cos(ra * D), math.cos(dec * D) * math.sin(ra * D), math.sin(dec * D)])

def center_of(ids):
    pts = [unit(ra, dec) for i in ids for line in LINES.get(i, []) for ra, dec in line]
    v = np.mean(pts, axis=0); v /= np.linalg.norm(v)
    return math.atan2(v[1], v[0]) / D % 360, math.asin(v[2]) / D

def aeqd(ra, dec, ra0, dec0):
    """Azimuthal equidistant, x toward increasing RA (east), y north; radians."""
    a, d, a0, d0 = ra * D, dec * D, ra0 * D, dec0 * D
    cosc = math.sin(d0) * math.sin(d) + math.cos(d0) * math.cos(d) * math.cos(a - a0)
    c = math.acos(max(-1, min(1, cosc)))
    k = 1 if c < 1e-9 else c / math.sin(c)
    return k * math.cos(d) * math.sin(a - a0), k * (math.cos(d0) * math.sin(d) - math.sin(d0) * math.cos(d) * math.cos(a - a0))

def load_plate(slug):
    img = cv2.imread(f".cache/{slug}.jpg")
    if slug in CROPS:
        h, w = img.shape[:2]; x0, y0, x1, y1 = CROPS[slug]
        img = img[int(h * y0):int(h * y1), int(w * x0):int(w * x1)]
    return img

def numbered_stars(ids):
    """Bright stars that sit on the constellation figures, numbered by brightness."""
    verts = {(round(ra, 3), round(dec, 3)) for i in ids for line in LINES.get(i, []) for ra, dec in line}
    on = [s for s in STARS if (round(s[1], 3), round(s[2], 3)) in verts]
    on.sort(key=lambda s: s[3])
    return on

def sheet(slug, out):
    ids = PLATES[slug]
    img = load_plate(slug)
    h, w = img.shape[:2]
    # Keep the whole sheet under ~1950px wide so it is viewed at 1:1 (coordinates read off it stay exact).
    s = min(1100 / h, 1080 / w); H = int(round(h * s))
    left = cv2.resize(img, None, fx=s, fy=s)
    for gx in range(0, w, 100):
        cv2.line(left, (int(gx * s), 0), (int(gx * s), H), (60, 140, 255) if gx % 500 == 0 else (150, 150, 150), 1)
        if gx % 200 == 0: cv2.putText(left, str(gx), (int(gx * s) + 2, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 200), 1)
    for gy in range(0, h, 100):
        cv2.line(left, (0, int(gy * s)), (left.shape[1], int(gy * s)), (60, 140, 255) if gy % 500 == 0 else (150, 150, 150), 1)
        if gy % 200 == 0: cv2.putText(left, str(gy), (2, int(gy * s) - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 200), 1)
    ra0, dec0 = center_of(ids)
    stars = numbered_stars(ids)
    pts = [(s_, aeqd(s_[1], s_[2], ra0, dec0)) for s_ in stars]
    xs = [-p[0] for _, p in pts]; ys = [-p[1] for _, p in pts]   # east left, north up
    span = max(max(xs) - min(xs), max(ys) - min(ys)) or 1
    W2 = int(H * (max(xs) - min(xs) + 0.2 * span) / (max(ys) - min(ys) + 0.2 * span)) if max(ys) > min(ys) else H
    W2 = max(500, min(1950 - left.shape[1] - 8, W2))
    sc = min(W2 / ((max(xs) - min(xs)) * 1.15 + 1e-9), H / ((max(ys) - min(ys)) * 1.15 + 1e-9))
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    P = lambda x, y: (int(W2 / 2 + (x - cx) * sc), int(H / 2 + (y - cy) * sc))
    right = np.full((H, W2, 3), 245, np.uint8)
    for i in ids:
        for line in LINES.get(i, []):
            q = [aeqd(ra, dec, ra0, dec0) for ra, dec in line]
            for a, b in zip(q, q[1:]):
                cv2.line(right, P(-a[0], -a[1]), P(-b[0], -b[1]), (200, 150, 90), 1, cv2.LINE_AA)
    for hip, ra, dec, mag in STARS:
        if mag > 5.0: continue
        x, y = aeqd(ra, dec, ra0, dec0)
        if math.hypot(x, y) > 1.4: continue
        X, Y = P(-x, -y)
        if 0 <= X < W2 and 0 <= Y < H:
            cv2.circle(right, (X, Y), max(1, int(5 - mag)), (40, 40, 40), -1, cv2.LINE_AA)
    index = {}
    for n, (st, p) in enumerate(pts[:40], 1):
        X, Y = P(-p[0], -p[1]); index[n] = st[0]
        cv2.putText(right, str(n), (X + 5, Y - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 220), 1, cv2.LINE_AA)
    for i in ids:
        if i in LABELS:
            x, y = aeqd(*LABELS[i], ra0, dec0); X, Y = P(-x, -y)
            cv2.putText(right, i, (X, Y), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (150, 90, 30), 2, cv2.LINE_AA)
    cv2.imwrite(out, np.hstack([left, np.zeros((H, 8, 3), np.uint8), right]), [cv2.IMWRITE_JPEG_QUALITY, 82])
    return {"center": [ra0, dec0], "index": index, "plate_size": [w, h], "sheet_scale": s}

if __name__ == "__main__":
    outdir = sys.argv[1]
    meta = {}
    for slug in (sys.argv[2:] or PLATES):
        meta[slug] = sheet(slug, f"{outdir}/sheet-{slug}.jpg")
    old = json.load(open(".cache/sheets.json")) if __import__("os").path.exists(".cache/sheets.json") else {}
    old.update(meta)
    json.dump(old, open(".cache/sheets.json", "w"), indent=1)

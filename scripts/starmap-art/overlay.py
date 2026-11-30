"""Draw the real sky (stars + stick figures) onto a plate through its fitted warp, to eyeball alignment."""
import json, math, sys, numpy as np, cv2
from sheets import STARS, LINES, aeqd, load_plate
from plates import PLATES
from build import basis, export
from figure_mask import figure_mask

def inverse_points(p, xy, crop):
    """Map sky-plane points to plate px by inverting the polynomial numerically (Newton)."""
    x0, y0, cw, ch = crop
    out = []
    for X, Y in xy:
        u, v = 0.5, 0.5
        for _ in range(30):
            b = np.array(basis(u, v, p["order"]))
            fx, fy = b @ p["cx"] - X, b @ p["cy"] - Y
            e = 1e-4
            bu = (np.array(basis(u + e, v, p["order"])) - b) / e; bv = (np.array(basis(u, v + e, p["order"])) - b) / e
            J = np.array([[bu @ p["cx"], bv @ p["cx"]], [bu @ p["cy"], bv @ p["cy"]]])
            try: du, dv = np.linalg.solve(J, [fx, fy])
            except np.linalg.LinAlgError: break
            u -= du; v -= dv
        out.append((x0 + u * cw, y0 + v * ch))
    return out

if __name__ == "__main__":
    outdir = sys.argv[1]
    data = {q["id"]: q for q in json.load(open("../../src/data/starArt.json"))["plates"]}
    for slug in sys.argv[2:]:
        p = data[slug]; p["cx"] = np.array(p["cx"]); p["cy"] = np.array(p["cy"])
        img = load_plate(slug); crop, _ = export(slug)
        ra0, dec0 = p["center"]
        vis = (img * 0.55).astype(np.uint8)
        for cid in PLATES[slug]:
            for line in LINES.get(cid, []):
                pts = inverse_points(p, [aeqd(ra, dec, ra0, dec0) for ra, dec in line], crop)
                for a, b in zip(pts, pts[1:]):
                    cv2.line(vis, tuple(map(int, a)), tuple(map(int, b)), (255, 220, 60), 3, cv2.LINE_AA)
        for hip, ra, dec, mag in STARS:
            if mag > 4.3: continue
            x, y = aeqd(ra, dec, ra0, dec0)
            if math.hypot(x, y) > 0.9: continue
            (u, v), = inverse_points(p, [(x, y)], crop)
            if 0 <= u < img.shape[1] and 0 <= v < img.shape[0]:
                cv2.circle(vis, (int(u), int(v)), int(4 + (4.3 - mag) * 3), (60, 255, 255), 2, cv2.LINE_AA)
        s = 900 / max(vis.shape[:2])
        cv2.imwrite(f"{outdir}/ov-{slug}.jpg", cv2.resize(vis, None, fx=s, fy=s), [cv2.IMWRITE_JPEG_QUALITY, 80])

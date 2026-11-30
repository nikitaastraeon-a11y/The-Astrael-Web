"""Figure mask for a hand-coloured Urania's Mirror plate: keep the painted figure, drop lettering, boundaries and paper."""
import numpy as np, cv2
from scipy import ndimage

def figure_mask(img_bgr: np.ndarray) -> np.ndarray:
    h, w = img_bgr.shape[:2]
    lab = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    # Paper colour from the plate's open areas (bright, low-chroma pixels).
    bright = L > np.percentile(L, 60)
    pa, pb = np.median(a[bright]), np.median(b[bright])
    chroma = np.hypot(a - pa, b - pb)
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    paper_noise = np.percentile(chroma[bright], 99)
    thr = float(np.clip(paper_noise * 0.9, 8, 16))
    # JPEG colour fringes hug black lettering: ignore colour right next to ink.
    ink = (img_bgr.max(axis=2) < 140).astype(np.uint8)
    near_ink = cv2.dilate(ink, k(2)) > 0
    painted = (chroma > thr) & (L > 60) & ~near_ink
    painted = cv2.morphologyEx(painted.astype(np.uint8), cv2.MORPH_OPEN, k(2)) > 0
    # Engraved hatching is dense inside figures; lettering and dotted boundaries are sparse or small.
    inkf = (img_bgr.max(axis=2) < 150).astype(np.float32)
    density = cv2.GaussianBlur(inkf, (0, 0), w / 110)
    dense = density > 0.11
    m = (painted | dense).astype(np.uint8)
    # Cut the printed frame and title band first, so they cannot enclose the whole card.
    fb = max(16, w // 22)
    m[:fb, :] = 0; m[-fb:, :] = 0; m[:, :fb] = 0; m[:, -fb:] = 0
    m[: int(h * 0.05), :] = 0; m[int(h * 0.955):, :] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k(max(6, w // 150)))
    # Fill only figure-sized holes (pale skin, unshaded drapery), never whole regions.
    holes = ndimage.binary_fill_holes(m) & ~m.astype(bool)
    hn, hl, hs, _ = cv2.connectedComponentsWithStats(holes.astype(np.uint8), 8)
    for i in range(1, hn):
        if hs[i, cv2.CC_STAT_AREA] < 0.02 * h * w:
            m[hl == i] = 1
    # Thin straight leftovers (frame rules, lines of text) cannot survive an opening; figures can.
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k(max(5, w // 200)))
    # Drop isolated letters, star symbols and specks.
    n, lbl, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros_like(m)
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        if area > 0.0035 * h * w and min(bw, bh) > w / 40:
            keep[lbl == i] = 1
    # The title runs along the top of every plate.
    keep[: int(h * 0.045), :] = 0
    # Ignore the printed frame.
    border = max(12, w // 45)
    keep[:border, :] = 0; keep[-border:, :] = 0; keep[:, :border] = 0; keep[:, -border:] = 0
    keep = cv2.dilate(keep, k(max(4, w // 240)))
    soft = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), max(2.5, w / 500))
    return np.clip(soft * 1.4, 0, 1)

def ink_alpha(img_bgr: np.ndarray) -> np.ndarray:
    """Engraved linework as alpha (0 paper … 1 ink), ignoring the hand colouring."""
    v = img_bgr.max(axis=2).astype(np.float32) / 255
    return np.clip((0.8 - v) / 0.5, 0, 1) ** 0.85


def star_symbols(img_bgr: np.ndarray) -> np.ndarray:
    """The plate's own printed star symbols (solid black stars), so the real stars can stand alone."""
    h, w = img_bgr.shape[:2]
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    solid = (img_bgr.max(axis=2) < 70).astype(np.uint8)
    core = cv2.morphologyEx(solid, cv2.MORPH_OPEN, k(max(2, w // 640)))      # thin hatching gone, star bodies stay
    n, lbl, stats, _ = cv2.connectedComponentsWithStats(core, 8)
    out = np.zeros_like(core)
    limit = (w / 1920) ** 2 * 2200
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        if area < limit and max(bw, bh) < 3.2 * min(bw, bh) + 4:
            out[lbl == i] = 1
    # Grow over the rays and the pierced centre.
    out = cv2.dilate(out, k(max(5, w // 200)))
    return cv2.GaussianBlur(out.astype(np.float32), (0, 0), 2)

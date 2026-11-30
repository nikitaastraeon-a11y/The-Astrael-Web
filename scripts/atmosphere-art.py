"""Render The Astrael atmosphere plates used by the site UI (hero, page windows).

Each scene is three layers so the light can move between sky and land:
  <scene>-sky.webp    opaque ground: gradient, haze, stars, baked grain
  <scene>-light.webp  transparent: aurora curtain / cloud streaks (animated in CSS)
  <scene>-land.webp   transparent: silhouette in front

    python3 scripts/atmosphere-art.py        # writes public/atmosphere/
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1920, 1120
OUT = Path(__file__).resolve().parent.parent / "public" / "atmosphere"
rng = np.random.default_rng(1977)


def hex3(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def noise(w, h, scale, octaves=4, seed=0):
    """Value-noise fbm in [0,1] made by upscaling random grids."""
    r = np.random.default_rng(seed)
    total, amp, norm = np.zeros((h, w), np.float32), 1.0, 0.0
    for o in range(octaves):
        gw, gh = max(2, int(w / scale * 2 ** o)), max(2, int(h / scale * 2 ** o))
        grid = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8))
        total += amp * np.asarray(grid.resize((w, h), Image.BICUBIC), np.float32) / 255
        norm += amp
        amp *= .5
    return total / norm


def gradient(stops):
    """Vertical gradient from [(pos, hex), ...]."""
    y = np.linspace(0, 1, H)[:, None]
    out = np.zeros((H, 1, 3), np.float32)
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        t = np.clip((y - p0) / (p1 - p0), 0, 1)[..., None]
        m = ((y >= p0) & (y <= p1))[..., None]
        out = np.where(m, hex3(c0) * (1 - t) + hex3(c1) * t, out)
    return np.repeat(out, W, axis=1)


def blob(img, cx, cy, rx, ry, color, strength):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    a = (np.exp(-d * 1.6) * strength)[..., None]
    return img * (1 - a) + hex3(color) * a


def grain(img, amount):
    g = rng.normal(0, amount, (H, W, 1)).astype(np.float32)
    return img + g


def save_rgb(img, name, q=82):
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT / name, quality=q, method=6)


def save_rgba(rgb, alpha, name, q=80):
    arr = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
    Image.fromarray(arr).save(OUT / name, quality=q, method=6)


def stars(img, count, top_bias=1.6, max_y=.8, tint="#fff4e2"):
    yy, xx = np.mgrid[-6:7, -6:7]
    for _ in range(count):
        x = rng.random() * W
        y = (rng.random() ** top_bias) * H * max_y
        r = .5 + rng.random() ** 4 * 2.2
        a = (.25 + rng.random() * .75) * (1 - y / (H * max_y)) ** .6
        k = np.exp(-(xx ** 2 + yy ** 2) / (2 * r * r))[..., None] * a
        ix, iy = int(x), int(y)
        if 6 <= ix < W - 7 and 6 <= iy < H - 7:
            patch = img[iy - 6:iy + 7, ix - 6:ix + 7]
            img[iy - 6:iy + 7, ix - 6:ix + 7] = patch * (1 - k) + hex3(tint) * k
    return img


def soft_edge(mask_img, scale=10, blur=1.2, seed=3):
    """Displace a silhouette mask with noise, then blur it: no vector-crisp edges."""
    m = np.asarray(mask_img, np.float32) / 255
    n1, n2 = noise(W, H, 90, 3, seed), noise(W, H, 90, 3, seed + 1)
    yy, xx = np.mgrid[0:H, 0:W]
    sx = np.clip(xx + (n1 - .5) * scale, 0, W - 1).astype(int)
    sy = np.clip(yy + (n2 - .5) * scale, 0, H - 1).astype(int)
    m = m[sy, sx]
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255


# ---------------------------------------------------------------- night: aurora over spruce
def night():
    sky = gradient([(0, "#060914"), (.35, "#0c1428"), (.7, "#142343"), (1, "#1d3352")])
    neb = noise(W, H, 520, 5, 11)
    sky = sky * (1 - (neb[..., None] * .22)) + hex3("#3a2f6b") * (neb[..., None] * .22)
    sky = blob(sky, W * .78, H * .3, W * .35, H * .3, "#2a2457", .35)
    sky = stars(sky, 1500)
    save_rgb(grain(sky, 5), "night-sky.webp")

    # Aurora: a bright hem along a wandering curve, rays rising from it.
    x = np.arange(W, dtype=np.float32)
    hem = (H * .62 + 120 * np.sin(x / W * 2 * np.pi * 1.1 + .5) + 46 * np.sin(x / W * 2 * np.pi * 2.7 + 2.1)
           - x / W * 160)
    ray_n = noise(W, 8, 22, 4, 5)[4]
    rays = np.clip((ray_n - .3) * 2.0, 0, 1) ** 1.6
    fold = noise(W, 8, 300, 3, 9)[4]
    pulse = noise(W, 8, 240, 3, 17)[4]                 # the hem is uneven: bright knots, faint gaps
    envelope = np.clip(1.25 - np.abs(x / W - .42) * 1.9, 0, 1) ** 1.3   # the curtain fades out to the right
    hem_i = (.25 + .9 * pulse) * envelope
    yy = np.arange(H, dtype=np.float32)[:, None]
    up = hem[None, :] - yy
    reach = 160 + 300 * fold[None, :]
    above = np.where(up > 0, np.exp(-up / reach) * (.18 + .8 * rays[None, :]), 0) * envelope[None, :]
    hem_glow = np.exp(-(up / 26) ** 2) * .75 * hem_i[None, :]
    below = np.where(up <= 0, np.exp(up / 16), 0) * .35 * hem_i[None, :]
    I = np.clip(above * .8 + hem_glow + below, 0, 1)
    t = np.clip(up / 420, 0, 1)[..., None]
    green, teal, violet = hex3("#9cf5c4"), hex3("#4fcfc6"), hex3("#a98ad8")
    col = np.where(t < .35, green * (1 - t / .35) + teal * (t / .35), teal * (1 - (t - .35) / .65) + violet * ((t - .35) / .65))
    col = np.broadcast_to(col, (H, W, 3))
    alpha = np.clip(I * (1 - .4 * t[..., 0]), 0, 1) * .88
    a_img = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))
    alpha = np.asarray(a_img, np.float32) / 255
    save_rgba(grain(col.copy(), 4), alpha, "night-light.webp")

    # Spruce ridge.
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    ridge = [(0, H)] + [(px, H * .86 - 40 * np.sin(px / W * 5 + 1) - 30 * np.sin(px / W * 13)) for px in range(0, W + 20, 20)] + [(W, H)]
    d.polygon(ridge, fill=255)
    for _ in range(120):
        tx = rng.random() * W
        base = H * .9 - 40 * np.sin(tx / W * 5 + 1) - 30 * np.sin(tx / W * 13)
        edge = abs(tx / W - .5) * 2              # taller trees toward the sides, open sky mid-frame
        th = 50 + rng.random() * 90 + edge ** 2 * 160
        tw = th * (.22 + rng.random() * .08)
        tiers = 7
        for k in range(tiers):
            ty = base - th * k / tiers
            w = tw * (1 - k / tiers) * (1.1 + rng.random() * .3)
            d.polygon([(tx - w, ty), (tx + w, ty), (tx, ty - th / tiers * 2.1)], fill=255)
    alpha = soft_edge(m, scale=5, blur=1.1, seed=21)
    land = np.broadcast_to(hex3("#070b14"), (H, W, 3)).astype(np.float32)
    save_rgba(grain(land.copy(), 4), alpha, "night-land.webp")


# ---------------------------------------------------------------- dawn: blush paper sky
def dawn():
    sky = gradient([(0, "#f4eee7"), (.3, "#f3e3da"), (.58, "#efc7bb"), (.8, "#e9a596"), (1, "#d98a86")])
    sky = blob(sky, W * .18, H * .2, W * .42, H * .32, "#d9cbe4", .55)      # lilac haze
    sky = blob(sky, W * .7, H * .66, W * .3, H * .22, "#ffd9b8", .65)       # warm glow
    sky = blob(sky, W * .7, H * .62, 120, 120, "#fff6e6", 1.0)                 # low sun
    haze = noise(W, H, 600, 4, 31)[..., None]
    sky = sky * (1 - haze * .12) + hex3("#f7efe8") * haze * .12
    save_rgb(grain(sky, 6), "dawn-sky.webp")

    # Cloud streaks: long soft bands that drift.
    alpha = np.zeros((H, W), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    n = noise(W, H, 160, 4, 41)
    for cy, th, cx, span, a in [(.28, 40, .3, .5, .85), (.44, 30, .68, .42, .8), (.54, 22, .2, .36, .7)]:
        wav = cy * H + 22 * np.sin(xx / W * 6 + cx * 9)
        band = np.exp(-((yy - wav) / th) ** 2) * np.exp(-((xx - cx * W) / (span * W)) ** 2 * 2.2)
        alpha = np.maximum(alpha, band * a * (.55 + .7 * n))
    alpha = np.asarray(Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)), np.float32) / 255
    t = (yy / H)[..., None]
    col = hex3("#fff6ee") * (1 - t) + hex3("#f2a99c") * t
    save_rgba(grain(col, 5), alpha, "dawn-light.webp")

    # Hills in layers of dusty rose and plum.
    rgb = np.broadcast_to(hex3("#c48a8c"), (H, W, 3)).astype(np.float32)   # start from the first hill, not black
    alpha = np.zeros((H, W), np.float32)
    for i, (yb, amp, c, s) in enumerate([(.78, 46, "#c48a8c", 3.1), (.84, 38, "#a56f7c", 4.3), (.91, 30, "#7d566a", 2.6)]):
        m = Image.new("L", (W, H), 0)
        pts = [(0, H)] + [(px, H * yb - amp * np.sin(px / W * s * np.pi + i * 1.7) - amp * .4 * np.sin(px / W * 11 + i)) for px in range(0, W + 16, 16)] + [(W, H)]
        ImageDraw.Draw(m).polygon(pts, fill=255)
        a = soft_edge(m, scale=12, blur=2.2, seed=50 + i)
        rgb = rgb * (1 - a[..., None]) + hex3(c) * a[..., None]
        alpha = np.maximum(alpha, a)
    save_rgba(grain(rgb, 6), alpha, "dawn-land.webp")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    night()
    dawn()
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size // 1024, "KB")

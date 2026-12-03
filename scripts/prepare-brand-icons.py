"""
Turns the owner-supplied logo images into uniform 256x256 shortcut tiles.

Usage (repo root):
  python scripts/prepare-brand-icons.py <source-folder>
The source folder must contain youtube.png, netflix.png, wetv.png,
iqiyi.png, viu.png and chrome.png (as provided by the owner, 2026-12-03).
Output: assets/brands/<name>.png — used ONLY as in-app shortcut icons, never
as the PaiVate app icon or in store listings (Play Impersonation / IP policy).
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "brands"
TILE = 256


def foreground_bbox(im, bg, tol=24, max_y=None):
    """Bounding box of pixels that differ from the background colour."""
    px = im.load()
    w, h = im.size
    xs, ys = [], []
    for y in range(h if max_y is None else min(h, max_y)):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 16:
                continue
            if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > tol:
                xs.append(x)
                ys.append(y)
    return min(xs), min(ys), max(xs) + 1, max(ys) + 1


def clear_background(im, bg, tol=24):
    """Make background-coloured pixels transparent."""
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) <= tol:
                px[x, y] = (r, g, b, 0)
    return im


def place(logo, tile_bg, fill):
    """Centre `logo` on a TILE x TILE square, scaled to `fill` of the tile."""
    tile = Image.new("RGBA", (TILE, TILE), tile_bg)
    w, h = logo.size
    scale = (TILE * fill) / max(w, h)
    logo = logo.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    tile.alpha_composite(logo, ((TILE - logo.width) // 2, (TILE - logo.height) // 2))
    return tile


def main(src):
    OUT.mkdir(parents=True, exist_ok=True)
    load = lambda n: Image.open(src / f"{n}.png").convert("RGBA")

    # YouTube: red play button on white.
    im = load("youtube")
    bg = im.getpixel((1, 1))[:3]
    logo = clear_background(im.crop(foreground_bbox(im, bg)), bg)
    place(logo, (255, 255, 255, 255), 0.74).save(OUT / "youtube.png")

    # Netflix: red N on black.
    im = load("netflix")
    logo = im.crop(foreground_bbox(im, (0, 0, 0)))
    place(logo, (0, 0, 0, 255), 0.82).save(OUT / "netflix.png")

    # WeTV: colourful play mark on white.
    im = load("wetv")
    bg = im.getpixel((1, 1))[:3]
    logo = clear_background(im.crop(foreground_bbox(im, bg)), bg)
    place(logo, (255, 255, 255, 255), 0.78).save(OUT / "wetv.png")

    # iQIYI: already a green tile — keep it, drop the grey surround.
    im = load("iqiyi")
    bg = im.getpixel((1, 1))[:3]
    logo = clear_background(im.crop(foreground_bbox(im, bg)), bg)
    green = logo.getpixel((logo.width // 2, logo.height // 6))
    place(logo, green, 1.0).save(OUT / "iqiyi.png")

    # Viu: yellow tile with the white mark — use as is (square crop).
    im = load("viu")
    side = min(im.size)
    left, top = (im.width - side) // 2, (im.height - side) // 2
    im.crop((left, top, left + side, top + side)).resize((TILE, TILE), Image.LANCZOS).save(
        OUT / "viu.png"
    )

    # Chrome: the round mark only (the "chrome" word below is dropped).
    im = load("chrome")
    box = foreground_bbox(im, (255, 255, 255), max_y=int(im.height * 0.76))
    logo = im.crop(box)
    place(logo, (255, 255, 255, 255), 0.84).save(OUT / "chrome.png")

    print("Brand tiles written to", OUT)


if __name__ == "__main__":
    main(Path(sys.argv[1]))

"""
PaiVate logo generator (2026-12-03): shield (privacy) + play button (video).

Writes every app / web icon from one emblem so they always match:
  assets/icon.png                     1024  full-bleed app icon (iOS + Expo)
  assets/android-icon-background.png  1024  adaptive icon background
  assets/android-icon-foreground.png  1024  adaptive icon foreground (safe zone)
  assets/android-icon-monochrome.png  1024  Android 13+ themed icon
  assets/splash-icon.png              1024  splash emblem (transparent)
  assets/favicon.png                    64  web favicon
  download-site/icon.png               512  download portal icon

Run from the repo root:  python scripts/generate-logo.py
Needs Pillow. Replaces the old "PV" monogram from generate-brand-assets.ps1.
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SS = 4  # supersampling factor for smooth edges
SIZE = 1024

NAVY_TOP = (11, 17, 32)
NAVY_BOTTOM = (20, 35, 64)
GREEN = (34, 197, 94)  # brand accent #22C55E
TEAL = (20, 184, 166)  # #14B8A6
WHITE = (255, 255, 255)


def lerp(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def diagonal_gradient(size, c1, c2):
    """Top-left -> bottom-right gradient, RGBA."""
    small = 256
    grad = Image.new("RGBA", (small, small))
    px = grad.load()
    for y in range(small):
        for x in range(small):
            t = (x + y) / (2 * (small - 1))
            px[x, y] = (*lerp(c1, c2, t), 255)
    return grad.resize((size, size), Image.BICUBIC)


def quad_bezier(p0, p1, p2, steps=48):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t**2 * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t**2 * p2[1]
        pts.append((x, y))
    return pts


def shield_points(cx, top, width, height, corner):
    """Shield: rounded top corners, straight sides, curved sides to a point."""
    x0, x1 = cx - width / 2, cx + width / 2
    side_end = top + height * 0.52
    bottom = top + height
    pts = []
    pts += quad_bezier((x0, top + corner), (x0, top), (x0 + corner, top))
    pts += quad_bezier((x1 - corner, top), (x1, top), (x1, top + corner))
    pts.append((x1, side_end))
    pts += quad_bezier((x1, side_end), (x1, bottom - height * 0.16), (cx, bottom))
    pts += quad_bezier((cx, bottom), (x0, bottom - height * 0.16), (x0, side_end))
    return pts


def play_points(cx, cy, h):
    """Play triangle, optically centred (shifted right by ~8% of h)."""
    w = h * 0.9
    shift = h * 0.08
    return [
        (cx - w / 2 + shift, cy - h / 2),
        (cx + w / 2 + shift, cy),
        (cx - w / 2 + shift, cy + h / 2),
    ]


def _unit(dx, dy):
    length = (dx * dx + dy * dy) ** 0.5
    return dx / length, dy / length


def rounded_polygon(draw, pts, fill, radius, arc_steps=24):
    """Convex polygon whose corners are true circular arcs of `radius`.

    For each vertex the arc centre sits on the angle bisector where a circle
    of `radius` touches both edges; the outline walks edge -> arc -> edge, so
    there are no bumps at the corners.
    """
    n = len(pts)
    outline = []
    for i, (vx, vy) in enumerate(pts):
        ax, ay = pts[i - 1]
        bx, by = pts[(i + 1) % n]
        u1 = _unit(ax - vx, ay - vy)
        u2 = _unit(bx - vx, by - vy)
        theta = math.acos(max(-1.0, min(1.0, u1[0] * u2[0] + u1[1] * u2[1])))
        tangent = radius / math.tan(theta / 2)
        centre_d = radius / math.sin(theta / 2)
        bis = _unit(u1[0] + u2[0], u1[1] + u2[1])
        cx, cy = vx + bis[0] * centre_d, vy + bis[1] * centre_d
        t1 = (vx + u1[0] * tangent, vy + u1[1] * tangent)
        t2 = (vx + u2[0] * tangent, vy + u2[1] * tangent)
        a1 = math.atan2(t1[1] - cy, t1[0] - cx)
        a2 = math.atan2(t2[1] - cy, t2[0] - cx)
        delta = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi  # short way
        for k in range(arc_steps + 1):
            a = a1 + delta * k / arc_steps
            outline.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
    draw.polygon(outline, fill=fill)


def emblem(scale, mono=False):
    """Shield + play emblem on a transparent SIZE x SIZE canvas."""
    s = SIZE * SS
    cx = s / 2
    width = s * 0.56 * scale
    height = width * 1.12
    top = s / 2 - height * 0.5

    # Shield fill: gradient (or white for monochrome), clipped by a mask.
    mask = Image.new("L", (s, s), 0)
    shield = shield_points(cx, top, width, height, width * 0.16)
    ImageDraw.Draw(mask).polygon(shield, fill=255)
    fill = (
        Image.new("RGBA", (s, s), (*WHITE, 255))
        if mono
        else diagonal_gradient(s, GREEN, TEAL)
    )
    layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    layer.paste(fill, (0, 0), mask)

    # Play button: white on colour, or cut out of the white monochrome shield.
    tri_h = height * 0.4
    tri = play_points(cx, top + height * 0.45, tri_h)
    tri_mask = Image.new("L", (s, s), 0)
    rounded_polygon(ImageDraw.Draw(tri_mask), tri, 255, tri_h * 0.1)
    if mono:
        layer.putalpha(
            Image.composite(Image.new("L", (s, s), 0), layer.getchannel("A"), tri_mask)
        )
    else:
        layer.paste(Image.new("RGBA", (s, s), (*WHITE, 255)), (0, 0), tri_mask)

    return layer.resize((SIZE, SIZE), Image.LANCZOS)


def background():
    return diagonal_gradient(SIZE, NAVY_TOP, NAVY_BOTTOM)


def main():
    assets = ROOT / "assets"
    site = ROOT / "download-site"

    full = background()
    full.alpha_composite(emblem(1.0))
    full.save(assets / "icon.png")

    background().save(assets / "android-icon-background.png")
    # Adaptive icons are masked to ~66% of the canvas: keep the emblem small.
    emblem(0.74).save(assets / "android-icon-foreground.png")
    emblem(0.74, mono=True).save(assets / "android-icon-monochrome.png")
    emblem(0.9).save(assets / "splash-icon.png")

    full.resize((64, 64), Image.LANCZOS).save(assets / "favicon.png")
    full.resize((512, 512), Image.LANCZOS).save(site / "icon.png")
    print("PaiVate logo assets written.")


if __name__ == "__main__":
    main()

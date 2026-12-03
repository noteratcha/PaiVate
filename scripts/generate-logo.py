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

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SS = 2  # supersampling factor (blurs are slow at 4x)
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


def radial_gradient(size, inner, outer, centre=(0.5, 0.42), radius=0.75):
    """Radial gradient (inner colour at `centre`), RGBA."""
    small = 256
    grad = Image.new("RGBA", (small, small))
    px = grad.load()
    for y in range(small):
        for x in range(small):
            dx = x / small - centre[0]
            dy = y / small - centre[1]
            t = min(1.0, (dx * dx + dy * dy) ** 0.5 / radius)
            px[x, y] = (*lerp(inner, outer, t), 255)
    return grad.resize((size, size), Image.BICUBIC)


def _shield_mask(s, scale, inset=0.0):
    """Shield mask on an s x s canvas; returns (mask, top, height)."""
    base_w = s * 0.56 * scale
    base_h = base_w * 1.12
    top = s / 2 - base_h * 0.5
    mask = Image.new("L", (s, s), 0)
    width = base_w - inset * 2
    height = base_h - inset * 2.2
    ImageDraw.Draw(mask).polygon(
        shield_points(s / 2, top + inset, width, height, width * 0.17), fill=255
    )
    return mask, top, base_h


def _play_mask(s, top, height):
    tri_h = height * 0.4
    mask = Image.new("L", (s, s), 0)
    rounded_polygon(
        ImageDraw.Draw(mask),
        play_points(s / 2, top + height * 0.45, tri_h),
        255,
        tri_h * 0.12,
    )
    return mask


def _solid(s, rgb, alpha_mask):
    layer = Image.new("RGBA", (s, s), (*rgb, 0))
    layer.putalpha(alpha_mask)
    return layer


def emblem(scale, mono=False, glow=True):
    """Glowing shield + play emblem (design "A", 2026-12-03), transparent.

    Glossy emerald->teal shield with a soft top highlight and light rim, white
    play button with a gentle shadow, green glow behind. `mono` gives a flat
    white shield with the play button cut out (Android themed icon).
    """
    s = SIZE * SS
    shield, top, height = _shield_mask(s, scale)
    play = _play_mask(s, top, height)
    out = Image.new("RGBA", (s, s), (0, 0, 0, 0))

    if mono:
        out.alpha_composite(_solid(s, WHITE, ImageChops.subtract(shield, play)))
        return out.resize((SIZE, SIZE), Image.LANCZOS)

    if glow:
        halo = shield.filter(ImageFilter.GaussianBlur(s * 0.06))
        out.alpha_composite(_solid(s, GREEN, halo.point(lambda a: int(a * 0.55))))

    body = diagonal_gradient(s, (52, 211, 153), (13, 148, 136))
    layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    layer.paste(body, (0, 0), shield)
    out.alpha_composite(layer)

    # Soft gloss: vertical fade from the top of the shield to ~45% height.
    fade = Image.new("L", (1, 256))
    for y in range(256):
        fade.putpixel((0, y), max(0, int(78 * (1 - y / 115))))
    fade = fade.resize((s, int(height)), Image.BICUBIC)
    gloss = Image.new("L", (s, s), 0)
    gloss.paste(fade, (0, int(top)))
    out.alpha_composite(_solid(s, WHITE, ImageChops.multiply(gloss, shield)))

    # Thin light rim.
    rim = ImageChops.subtract(shield, _shield_mask(s, scale, inset=s * 0.006)[0])
    out.alpha_composite(_solid(s, (190, 255, 225), rim.point(lambda a: int(a * 0.55))))

    # Play button with a soft drop shadow.
    shadow = play.filter(ImageFilter.GaussianBlur(s * 0.012)).point(lambda a: int(a * 0.45))
    shadow_layer = _solid(s, (6, 60, 50), shadow)
    out.alpha_composite(shadow_layer, (0, int(s * 0.01)))
    out.alpha_composite(_solid(s, WHITE, play))

    return out.resize((SIZE, SIZE), Image.LANCZOS)


def background():
    """Deep navy with a faint teal light behind the emblem."""
    return radial_gradient(SIZE, (24, 56, 74), (8, 12, 24))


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
    # Splash / in-app header: no halo (it would look muddy on light themes).
    emblem(0.9, glow=False).save(assets / "splash-icon.png")

    full.resize((64, 64), Image.LANCZOS).save(assets / "favicon.png")
    full.resize((512, 512), Image.LANCZOS).save(site / "icon.png")
    print("PaiVate logo assets written.")


if __name__ == "__main__":
    main()

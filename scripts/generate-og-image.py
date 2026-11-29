#!/usr/bin/env python3
"""Generate Green Thumb's OG image locally — offline, deterministic, no API.

Brand source of truth: open-garden-app/app/globals.css + the bright mini-app
redesign reference. Palette: warm cream soil, leaf greens, sunflower accent,
deep forest ink. Canvas: 1200x630 (Open Graph 1.91:1). No model, no drift.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
OUT = Path(__file__).resolve().parents[1] / "public" / "images" / "og-image.png"

SOIL = (246, 251, 244)        # #f6fbf4
LEAF_PALE = (238, 247, 233)   # #eef7e9
LEAF_SOFT = (227, 241, 220)   # #e3f1dc
LEAF = (21, 148, 71)          # #159447
LEAF_DEEP = (14, 122, 61)     # #0e7a3d
SUN = (217, 131, 36)          # #d98324
SUN_PALE = (255, 246, 228)    # #fff6e4
INK = (23, 54, 31)            # #17361f
MOSS = (77, 107, 82)          # #4d6b52

FONT_DIR = Path.home() / ".fonts" / "pcmedicalist"
DISPLAY = FONT_DIR / "SpaceGrotesk.ttf"
BODY = FONT_DIR / "Inter.ttf"


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size) if path.exists() else ImageFont.load_default()


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def leaf(draw, cx, cy, length, width, color, angle_deg):
    """A simple symmetric leaf drawn as two quadratic-curve halves."""
    import math
    a = math.radians(angle_deg)
    dx, dy = math.cos(a), math.sin(a)
    px, py = -dy, dx  # perpendicular
    tip = (cx + dx * length, cy + dy * length)
    base = (cx - dx * length * 0.35, cy - dy * length * 0.35)
    c1 = (cx + px * width, cy + py * width)
    c2 = (cx - px * width, cy - py * width)
    # Build a polygon by sampling two quadratic bezier curves base->tip.
    def quad(p0, p1, p2, n=18):
        out = []
        for i in range(n + 1):
            t = i / n
            x = (1-t)**2 * p0[0] + 2*(1-t)*t * p1[0] + t*t * p2[0]
            y = (1-t)**2 * p0[1] + 2*(1-t)*t * p1[1] + t*t * p2[1]
            out.append((x, y))
        return out
    pts = quad(base, c1, tip) + quad(tip, c2, base)
    draw.polygon(pts, fill=color)


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGB", (W, H), SOIL)
    px = img.load()

    # Soft radial-ish background: leaf glow upper-left, sun glow lower-right.
    for y in range(H):
        for x in range(W):
            d1 = ((x - 210) ** 2 + (y - 90) ** 2) ** 0.5
            d2 = ((x - 1050) ** 2 + (y - 580) ** 2) ** 0.5
            g1 = max(0.0, 1 - d1 / 720)
            g2 = max(0.0, 1 - d2 / 620)
            r, g, b = SOIL
            r = int(r + (LEAF_PALE[0] - r) * g1 * 0.85 + (SUN_PALE[0] - r) * g2 * 0.9)
            g = int(g + (LEAF_PALE[1] - g) * g1 * 0.85 + (SUN_PALE[1] - g) * g2 * 0.9)
            b = int(b + (LEAF_PALE[2] - b) * g1 * 0.85 + (SUN_PALE[2] - b) * g2 * 0.9)
            px[x, y] = (r, g, b)

    draw = ImageDraw.Draw(img, "RGBA")

    # Decorative soil hill at the bottom.
    draw.ellipse((-160, H - 150, W + 160, H + 190), fill=LEAF_SOFT + (190,))

    # Seedling motif on the right: stem + leaves, drawn from measured geometry.
    stem_x, base_y, top_y = 995, H - 70, 150
    draw.line((stem_x, base_y, stem_x - 18, top_y), fill=LEAF_DEEP + (255,), width=10)
    leaf(draw, stem_x - 30, 300, 118, 46, LEAF + (255,), 200)
    leaf(draw, stem_x - 8, 380, 126, 50, LEAF_DEEP + (255,), 20)
    leaf(draw, stem_x - 20, top_y + 30, 96, 38, LEAF + (255,), 155)
    # Sun disc behind the seedling.
    draw.ellipse((900, 70, 1120, 290), fill=SUN + (45,))

    # Left content column.
    badge_font = font(BODY, 22)
    h1 = font(DISPLAY, 74)
    h1b = font(DISPLAY, 74)
    sub = font(BODY, 27)
    tag = font(BODY, 21)

    badge_text = "OPEN GARDEN OS  •  LOCAL-FIRST"
    bbox = draw.textbbox((0, 0), badge_text, font=badge_font)
    bw = bbox[2] - bbox[0]
    rounded(draw, (70, 92, 70 + bw + 44, 92 + 52), 26, SUN_PALE + (255,), SUN + (150,), 2)
    draw.text((92, 103), badge_text, font=badge_font, fill=SUN)

    title1 = "Green Thumb"
    title2 = "Grow with evidence."
    draw.text((66, 176), title1, font=h1, fill=INK)
    draw.text((66, 264), title2, font=h1b, fill=LEAF_DEEP)

    # Sunflower underline rule.
    rounded(draw, (68, 358, 300, 366), 4, SUN + (255,))

    lines = [
        "Weather, soil and field planning tools",
        "that stay on your machine — no account,",
        "no telemetry, no agronomic advice.",
    ]
    y = 392
    for line in lines:
        draw.text((70, y), line, font=sub, fill=MOSS)
        y += 40

    rounded(draw, (68, 528, 470, 578), 22, LEAF + (255,))
    draw.text((92, 540), "greenthumb-data.vercel.app", font=tag, fill=(255, 255, 255))

    # Thin leaf-green frame, drawn last (bands run under the frame).
    border = 10
    draw.rounded_rectangle((border/2, border/2, W - border/2, H - border/2),
                           radius=24, outline=LEAF + (255,), width=int(border))

    img = img.filter(ImageFilter.SHARPEN)
    img.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {W}x{H})")


if __name__ == "__main__":
    main()

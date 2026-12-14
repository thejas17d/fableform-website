"""Generate the site's raster images into public/. Run once after changing products or branding:

    python tools/make_images.py

Outputs (committed, so the hosts never need Python):
  favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png
  og/default.png, og/<slug>.png      1200x630 social-share cards
  images/spaceview-*.webp            resized from ../SpaceView (skipped if that folder is absent)

Needs Pillow. Uses Georgia and Segoe UI from C:/Windows/Fonts when present.
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
INK, INK2, PAPER, EMBER = (21, 24, 42), (27, 32, 54), (244, 239, 230), (227, 148, 106)


def font(names, size):
    for n in names:
        for base in (Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu")):
            p = base / n
            if p.exists():
                return ImageFont.truetype(str(p), size)
    return ImageFont.load_default(size)


SERIF = lambda s: font(["georgia.ttf", "DejaVuSerif.ttf"], s)
SANS = lambda s: font(["segoeui.ttf", "DejaVuSans.ttf"], s)
SANS_B = lambda s: font(["segoeuib.ttf", "DejaVuSans-Bold.ttf"], s)


def bezier(p0, p1, p2, p3, n=24):
    pts = []
    for i in range(n + 1):
        t = i / n
        a = (1 - t) ** 3; b = 3 * (1 - t) ** 2 * t; c = 3 * (1 - t) * t * t; d = t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def lark(scale, ox, oy):
    """The site's lark glyph (same path as svg.mjs logoSvg), scaled from a 32-unit box."""
    segs = [((5, 23), (9, 18), (13, 17), (17, 20)), ((17, 20), (20, 16), (24, 15), (28, 17)),
            ((28, 17), (24, 18), (21, 20), (19, 24)), ((19, 24), (15, 21), (10, 21), (5, 23))]
    pts = []
    for s in segs:
        pts += bezier(*s)
    return [(ox + x * scale, oy + y * scale) for x, y in pts]


def logo(size):
    ss = 4  # supersample for smooth edges
    S = size * ss
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    k = S / 32
    d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(7 * k), fill=INK2)
    d.ellipse((17 * k, 8 * k, 25 * k, 16 * k), fill=EMBER)
    d.polygon(lark(k, 0, 0), fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


def icons():
    logo(180).convert("RGB").save(PUB / "apple-touch-icon.png", optimize=True)
    logo(192).save(PUB / "icon-192.png", optimize=True)
    logo(512).save(PUB / "icon-512.png", optimize=True)
    logo(48).save(PUB / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


def dusk(w, h):
    top, mid, low = (27, 32, 54), (59, 52, 86), (227, 148, 106)
    im = Image.new("RGB", (w, h))
    px = im.load()
    for y in range(h):
        t = y / (h - 1)
        if t < 0.6:
            u = t / 0.6; c = tuple(int(top[i] + (mid[i] - top[i]) * u) for i in range(3))
        else:
            u = (t - 0.6) / 0.4; c = tuple(int(mid[i] + (low[i] - mid[i]) * u) for i in range(3))
        for x in range(w):
            px[x, y] = c
    return im


def wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if draw.textlength(trial, font=fnt) <= width:
            cur = trial
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines


def og(path, eyebrow, title, line, accent=EMBER):
    W, H = 1200, 630
    im = dusk(W, H)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((880, 140, 1120, 380), fill=(246, 214, 176, 60))
    glow = glow.filter(ImageFilter.GaussianBlur(30))
    im.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(im)
    d.ellipse((940, 200, 1060, 320), fill=(246, 214, 176))
    d.polygon([(0, 520), (200, 486), (420, 506), (640, 478), (860, 500), (1060, 482), (1200, 498), (1200, 630), (0, 630)], fill=(62, 47, 76))
    d.rectangle((0, 560, W, H), fill=(21, 26, 44))
    d.polygon(lark(4.2, 780, 120), fill=INK)
    im.paste(logo(56), (72, 64), logo(56))
    d.text((144, 74), "Fableform Labs", font=SERIF(32), fill=PAPER)
    d.rectangle((72, 168, 72 + 8, 168 + 40), fill=accent)
    d.text((96, 170), eyebrow.upper(), font=SANS_B(26), fill=(201, 195, 214))
    y = 226
    tf = SERIF(96 if len(title) < 16 else 72)
    for ln in wrap(d, title, tf, 820):
        d.text((72, y), ln, font=tf, fill=PAPER); y += int(tf.size * 1.08)
    lf = SANS(34)
    for ln in wrap(d, line, lf, 780)[:3]:
        d.text((72, y + 16), ln, font=lf, fill=(232, 226, 238)); y += 46
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, optimize=True)


def products():
    """Read product data from src/site.mjs via node so there is one source of truth."""
    js = "import('./src/site.mjs').then(m=>console.log(JSON.stringify(m.products.map(p=>({slug:p.slug,name:p.name,line:p.line,kind:p.kind,platform:p.platform,status:p.status,color:p.color})))))"
    out = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def hexrgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def spaceview():
    src = ROOT.parent / "SpaceView"
    if not src.exists():
        print("SpaceView folder not found; keeping existing images"); return
    out = PUB / "images"; out.mkdir(parents=True, exist_ok=True)
    Image.open(src / "store-assets/icon-512.png").resize((192, 192), Image.LANCZOS).save(out / "spaceview-icon.webp", quality=82, method=6)
    Image.open(src / "spaceview screenshots/SpaceView-01-measure-anything.png").convert("RGB").resize((540, 960), Image.LANCZOS).save(out / "spaceview-measure.webp", quality=74, method=6)


if __name__ == "__main__":
    icons()
    og(PUB / "og/default.png", "Independent studio · India", "Small apps and games that keep their promises.",
       "Offline-first Android apps and games. No account. Your data stays on your phone.")
    for p in products():
        og(PUB / f"og/{p['slug']}.png", f"{p['kind']} · {p['status']}", p["name"], p["line"], hexrgb(p["color"]))
    spaceview()
    for f in sorted(PUB.rglob("*.*")):
        print(f"{f.relative_to(PUB)}  {f.stat().st_size / 1024:.1f} KB")

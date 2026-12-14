"""Generate the site's binary assets into public/. Run after changing screenshots, products or branding:

    python tools/make_images.py

Everything it writes is committed, so the hosts never need Python.

  fonts/archivo.woff2                 Archivo variable (weight + width), Latin subset (from node_modules)
  favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png
  images/<slug>/<name>-<w>.webp       screenshots: landscape at 640 + 1280 wide, portrait at 360 + 720 wide
  og/default.jpg, og/<slug>.jpg       1200x630 social-share cards built from the screenshots

Screenshot sources (skipped with a warning when a folder is missing):
  The Ascent    %APPDATA%/Godot/app_userdata/The Ascent  (written by the game's tests/*_shot.gd scripts)
                override with ASCENT_SHOTS=<folder>
  Hollow Hours  ../HollowHours/docs/citytest_page
  SpaceView     ../SpaceView/spaceview screenshots

Needs Pillow, fontTools and brotli (pip install pillow fonttools brotli), and `npm ci` for the font.
"""
import os, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
DEV = ROOT.parent
BG, INK, EMBER = (9, 10, 14), (241, 239, 233), (255, 90, 31)

ASCENT = Path(os.environ.get("ASCENT_SHOTS") or Path(os.environ.get("APPDATA", "")) / "Godot/app_userdata/The Ascent")
HOLLOW = DEV / "HollowHours/docs/citytest_page"
SPACE = DEV / "SpaceView/spaceview screenshots"

# (slug, name, source file, orientation). Names must match src/site.mjs.
SHOTS = [
    ("the-ascent", "tower", ASCENT / "intro_2.png", "land"),
    ("the-ascent", "mumbai", ASCENT / "intro_0.png", "land"),
    ("the-ascent", "rules", ASCENT / "shot_ultra_board.png", "land"),
    ("the-ascent", "lie", ASCENT / "floor_gn_0.png", "land"),
    ("the-ascent", "corridor", ASCENT / "shot_ultra_mid.png", "land"),
    ("the-ascent", "stairs", ASCENT / "floor_stair_1.png", "land"),
    ("the-ascent", "red", ASCENT / "floor_8_1.png", "land"),
    ("the-ascent", "grid", ASCENT / "floor_9_0.png", "land"),
    ("hollow-hours", "alley", HOLLOW / "start.jpg", "land"),
    ("hollow-hours", "signs", HOLLOW / "lookup.jpg", "land"),
    ("hollow-hours", "rain", HOLLOW / "mid.jpg", "land"),
    ("hollow-hours", "lanterns", HOLLOW / "reverse.jpg", "land"),
    ("spaceview", "measure", SPACE / "SpaceView-01-measure-anything.png", "port"),
    ("spaceview", "accuracy", SPACE / "SpaceView-04-honest-accuracy.png", "port"),
    ("spaceview", "two-sights", SPACE / "SpaceView-06-two-sights.png", "port"),
    ("spaceview", "hands-free", SPACE / "SpaceView-07-hands-free.png", "port"),
    ("spaceview", "scan", SPACE / "SpaceView-05-scan-and-save.png", "port"),
    ("spaceview", "tools", SPACE / "SpaceView-02-all-tools.png", "port"),
    ("spaceview", "point", SPACE / "SpaceView-03-point-tap-measure.png", "port"),
    ("spaceview", "four-ways", SPACE / "SpaceView-09-four-ways.png", "port"),
    ("spaceview", "calibrate", SPACE / "SpaceView-08-calibrate-history.png", "port"),
]
WIDTHS = {"land": ((640, 360), (1280, 720)), "port": ((360, 640), (720, 1280))}

FONT_SRC = ROOT / "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"
FONT_TEXT = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?'\"’‘“”–—-+±×/\\()[]&@#%*·→←↓↑↗°…©"


def make_font():
    from fontTools.ttLib import TTFont
    from fontTools import subset
    if not FONT_SRC.exists():
        sys.exit("Run `npm ci` first: the Archivo font comes from node_modules.")
    f = TTFont(str(FONT_SRC))
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["kern", "liga", "tnum", "case"]
    s = subset.Subsetter(opt); s.populate(text=FONT_TEXT); s.subset(f)
    (PUB / "fonts").mkdir(parents=True, exist_ok=True)
    f.save(str(PUB / "fonts/archivo.woff2"))


def static_font(wght, wdth):
    """A static TTF instance of Archivo for Pillow (OG cards)."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    f = instancer.instantiateVariableFont(TTFont(str(FONT_SRC)), {"wght": wght, "wdth": wdth})
    f.flavor = None
    p = Path(tempfile.gettempdir()) / f"archivo-{wght}-{wdth}.ttf"
    f.save(str(p))
    return str(p)


def mark(size):
    ss = 4
    S = size * ss
    k = S / 32
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(6 * k), fill=BG)
    F = [(9, 7), (24, 7), (24, 12), (14, 12), (14, 15), (22, 15), (22, 20), (14, 20), (14, 25), (9, 25)]
    d.polygon([(x * k, y * k) for x, y in F], fill=INK)
    d.rectangle((18 * k, 21.5 * k, 23 * k, 25 * k), fill=EMBER)
    return im.resize((size, size), Image.LANCZOS)


def icons():
    mark(180).convert("RGB").save(PUB / "apple-touch-icon.png", optimize=True)
    mark(192).save(PUB / "icon-192.png", optimize=True)
    mark(512).save(PUB / "icon-512.png", optimize=True)
    mark(48).save(PUB / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


def cover(im, w, h):
    sw, sh = im.size
    s = max(w / sw, h / sh)
    im = im.resize((round(sw * s), round(sh * s)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def screenshots():
    done = {}
    for slug, name, src, orient in SHOTS:
        if not src.exists():
            print(f"  skip {slug}/{name}: {src} not found (keeping the committed copy)")
            continue
        im = Image.open(src).convert("RGB")
        out = PUB / "images" / slug
        out.mkdir(parents=True, exist_ok=True)
        for w, h in WIDTHS[orient]:
            cover(im, w, h).save(out / f"{name}-{w}.webp", quality=72 if w > 640 else 70, method=6)
        done[(slug, name)] = im
    return done


def og_card(path, bg, eyebrow, title, line, accent):
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), BG)
    if bg is not None:
        im.paste(cover(bg, W, H), (0, 0))
    # darken left-to-right and bottom so the text reads
    shade = Image.new("L", (W, H))
    sp = shade.load()
    for x in range(W):
        for y in range(0, H, 1):
            a = max(0.0, 1 - x / (W * 0.85)) * 0.82 + (y / H) ** 2 * 0.35
            sp[x, y] = int(min(1, a + 0.18) * 255)
    im = Image.composite(Image.new("RGB", (W, H), BG), im, shade)
    d = ImageDraw.Draw(im)
    disp = ImageFont.truetype(static_font(800, 82), 104)
    small = ImageFont.truetype(static_font(600, 112), 24)
    body = ImageFont.truetype(static_font(420, 100), 32)
    m = mark(56)
    im.paste(m, (72, 64), m)
    d.text((146, 78), "FABLEFORM LABS", font=small, fill=INK)
    d.rectangle((72, 330, 72 + 40, 334), fill=accent)
    d.text((72, 286), eyebrow.upper(), font=small, fill=accent)
    d.text((68, 352), title.upper(), font=disp, fill=INK)
    d.text((72, 484), line, font=body, fill=(200, 198, 192))
    im.save(path, quality=84, optimize=True, progressive=True)


def og(done):
    (PUB / "og").mkdir(exist_ok=True)
    for old in (PUB / "og").glob("*.*"):
        old.unlink()
    pick = lambda s, n: done.get((s, n))
    og_card(PUB / "og/default.jpg", pick("hollow-hours", "alley"), "Independent studio · India",
            "Fableform Labs", "Horror and survival games. An honest AR tape measure.", EMBER)
    og_card(PUB / "og/the-ascent.jpg", pick("the-ascent", "tower"), "Horror · Android & Windows",
            "The Ascent", "Eight floors. The rules on the wall are not always true.", (232, 162, 90))
    og_card(PUB / "og/hollow-hours.jpg", pick("hollow-hours", "lanterns"), "Co-op survival · Mobile",
            "Hollow Hours", "An emptied Tokyo. One night. Get your friends through it.", (255, 77, 58))
    sv = pick("spaceview", "accuracy")
    og_card(PUB / "og/spaceview.jpg", sv.crop((0, 380, 1080, 1100)) if sv else None, "AR measuring app · Android",
            "SpaceView", "Measure with your camera. Every number shows its ±.", (255, 212, 0))


if __name__ == "__main__":
    make_font()
    icons()
    done = screenshots()
    og(done)
    print("Assets written to", PUB)

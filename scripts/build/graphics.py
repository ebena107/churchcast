"""Generate CHURCHCAST graphics: editable SVG sources and 1920x1080 PNG exports.

PNG rendering uses headless Microsoft Edge or Chrome (no Python packages needed).
Usage:  python scripts/build/graphics.py
"""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "assets"
BRAND = json.loads((ROOT / "assets" / "brand.json").read_text(encoding="utf-8"))
BG, BG2, ACCENT, FG = BRAND["background"], BRAND["background2"], BRAND["accent"], BRAND["foreground"]


def svg(w, h, body, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n'
            f"<defs>{defs}</defs>\n{body}\n</svg>\n")


def background(motif):
    defs = (f'<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="{BG}"/><stop offset="1" stop-color="{BG2}"/></linearGradient>'
            f'<radialGradient id="r" cx="0.5" cy="0.5" r="0.5">'
            f'<stop offset="0" stop-color="{ACCENT}" stop-opacity="0.22"/>'
            f'<stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/></radialGradient>')
    body = f'<rect width="1920" height="1080" fill="url(#g)"/>\n{motif}\n' \
           f'<rect x="0" y="1068" width="1920" height="12" fill="{ACCENT}"/>'
    return svg(1920, 1080, body, defs)


def glow(cx, cy, r):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#r)"/>'


def rings(cx, cy):
    return "".join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{FG}" stroke-opacity="0.06" stroke-width="2"/>'
                   for r in (180, 300, 430, 570, 720))


def rays():
    return "".join(f'<polygon points="960,1300 {x},-60 {x + 90},-60" fill="{FG}" fill-opacity="0.028"/>'
                   for x in range(-300, 2200, 260))


def lines():
    return "".join(f'<rect x="{1240 + i * 70}" y="0" width="2" height="1068" fill="{FG}" fill-opacity="0.05"/>' for i in range(10))


def panel(x, y, w, h):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="#000000" fill-opacity="0.30"/>'
            f'<rect x="{x}" y="{y}" width="10" height="{h}" rx="5" fill="{ACCENT}"/>')


def lower_third(w):
    defs = (f'<linearGradient id="g" x1="0" y1="0" x2="1" y2="0">'
            f'<stop offset="0" stop-color="{BG}" stop-opacity="0.95"/>'
            f'<stop offset="0.75" stop-color="{BG}" stop-opacity="0.88"/>'
            f'<stop offset="1" stop-color="{BG}" stop-opacity="0"/></linearGradient>')
    body = (f'<rect x="80" y="840" width="{w}" height="170" fill="url(#g)"/>'
            f'<rect x="80" y="840" width="14" height="170" fill="{ACCENT}"/>')
    return svg(1920, 1080, body, defs)


def scrim():
    defs = ('<linearGradient id="s" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#000" stop-opacity="0"/>'
            '<stop offset="1" stop-color="#000" stop-opacity="0.72"/></linearGradient>')
    return svg(1920, 1080, '<rect x="0" y="560" width="1920" height="520" fill="url(#s)"/>', defs)


def frame(rects):
    return svg(1920, 1080, "".join(
        f'<rect x="{x - 4}" y="{y - 4}" width="{w + 8}" height="{h + 8}" fill="none" stroke="{ACCENT}" stroke-width="8"/>'
        for x, y, w, h in rects))


def placeholder(title, hint, colour):
    body = (f'<rect width="1920" height="1080" fill="{colour}"/>'
            f'<rect x="40" y="40" width="1840" height="1000" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="4" stroke-dasharray="24 18"/>'
            f'<g font-family="Segoe UI, Arial, sans-serif" fill="#ffffff" text-anchor="middle">'
            f'<text x="960" y="470" font-size="104" font-weight="700">{title}</text>'
            f'<text x="960" y="590" font-size="44">Not assigned yet. In OBS open the scene</text>'
            f'<text x="960" y="660" font-size="52" font-weight="700" fill="{ACCENT}">{hint}</text>'
            f'<text x="960" y="730" font-size="44">and double-click the device source.</text></g>')
    return svg(1920, 1080, body)


def logo():
    body = (f'<circle cx="256" cy="256" r="236" fill="{BG}" stroke="{ACCENT}" stroke-width="16"/>'
            f'<rect x="232" y="96" width="48" height="230" rx="8" fill="{FG}"/>'
            f'<rect x="166" y="156" width="180" height="48" rx="8" fill="{FG}"/>'
            f'<text x="256" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="700" fill="{ACCENT}" text-anchor="middle">YOUR LOGO</text>')
    return svg(512, 512, body)


GRAPHICS = {
    "backgrounds/bg-starting-soon": background(glow(960, 480, 760) + rings(960, 480)),
    "backgrounds/bg-welcome": background(glow(1500, 260, 700) + lines()),
    "backgrounds/bg-worship": background(rays() + glow(960, 900, 800)),
    "backgrounds/bg-sermon": background(glow(300, 300, 700) + lines()),
    "backgrounds/bg-scripture": background(glow(960, 540, 800) + panel(180, 150, 1560, 780)),
    "backgrounds/bg-intermission": background(glow(960, 540, 640) + rings(960, 540)),
    "announcements/bg-announcements": background(glow(1700, 150, 600) + panel(140, 300, 1640, 640)),
    "announcements/bg-offering": background(glow(960, 200, 700) + panel(360, 400, 1200, 480)),
    "countdowns/bg-closing": background(glow(960, 540, 760) + rings(960, 1080)),
    "lower-thirds/lower-third": lower_third(1250),
    "lower-thirds/lower-third-speaker": lower_third(980),
    "overlays/lyrics-scrim": scrim(),
    "overlays/pip-frame": frame([(1248, 684, 608, 342)]),
    "overlays/split-frame": frame([(40, 270, 900, 506), (980, 270, 900, 506)]),
    "logos/logo": logo(),
    "overlays/placeholder-camera-1": placeholder("CAMERA 1", "[SRC] Camera 1", "#1f3b57"),
    "overlays/placeholder-camera-2": placeholder("CAMERA 2", "[SRC] Camera 2", "#3d2f57"),
    "overlays/placeholder-camera-3": placeholder("CAMERA 3", "[SRC] Camera 3", "#2f5742"),
    "overlays/placeholder-camera-4": placeholder("CAMERA 4", "[SRC] Camera 4", "#574a2f"),
    "overlays/placeholder-presentation": placeholder("PRESENTATION", "[SRC] Presentation", "#572f35"),
}


def find_browser():
    for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe"):
        if Path(p).exists():
            return p
    for name in ("msedge", "chromium", "google-chrome", "chrome"):
        if shutil.which(name):
            return shutil.which(name)
    sys.exit("No Edge/Chrome found for PNG rendering.")


def main():
    browser = find_browser()
    profile = tempfile.mkdtemp(prefix="cc-render-")
    for name, markup in GRAPHICS.items():
        source = ASSETS / f"{name}.svg"
        source.parent.mkdir(parents=True, exist_ok=True)
        source.write_text(markup, encoding="utf-8")
        w, h = (512, 512) if name.startswith("logos/") else (1920, 1080)
        png = source.with_suffix(".png")
        png.unlink(missing_ok=True)
        subprocess.run([browser, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        f"--user-data-dir={profile}", "--default-background-color=00000000",
                        "--force-device-scale-factor=1", f"--window-size={w},{h}",
                        f"--screenshot={png}", source.as_uri()], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
        if not png.exists():
            sys.exit(f"Render failed: {name}")
        print("rendered", name)
    shutil.rmtree(profile, ignore_errors=True)


if __name__ == "__main__":
    main()

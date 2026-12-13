"""Static release checks. Run after scripts/build/site.py.  Add --links to check external URLs."""
import json
import re
import struct
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
errors, checks = [], 0


def check(ok, message):
    global checks
    checks += 1
    if not ok:
        errors.append(message)


def png_size(path):
    head = path.read_bytes()[:24]
    return struct.unpack(">II", head[16:24]) if head[:8] == b"\x89PNG\r\n\x1a\n" else (0, 0)


def collections():
    for meta in sorted((ROOT / "presets").glob("*/package.json")):
        p = json.loads(meta.read_text(encoding="utf-8"))
        folder = meta.parent
        text = (folder / p["collection"]).read_text(encoding="utf-8")
        data = json.loads(text)
        names = [s["name"] for s in data["sources"]]
        check(data["name"] == p["title"], f"{p['id']}: collection name")
        check(len(names) == len(set(names)), f"{p['id']}: duplicate source names")
        scenes = {s["name"]: s for s in data["sources"] if s["id"] == "scene"}
        check(all(n in scenes for n in p["scenes"]), f"{p['id']}: missing scenes")
        check(len(p["scenes"]) >= (9 if p["id"] == "small-church" else 15), f"{p['id']}: too few scenes")
        for s in scenes.values():
            for item in s["settings"].get("items", []):
                check(item["name"] in names, f"{p['id']}: {s['name']} refers to missing {item['name']}")
        prefix = f"C:/ChurchCast/{p['folder']}/"
        for ref in re.findall(r"(?:file:///)?([A-Za-z]:/[^\"?]+)", text):
            if ref.startswith(prefix):
                check((folder / ref[len(prefix):]).exists(), f"{p['id']}: missing asset {ref}")
            else:
                check(ref.startswith("C:/HymnFlow/"), f"{p['id']}: unexpected local path {ref}")
        check(not re.search(r"Users[/\\]|AppData|scratchpad|\"(stream_)?key\"\s*:\s*\"[^\"]+\"|DesktopAudioDevice", text), f"{p['id']}: personal path, key or global device")
        for s in data["sources"]:
            if s["id"] == "dshow_input":
                check(not s["settings"].get("video_device_id"), f"{p['id']}: camera tied to this computer")
            if s["id"] == "window_capture":
                check(not s["settings"].get("window"), f"{p['id']}: window tied to this computer")


def graphics():
    for png in list((ROOT / "assets").rglob("*.png")) + list((ROOT / "presets").rglob("*.png")):
        want = (512, 512) if png.name == "logo.png" else (1920, 1080)
        check(png_size(png) == want, f"{png.relative_to(ROOT)}: {png_size(png)} != {want}")


def profiles():
    found = list((ROOT / "presets" / "profiles").glob("*/basic.ini"))
    check(len(found) == 3, "three profiles expected")
    for ini in found:
        enc = json.loads((ini.parent / "streamEncoder.json").read_text(encoding="utf-8"))
        check(enc["keyint_sec"] == 2 and enc["rate_control"] == "CBR", f"{ini.parent.name}: encoder")
        check(not (ini.parent / "service.json").exists(), f"{ini.parent.name}: contains service.json")


def zips():
    found = list((ROOT / "dist").glob("*.zip"))
    check(len(found) == 4, f"expected 4 zips, found {len(found)}")
    for path in found:
        with zipfile.ZipFile(path) as z:
            check(z.testzip() is None, f"{path.name}: corrupt")
            names = z.namelist()
            check(len({n.split('/')[0] for n in names}) == 1, f"{path.name}: needs one root folder")
            check(not any(n.endswith(("service.json", ".local.json", ".exe", ".dll")) for n in names), f"{path.name}: forbidden file")
            if "Graphics" not in path.name:
                for n in names:
                    if n.endswith((".ps1", ".bat")):
                        check(z.read(n).isascii(), f"{path.name}: {n} must be plain ASCII (Windows PowerShell 5.1 reads scripts without a BOM as ANSI)")
                for need in ("README.txt", "manifest.json", "tools/Fix-Paths.ps1", "tools/Setup-ChurchCast.ps1", "Install-ChurchCast.bat", "guides/operations-manual.html"):
                    check(any(n.endswith("/" + need) for n in names), f"{path.name}: missing {need}")


def links():
    pages = list((ROOT / "site").glob("*.html")) + list((ROOT / "site" / "packages").glob("*/guides/*.html"))
    check(bool(pages), "site not built")
    external = set()
    for page in pages:
        text = page.read_text(encoding="utf-8")
        for url in re.findall(r'(?:href|src)="([^"]+)"', text):
            if url.startswith("http"):
                external.add(url)
                continue
            target, _, anchor = url.partition("#")
            dest = (page.parent / unquote(target)) if target else page
            if not check_exists(dest, page, url):
                continue
            if anchor and dest.suffix == ".html":
                check(f'id="{anchor}"' in dest.read_text(encoding="utf-8"), f"{page.name}: missing anchor {url}")
    if "--links" in sys.argv:
        for url in sorted(external):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 link-check"})
                with urllib.request.urlopen(req, timeout=25) as r:
                    check(r.status < 400, f"{url}: {r.status}")
                print("ok  ", url)
            except urllib.error.HTTPError as e:
                print(e.code, " ", url)
                check(e.code in (400, 403, 429, 999), f"{url}: HTTP {e.code}")
            except Exception as e:
                print("ERR ", url, e)
                check(False, f"{url}: {e}")


def check_exists(dest, page, url):
    check(dest.exists(), f"{page.relative_to(ROOT)}: broken link {url}")
    return dest.exists()


for step in (collections, graphics, profiles, zips, links):
    step()
for e in errors:
    print("FAIL", e)
print(f"{checks} checks, {len(errors)} failures")
sys.exit(1 if errors else 0)

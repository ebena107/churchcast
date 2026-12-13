"""Build the CHURCHCAST website (site/) and download packages (dist/).

    pip install -r requirements.txt
    python scripts/build/site.py
"""
import hashlib
import html
import json
import re
import shutil
import sys
import zipfile
from datetime import date
from pathlib import Path

from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parents[2]
SITE, DIST, DOCS = ROOT / "site", ROOT / "dist", ROOT / "docs"
PROJECT = json.loads((ROOT / "project.json").read_text(encoding="utf-8"))
VERSION, UPDATED, OBS = PROJECT["version"], PROJECT["updated"], PROJECT["obsTested"]
REPO = PROJECT.get("repository", "")
MD = MarkdownIt("commonmark", {"html": True}).enable("table")

NAV = [("index", "Home"), ("getting-started", "Getting Started"), ("wizard", "Setup Wizard"),
       ("installation", "OBS Installation"), ("plugins", "Plugins"), ("scene-templates", "Scene Templates"),
       ("graphics", "Graphics & Overlays"), ("hymnflow", "HymnFlow"), ("audio-video", "Audio & Video"),
       ("streaming", "Streaming Platforms"), ("tutorials", "Tutorials"), ("troubleshooting", "Troubleshooting"),
       ("downloads", "Downloads"), ("contribute", "Contribute")]

DESCRIPTIONS = {
    "small-church": ("Small Church", "One camera, one audio input, one presentation computer.", "Release candidate"),
    "standard-church": ("Standard Church", "Two or three cameras, external mixer, separate presentation.", "Preview"),
    "advanced-church": ("Advanced Church", "Four cameras, split screen, intermission, manual scripture.", "Preview"),
}


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def render(markdown):
    body = MD.render(markdown)
    return re.sub(r"<h([23])>(.*?)</h\1>",
                  lambda m: f'<h{m[1]} id="{slug(re.sub("<.*?>", "", m[2]))}">{m[2]}</h{m[1]}>', body)


def page(name, title, body, scripts=""):
    nav = "".join(f'<a href="{n}.html"{" aria-current=page" if n == name else ""}>{html.escape(t)}</a>' for n, t in NAV)
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · CHURCHCAST</title><link rel="stylesheet" href="style.css">
<meta name="description" content="CHURCHCAST: the open-source church media and livestreaming toolkit."></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="index.html"><span class="dot"></span>CHURCHCAST</a>
<input id="q" type="search" placeholder="Search guides and troubleshooting" aria-label="Search">
<button id="menu" aria-expanded="false" aria-controls="nav">Menu</button></header>
<div id="results" role="region" aria-live="polite"></div>
<nav id="nav" aria-label="Main">{nav}</nav>
<main id="main" class="{name}">{body}</main>
<footer>CHURCHCAST {VERSION} · Professional Church Streaming, Made Simple. · Code MIT, graphics CC0, docs CC BY 4.0 ·
Not affiliated with the OBS Project.</footer>
<script src="search-index.js"></script><script src="site.js"></script>{scripts}</body></html>
"""


def guide_page(title, markdown):
    css = (ROOT / "website" / "style.css").read_text(encoding="utf-8")
    body = render(markdown)
    body = re.sub(r'href="([\w-]+)\.html(#[\w-]+)?"', lambda m: f'href="{m[1]}.html{m[2] or ""}"', body)
    # Pages that exist only on the website become plain text in the offline guides.
    body = re.sub(r'<a [^>]*href="([\w-]+)\.html(?:#[\w-]+)?"[^>]*>(.*?)</a>',
                  lambda m: m[0] if m[1] in PACKAGED else m[2], body)
    return f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title><style>{css}</style></head><body><main>{body}</main></body></html>'


PACKAGED = ["operations-manual", "installation", "obs-from-zero", "hymnflow", "audio-video", "streaming",
            "troubleshooting", "plugins", "graphics", "scene-templates", "compatibility"]


def plugins_md():
    plugins = json.loads((ROOT / "integrations" / "plugins.json").read_text(encoding="utf-8"))
    out = ["# Plugin Directory", "",
           "**CHURCHCAST packages need no third-party plugins.** Add one only when you need what it does. "
           f"Release versions were read from the official repositories on {UPDATED}; optional plugins were not "
           "installed or tested by CHURCHCAST. Nothing here is redistributed.", ""]
    for p in plugins:
        out += [f"## {p['name']}", f"**{p['level']}** · {p['purpose']}", "", "| | |", "|---|---|",
                f"| Version | {p['version']} ({p['released']}) |", f"| Official repository | <{p['repo']}> |",
                f"| Download | <{p['download']}> |", f"| Systems | {p['os']} (per project releases) |",
                f"| Install | {p['install']} |", f"| Depends on | {p['deps']} |", f"| Configure | {p['config']} |",
                f"| Limitations | {p['limits']} |", f"| Maintenance | {p['status']} |", ""]
    return "\n".join(out)


def packages():
    return [json.loads((ROOT / "presets" / i / "package.json").read_text(encoding="utf-8")) for i in DESCRIPTIONS]


def templates_md(only=None):
    out = ["# Scene Templates", "",
           f"Pictures below are real programme output captured from OBS {OBS}. Blue, purple, green and red panels are "
           "placeholders that your cameras and presentation replace. HymnFlow layers are empty until HymnFlow shows something.", ""]
    for p in packages():
        if only and p["id"] != only:
            continue
        title, desc, status = DESCRIPTIONS[p["id"]]
        out += [f"## {title} Church", f"**{status}** · {desc}", "", f"[Download](downloads.html) · {len(p['scenes'])} scenes", "",
                '<div class="shots">']
        for i, name in enumerate(p["scenes"], 1):
            out.append(f'<figure><img loading="lazy" src="images/{p["id"]}-{i:02d}.jpg" alt="{html.escape(name)} scene"><figcaption>{html.escape(name)}</figcaption></figure>')
        out += ["</div>", ""]
    out += ["## Device scenes", "Scenes beginning `[SRC]` hold your cameras, presentation window and church audio. "
            "Assign each device there once. Never switch to them during a service.", "",
            "## Optional extras", "Remote control: HymnFlow phone remote and OBS WebSocket. Animated lower thirds and "
            "automation: see [Plugins](plugins.html). These are not preconfigured."]
    return "\n".join(out)


def package_readme(p):
    title, desc, status = DESCRIPTIONS[p["id"]]
    return f"""{p['title']}  v{VERSION}  ({status})
{desc}

REQUIRES  Windows 10/11, OBS Studio {OBS} (tested version). HymnFlow 2.12.0+ for lyrics and scripture.
          No third-party OBS plugins.

INSTALL
 1. Put this folder at C:\\ChurchCast\\{p['folder']}  (other places work too).
 2. HymnFlow: extract its ZIP to C:\\ and rename the folder to HymnFlow
    (https://github.com/ebena107/HymnFlow/releases/latest)
 3. Close OBS, then double-click Install-ChurchCast.bat. It asks before each change.
    Add -DryRun to preview, -Undo to remove what it added.
    Prefer by hand?  OBS > Scene Collection > Import > {p['collection']}
    and OBS > Profile > Import > one folder inside profiles\\ , then select both.
    (Folder elsewhere, by hand: run tools\\Fix-Paths.bat and import the .local.json it makes.)
 4. Open OBS, then assign devices once, in the scenes starting with [SRC].
 5. Open guides\\operations-manual.html and follow it.

NOT TESTED  Clean-PC installation, real cameras and mixers, live streaming. See guides\\compatibility.html.
LICENCE     Scene collection and graphics: CC0 1.0. Scripts: MIT. Guides: CC BY 4.0.
"""


def build_packages():
    DIST.mkdir(exist_ok=True)
    for old in DIST.glob("*"):
        old.unlink()
    manifests = []
    profiles = json.loads((ROOT / "presets" / "profiles" / "profiles.json").read_text(encoding="utf-8"))
    for p in packages():
        title, desc, status = DESCRIPTIONS[p["id"]]
        stage = SITE / "packages" / p["id"]
        shutil.copytree(ROOT / "presets" / p["id"], stage, ignore=shutil.ignore_patterns("package.json", "*.local.json"))
        for prof in profiles:
            shutil.copytree(ROOT / "presets" / "profiles" / prof["folder"], stage / "profiles" / prof["folder"],
                            ignore=shutil.ignore_patterns("service.json"))
        shutil.copytree(ROOT / "presets" / "common" / "tools", stage / "tools")
        shutil.copy(ROOT / "presets" / "common" / "Install-ChurchCast.bat", stage / "Install-ChurchCast.bat")
        for bat in stage.rglob("*.bat"):  # cmd.exe expects Windows line endings
            lf, crlf = bytes([10]), bytes([13, 10])
            bat.write_bytes(bat.read_bytes().replace(crlf, lf).replace(lf, crlf))
        (stage / "guides" / "images").mkdir(parents=True)
        for g in PACKAGED:
            markdown = templates_md(p["id"]) if g == "scene-templates" else source_markdown(g)
            (stage / "guides" / f"{g}.html").write_text(guide_page(g, markdown), encoding="utf-8")
        for img in [*(SITE / "images").glob(f"{p['id']}-*.jpg"), *(SITE / "images").glob("hymnflow-*.jpg")]:
            shutil.copy(img, stage / "guides" / "images")
        (stage / "README.txt").write_text(package_readme(p), encoding="utf-8", newline="\r\n")
        shutil.copy(ROOT / "LICENSE", stage / "LICENSE.txt")
        shutil.copy(ROOT / "LICENSE-ASSETS.md", stage / "LICENSE-ASSETS.txt")
        manifest = {"id": p["id"], "name": p["title"], "description": desc, "status": status, "version": VERSION,
                    "obs": OBS, "os": "Windows 10/11", "dependencies": "OBS Studio; HymnFlow 2.12.0+ for lyrics",
                    "licence": "CC0 1.0 (collection, graphics), MIT (scripts), CC BY 4.0 (guides)",
                    "updated": UPDATED, "scenes": len(p["scenes"]), "cameras": p["cameras"]}
        (stage / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        files = sorted(f.relative_to(stage).as_posix() for f in stage.rglob("*") if f.is_file())
        name = f"{p['folder']}-v{VERSION}.zip"
        zip_dir(DIST / name, [(stage / f, f"{p['folder']}/{f}") for f in files])
        manifests.append({**manifest, "folder": p["folder"], "collection": p["collection"], "files": files,
                          "zip": name, "size": (DIST / name).stat().st_size})
    name = f"ChurchCast-Graphics-v{VERSION}.zip"
    assets = sorted(f for f in (ROOT / "assets").rglob("*") if f.is_file())
    zip_dir(DIST / name, [(f, "ChurchCast-Graphics/" + f.relative_to(ROOT / "assets").as_posix()) for f in assets]
            + [(ROOT / "LICENSE-ASSETS.md", "ChurchCast-Graphics/LICENSE-ASSETS.txt")])
    graphics = {"name": "ChurchCast Graphics and Overlays", "description": "SVG sources and PNG exports.", "status": "Release candidate",
                "version": VERSION, "obs": "any", "os": "any", "dependencies": "none", "licence": "CC0 1.0", "updated": UPDATED,
                "zip": name, "size": (DIST / name).stat().st_size}
    sums = "".join(f"{hashlib.sha256(z.read_bytes()).hexdigest()}  {z.name}\n" for z in sorted(DIST.glob("*.zip")))
    (DIST / "SHA256SUMS.txt").write_text(sums, encoding="utf-8", newline="\n")
    shutil.copytree(DIST, SITE / "downloads")
    return manifests, graphics, profiles


def zip_dir(target, entries):
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as z:
        for source, arc in entries:
            z.write(source, arc)


def downloads_md(manifests, graphics):
    out = ["# Download Centre", "",
           "Original CHURCHCAST resources. Release copies are meant to be published through GitHub Releases"
           + (f": [{REPO}/releases]({REPO}/releases)." if REPO else "; the repository has not been published yet."),
           "Extract packages to `C:\\ChurchCast`, then follow [the manual](operations-manual.html).", ""]
    for m in manifests + [graphics]:
        out += [f"## {m['name']}", m["description"], "", "| | |", "|---|---|", f"| Status | {m['status']} |",
                f"| Version | {m['version']} |", f"| File size | {m['size'] / 1048576:.1f} MB |", f"| OBS version | {m['obs']} |",
                f"| Operating system | {m['os']} |", f"| Dependencies | {m['dependencies']} |", f"| Licence | {m['licence']} |",
                f"| Last updated | {m['updated']} |", "", f'<a class="button" href="downloads/{m["zip"]}">Download {m["zip"]}</a>', ""]
    out += ["[Checksums (SHA-256)](downloads/SHA256SUMS.txt)", "", "## Other resources",
            "- [HymnFlow, official releases](https://github.com/ebena107/HymnFlow/releases/latest)",
            "- [OBS Studio, official download](https://obsproject.com/download)",
            "- [Plugin directory](plugins.html) · [Streaming profiles](streaming.html) · [Audio](audio-video.html)",
            "- [Installation manual](operations-manual.html) · [Troubleshooting](troubleshooting.html)"]
    return "\n".join(out)


GENERATED = {}


def source_markdown(name):
    if name in GENERATED:
        return GENERATED[name]
    return (DOCS / f"{name}.md").read_text(encoding="utf-8")


def main():
    shutil.rmtree(SITE, ignore_errors=True)
    SITE.mkdir()
    for f in (ROOT / "website").iterdir():
        shutil.copy(f, SITE / f.name)
    shutil.copytree(DOCS / "images", SITE / "images")
    shutil.copytree(ROOT / "setup-wizard", SITE / "wizard")
    GENERATED["plugins"] = plugins_md()
    GENERATED["scene-templates"] = templates_md()
    GENERATED["wizard"] = ("# Setup Wizard\n\nAnswer a few questions. The wizard recommends a package and builds a ZIP "
                           "with your church name, colour and settings. Everything runs in your browser; nothing is uploaded.\n\n"
                           '<div id="wizard"><noscript>The wizard needs JavaScript. Use the Downloads page instead.</noscript></div>\n')
    manifests, graphics, profiles = build_packages_with_downloads()
    plugins = json.loads((ROOT / "integrations" / "plugins.json").read_text(encoding="utf-8"))
    brand = json.loads((ROOT / "assets" / "brand.json").read_text(encoding="utf-8"))
    svgs = {f.stem + ".png": f.read_text(encoding="utf-8") for f in (ROOT / "assets").rglob("*.svg")}
    data = {"version": VERSION, "obs": OBS, "updated": UPDATED, "packages": manifests, "profiles": profiles,
            "plugins": plugins, "brand": brand, "svgs": svgs}
    (SITE / "wizard-data.js").write_text("window.CC_DATA = " + json.dumps(data) + ";\n", encoding="utf-8")

    names = [n for n, _ in NAV] + ["operations-manual", "obs-from-zero", "architecture", "compatibility", "releasing"]
    index = []
    for name in names:
        md = source_markdown(name)
        title = next((t for n, t in NAV if n == name), None) or md.splitlines()[0].lstrip("# ")
        scripts = ""
        if name == "wizard":
            scripts = ('<script src="wizard-data.js"></script><script src="wizard/logic.js"></script>'
                       '<script src="wizard/zip.js"></script><script src="wizard/wizard.js"></script>')
        (SITE / f"{name}.html").write_text(page(name, title, render(md), scripts), encoding="utf-8")
        if name == "index":
            continue
        for chunk in re.split(r"(?m)^(?=## )", md):
            heading = chunk.splitlines()[0].lstrip("# ") if chunk.strip() else title
            anchor = "#" + slug(heading) if chunk.startswith("## ") else ""
            text = re.sub(r"<[^>]*>|[#*`|\[\]]|\(https?:[^)]*\)", " ", chunk)
            index.append({"u": f"{name}.html{anchor}", "t": f"{title}: {heading}" if anchor else title, "x": " ".join(text.split())[:1500]})
    (SITE / "search-index.js").write_text("window.CC_SEARCH = " + json.dumps(index) + ";\n", encoding="utf-8")
    print(f"site: {len(names)} pages; dist: " + ", ".join(sorted(z.name for z in DIST.glob('*.zip'))))


def build_packages_with_downloads():
    """Packages first, then the download page (it needs their sizes)."""
    GENERATED["downloads"] = "# Download Centre\n"
    manifests, graphics, profiles = build_packages()
    GENERATED["downloads"] = downloads_md(manifests, graphics)
    return manifests, graphics, profiles


if __name__ == "__main__":
    sys.exit(main())

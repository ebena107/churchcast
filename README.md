# CHURCHCAST

**Professional Church Streaming, Made Simple.** An open-source toolkit that gets a volunteer from a fresh Windows PC to a church livestream with OBS Studio.

![Starting Soon scene](docs/images/small-church-01.jpg)

## What is in it

| | |
|---|---|
| OBS packages | Small (10 scenes, release candidate), Standard (15, preview), Advanced (20, preview) |
| Streaming profiles | 480p, 720p and 1080p; no stream keys |
| Graphics | original SVG + PNG, CC0 |
| Setup Wizard | browser-based; builds a customised ZIP |
| HymnFlow | hymns and scripture preconfigured |
| Guides | beginner tutorial, operations manual, troubleshooting, plugin directory |

## For churches

Download a package from the releases, extract to `C:\ChurchCast`, and follow `guides\operations-manual.html`.

## Status

Version 0.1.0, a pre-release. Verified in an isolated OBS 33.0.3 on Windows 11. **Not yet tested** on a clean PC, with real cameras or mixers, or live to a platform. See [the test report](docs/compatibility.md).

## For developers

```powershell
pip install -r requirements.txt
```
```powershell
python scripts/build/site.py
```
```powershell
python scripts/validation/validate.py
```
```powershell
python -m http.server 8080 --directory site
```

Graphics: `python scripts/build/graphics.py` (needs Edge or Chrome). Scene collections are built by driving a **throwaway portable OBS** (never your service OBS): see `scripts/build/build-obs.mjs` (Node 22+).

## Repository layout

```text
assets/        graphics sources and brand colours
docs/          documentation (Markdown)
integrations/  plugin data and HymnFlow notes
presets/       generated OBS collections, profiles, path helper
scripts/       build and validation
setup-wizard/  wizard rules, ZIP writer, UI
tests/         wizard tests
website/       styles and search
site/, dist/   build output (not committed)
```

See [architecture and roadmap](docs/architecture.md), [contributing](CONTRIBUTING.md) and [licences](LICENSE-ASSETS.md). CHURCHCAST is not affiliated with the OBS Project.

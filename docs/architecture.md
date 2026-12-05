# Architecture and Roadmap

## Six pillars and where they live

| Pillar | Location |
|---|---|
| Installation and setup | `docs/installation.md`, `docs/obs-from-zero.md` |
| Importable packages | `scripts/build/spec.mjs` generates `presets/` |
| Setup Wizard | `setup-wizard/` |
| HymnFlow | `docs/hymnflow.md` |
| Plugins | `integrations/plugins.json` |
| Community and downloads | `scripts/build/site.py`, `package.py`, `.github/` |

## Build flow

```text
assets/brand.json -> graphics.py -> assets/*.svg, *.png
spec.mjs -> build-obs.mjs (drives a throwaway portable OBS) -> presets/<id>/
profiles.py -> presets/profiles/
package.py -> dist/*.zip + site/packages/ (file lists for the wizard)
site.py -> site/ (static website)
validate.py, verify-obs.mjs -> checks
```

## Package design

Each ZIP contains one scene collection, `media/`, `profiles/`, `guides/`, `tools/` (path helper), `README.txt` and `manifest.json`. Devices are assigned once in `[SRC]` scenes that other scenes nest. Text is stored in OBS text sources so branding needs no graphics program. Default location is `C:\ChurchCast\<package>`.

## Setup Wizard design

A static page with no server and no tracking. `logic.js` turns answers into a recommendation; `wizard.js` fetches package files, edits the collection (names, noise suppression, countdown), repaints graphics on a canvas, adds a `SETUP-PLAN.md` and writes the ZIP in the browser.

## Why the site does not use MkDocs Material

The suggested theme has entered its end-of-life period ([announcement](https://github.com/squidfunk/mkdocs-material/issues/8523)). Documentation stays plain Markdown and is built by a small script using `markdown-it-py`, so it can move to Zensical or another generator later.

## Future native Windows assistant (not started)

Detect OBS and version, check HymnFlow, download release assets with checksum verification, extract, rewrite paths, guide the manual import, validate media and produce a report. It must ask before every change, never edit OBS configuration silently, back up first, and label each step as automatic or manual.

## Roadmap

| Phase | Status in 0.1.0 |
|---|---|
| 1 Foundation | done; repository on GitHub |
| 2 Small Church package | built and verified in OBS 33.0.3; clean-PC and real-hardware test outstanding |
| 3 Standard and Advanced | preview packages built; optional automation not configured |
| 4 Setup Wizard | first version |
| 5 Integration and automation | not started |
| 6 Community release | templates and docs ready; screenshots and community workflow outstanding |

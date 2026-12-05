# Graphics and Overlays

Original CHURCHCAST artwork, released under CC0 1.0. Full-screen graphics are 1920 x 1080 with SVG source and PNG export.

| Folder in `assets` | Contents |
|---|---|
| `backgrounds` | starting soon, welcome, worship, sermon, scripture, intermission |
| `announcements` | announcements, offering |
| `countdowns` | closing background, `countdown.html` |
| `lower-thirds` | wide and speaker lower thirds (transparent) |
| `overlays` | lyrics shade, picture-in-picture and split frames, device placeholders |
| `logos` | logo placeholder (512 x 512, transparent) |

## Branding without a graphics program

| Change | How |
|---|---|
| Church name, service title, pastor name and role | double-click the `TXT` source in OBS |
| Scripture reference and text (manual) | `TXT Scripture Reference`, `TXT Scripture Text` |
| Contact information | `TXT Contact` |
| Logo | replace `media\logo.png` with your square PNG, restart OBS |
| Colours | the [Setup Wizard](wizard.html) repaints the graphics with your accent colour |
| Countdown | `Countdown Timer` URL: `?minutes=10` or `?until=09:00` |

## Editing the artwork

Open an `.svg` in [Inkscape](https://inkscape.org), edit, export a PNG with the same name and size into the package `media` folder. Developers: edit `assets/brand.json` and run `python scripts/build/graphics.py`.

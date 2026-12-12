# HymnFlow Worship Integration

[HymnFlow](https://github.com/ebena107/HymnFlow) is a free, open-source browser-based hymn and scripture display for OBS, by the Gloryland Baptist Church, Owode-Ede media team. It is a separate project: CHURCHCAST links to it and does not redistribute it.

## Verified facts

| Fact | Detail |
|---|---|
| Version | 2.12.0, released 2026-12-04 |
| Download | [Latest release](https://github.com/ebena107/HymnFlow/releases/latest): `lite` (start here, includes KJV), `full`, `data`, `plugin` |
| Requirements | OBS 28 or newer (27 works without global hotkeys). No server, Node.js or installer |
| Method | A **custom browser dock** controls, a **Browser Source** displays. Both from the same folder |
| Licence | GPL. Releases up to 2.12.0 under GPL-2.0; later source is GPL-3.0-or-later |
| Tested by CHURCHCAST | Windows 11, OBS 33.0.3, HymnFlow 2.12.0 lite: a hymn verse and a KJV passage displayed in ChurchCast scenes |
| Not tested | Phone remote on a real phone, pressing real keys bound in OBS Settings > Hotkeys, macOS, Linux |

## What it looks like

Captured from OBS 33.0.3 with HymnFlow 2.12.0 (blue area is the unassigned camera):

![Hymn lyrics over camera](images/hymnflow-lyrics.jpg)

![Bible verse over camera](images/hymnflow-scripture.jpg)

## Install

1. Download `hymnflow-v2.12.0-lite.zip` (or newer).
2. Right-click the ZIP > **Extract All...** and set the destination to `C:\` (delete the folder name Windows suggests). The ZIP contains one folder, so you get `C:\hymnflow-v2.12.0-lite`.
3. Rename that folder to `HymnFlow`. Check that `C:\HymnFlow\obs-overlay\index.html` exists; if you see an extra `hymnflow-v2.12.0-lite` folder inside, move its contents up one level.
4. The setup assistant (`Install-ChurchCast.bat`) can fix an extra folder level and add the dock for you.
5. Using another folder? Run `tools\Fix-Paths.bat -HymnFlowFolder "D:\Your\HymnFlow"` from your package.

## Add the control dock (manual, once)

1. OBS > **Docks > Custom Browser Docks...**
2. Dock Name: `HymnFlow Control`
3. URL: `file:///C:/HymnFlow/obs-dock/index.html`
4. **Apply**, then drag the dock where you want it.

## Browser sources (already in the package)

| Source | URL | Size |
|---|---|---|
| `HymnFlow Lyrics` | `file:///C:/HymnFlow/obs-overlay/index.html` | 1920 x 1080 |
| `HymnFlow Scripture` | `file:///C:/HymnFlow/obs-overlay/scripture.html` | 1920 x 1080 |

*Shutdown source when not visible* and *Refresh browser when scene becomes active* are on, as HymnFlow recommends. The background is transparent; no custom CSS is needed. Fonts, size, colours, position and background are set in the dock's **Style** tab.

Bible verses appear on the lyrics overlay by default. For an independent verse layer choose **Style > Scripture Display > Show scripture on > Separate scripture overlay**.

## Hymns and copyright

HymnFlow ships a few public-domain samples and no hymn collections. Import your own on the **Library** tab and read [content licensing](https://github.com/ebena107/HymnFlow/blob/master/doc/CONTENT_LICENSING.md). Streaming copyrighted lyrics usually needs a streaming licence (for example CCLI or OneLicense).

## Worship workflow

1. Start OBS; check the HymnFlow dock is open.
2. **Library** tab: click the hymn, or load a service on the **Service** tab.
3. In OBS show `07 Hymn and Lyrics` (Standard: `08 Worship Lyrics`).
4. **Live** tab: switch the display on (`Space` while the dock has focus).
5. `→` / `←` change verse; `C` shows the chorus.
6. Press `B` to blank, and switch to the preaching or announcement scene when needed.
7. Return to the lyrics scene when singing resumes.
8. Emergency: `X` clears, `Z` restores.

## Sample Sunday service (Small Church)

| Order | OBS scene | HymnFlow | Operator cue |
|---|---|---|---|
| Countdown | `01 Starting Soon` | none | Start stream 5-10 minutes early |
| Welcome | `02 Welcome` | none | Host appears |
| Praise and worship | `07 Hymn and Lyrics` | load, display | `03 Live Worship` for spontaneous singing |
| Hymn | `07 Hymn and Lyrics` | `→` per verse | Advance as the last line begins |
| Bible reading | `06 Bible Scripture` | Quick Scripture, Look up, Display | `→` for the next verse |
| Sermon | `04 Live Preaching` | Blank | Speaker name set beforehand |
| Offering | `09 Offering` | none | Giving details checked twice |
| Announcements | `08 Announcements` | none | Text edited before service |
| Closing | `10 Closing Thank You` | Clear | Wait 30 seconds, stop stream |

## Not using HymnFlow?

Capture PowerPoint or another program in `[SRC] Presentation` and use the full-screen presentation scene. The Advanced package has `13 Scripture Full Screen (manual)` with editable text.

## Showing verses on a separate layer

In the HymnFlow dock you can set **Scripture target** to **Separate scripture overlay**. Then a verse is drawn by its own browser source (`scripture.html`) and can appear while lyrics stay on screen.

Both layers default to the bottom of the picture, so a verse and a lyric line then **overlap**. Set the scripture **Layer position** to **Top** (or Middle) in the dock before using this mode. Tested with HymnFlow 2.12.0: a verse at the top and lyrics at the bottom showed together, and **Hide scripture** removed only the verse.

## Hotkeys and stage view: what was checked

Tested with HymnFlow 2.12.0 and OBS 33.0.3 (2026-12-12):

- **Set up hotkeys** created the *HymnFlow Hotkeys* scene with 11 hidden sources. Switching each one on made the dock act (next and previous verse, next line, blank, restore, emergency clear, toggle display) and reset it afterwards. The service-item actions ran without error; **Show Chorus** was not checked on a song that has a chorus.
- **Stage view** (served over `http://`) asked for the OBS password, then showed the current and next verse, followed the dock (Next Verse moved it on), and showed a message and a countdown sent from the dock.

Not checked: pressing a physical key bound in OBS **Settings > Hotkeys**, and the phone remote on a real phone. After binding keys, press one with the dock unfocused to confirm it works at your church.


# Compatibility and Test Report

First checked 2026-12-05; last updated 2026-12-13.

## Software matrix

| Software | Version | ChurchCast status |
|---|---|---|
| OBS Studio | 33.0.3 | packages built and verified on Windows 11 |
| obs-websocket (built in) | 5.7.6 | used by the build and test scripts |
| HymnFlow | 2.12.0 | hymn and KJV scripture display verified |
| Optional plugins | see [Plugins](plugins.html) | release versions checked; not installed or tested |
| Windows 10 | | not tested |
| macOS, Linux | | packages not supported in this release |

## Verified

Method: an isolated portable copy of OBS 33.0.3 without third-party plugins, on one Windows 11 computer.

- Three collections loaded; every scene present with the expected number of sources and rendered.
- No global audio devices; four audio filters; Cut, Fade, Fade to Black and Slide transitions.
- `Fix-Paths.ps1` rewrote paths, including a folder name with a space.
- Three profiles loaded and recorded; OBS log showed CBR, 1500 / 4000 / 6000 kbps and a keyframe every 60 frames at 30 fps.
- HymnFlow dock drove the lyrics browser source.
- Setup assistant details prompts (2026-12-13): church name, text, countdown, accent colour, noise filter and logo checked in the saved collection on a throwaway settings folder (only the intended values changed), prompts via piped input, dry run writing nothing, a bad colour or missing logo keeping the defaults, and `-Undo` removing the converted logo. The edited collection was not opened in OBS and the background pictures keep their gold.
- Setup assistant (2026-12-12): see the Installation page. Tested only against throwaway OBS settings folders, never on a church PC.
- Wizard end to end (2026-12-12): the real wizard page, run in headless Edge with a non-square custom logo, a green accent, a church name and a 7-minute countdown, built a ZIP that loaded in a fresh isolated OBS with all of those applied. A dark accent was hard to read, so the wizard now warns about it. The wizard ZIP is stored uncompressed (about 15 MB for Small Church).
- HymnFlow hotkey scene and stage view (2026-12-12): see the end of the HymnFlow page. Physical key presses and the phone remote were not tested.
- Re-test (2026-12-12): the released Standard and Advanced ZIPs also loaded with 0 failures (all scenes, items, filters, transitions). HymnFlow's separate scripture overlay was tested in Small Church.
- Re-test (2026-12-12): the released Small Church ZIP, extracted to `C:\ChurchCast`, loaded in a fresh isolated OBS with HymnFlow in `C:\HymnFlow`: 10 scenes, no missing files, countdown running, lyrics source loaded from the default path.
- Real OBS 33.0.3 on Windows 11 (2026-12-13), the everyday installation of one church computer, without touching its existing profiles or collections: **Profile > Import** (folder `ChurchCast-Standard-Broadband`) and **Scene Collection > Import** (`ChurchCast-Small-Church.json`, detected as OBS Studio) both worked by hand. Selecting them showed the countdown ticking, 10 scenes, **Check for Missing Files** reported none, and the profile stored 1920x1080 at 30 fps with 1280x720 output. Switching back restored the original profile and collection. The package was extracted to `C:\ChurchCast` as the manual says.
- Camera and microphone recording (2026-12-13), real OBS 33.0.3, Windows 11 laptop: in the imported Small Church collection, `[SRC] Camera 1` was set to the built-in laptop camera and `[SRC] Church Audio` to the built-in microphone array. A 4 min 43 s recording with the Standard Broadband profile (CBR 4000 kbps) finished with 8462 frames, 4 lagged frames and none dropped. The file holds H.264 video at 1280x720 and 2-channel 48 kHz AAC audio. The camera picture was almost black (early morning, probably a shutter), so picture quality, audio content and lip sync were **not** judged, and no mixer, capture card or phone camera was involved.
- Setup Wizard in a Chromium-based browser: built a ZIP with valid checksums, customised text, accent colour, countdown and noise suppression. The same customisation applied to the Small Church collection loaded in the test OBS.

## Not verified

- Installation on a clean Windows computer.
- Screenshots of the Import dialogs for the guides.
- Real cameras, capture cards, mixers, audio quality and lip sync.
- Streaming to YouTube, Facebook or any RTMP server.
- Optional plugins and phone cameras.
- Importing a wizard-built ZIP through the Import dialogs (its customised collection was loaded in OBS, and the custom logo and colours appeared).

## Known issues

- Until assigned, the church audio source uses the Windows default input.
- If HymnFlow is missing, lyric layers are simply empty.
- Bible scenes include both HymnFlow overlays; clear a hymn before showing a verse in separate overlay mode.

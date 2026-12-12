# Compatibility and Test Report

Checked 2026-12-05.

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
- Setup assistant (2026-12-12): see the Installation page. Tested only against throwaway OBS settings folders, never on a church PC.
- Wizard end to end (2026-12-12): the real wizard page, run in headless Edge with a non-square custom logo, a green accent, a church name and a 7-minute countdown, built a ZIP that loaded in a fresh isolated OBS with all of those applied. A dark accent was hard to read, so the wizard now warns about it. The wizard ZIP is stored uncompressed (about 15 MB for Small Church).
- HymnFlow hotkey scene and stage view (2026-12-12): see the end of the HymnFlow page. Physical key presses and the phone remote were not tested.
- Re-test (2026-12-12): the released Standard and Advanced ZIPs also loaded with 0 failures (all scenes, items, filters, transitions). HymnFlow's separate scripture overlay was tested in Small Church.
- Re-test (2026-12-12): the released Small Church ZIP, extracted to `C:\ChurchCast`, loaded in a fresh isolated OBS with HymnFlow in `C:\HymnFlow`: 10 scenes, no missing files, countdown running, lyrics source loaded from the default path.
- Setup Wizard in a Chromium-based browser: built a ZIP with valid checksums, customised text, accent colour, countdown and noise suppression. The same customisation applied to the Small Church collection loaded in the test OBS.

## Not verified

- Installation on a clean Windows computer.
- The click-through of the **Scene Collection > Import** and **Profile > Import** dialogs (files were placed in the test OBS configuration directly; the test tooling could not control the isolated OBS window).
- Real cameras, capture cards, mixers, audio quality and lip sync.
- Streaming to YouTube, Facebook or any RTMP server.
- Optional plugins and phone cameras.
- Extracting and importing a wizard-built ZIP end to end; custom logo appearance in OBS.

## Known issues

- Until assigned, the church audio source uses the Windows default input.
- If HymnFlow is missing, lyric layers are simply empty.
- Bible scenes include both HymnFlow overlays; clear a hymn before showing a verse in separate overlay mode.

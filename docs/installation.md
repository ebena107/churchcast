# OBS Installation

Download OBS Studio only from **[obsproject.com/download](https://obsproject.com/download)**. CHURCHCAST was built and checked against **OBS 33.0.3**.

## System requirements

| System | Requirement ([OBS](https://obsproject.com/kb/system-requirements)) |
|---|---|
| Windows | Windows 10 or 11, DirectX 10.1 compatible GPU |
| macOS | macOS 13.0 or newer (download page; the older knowledge-base page says 11) |
| Linux | OpenGL 3.3 GPU, X11 or Wayland |

OBS publishes no fixed CPU minimum. CHURCHCAST packages are **Windows only** in this release because they use Windows camera, audio and text sources.

## Install

1. Run the Windows installer and accept the defaults.
2. If the **Auto-Configuration Wizard** appears, choose *Optimize for streaming* or cancel. A CHURCHCAST profile replaces its video and encoder choices.
3. Close OBS before installing any plugin.

## Recommended folders

```text
C:\ChurchCast\                    extracted CHURCHCAST packages
C:\HymnFlow\                      HymnFlow
Videos\Church Recordings\         recordings (Settings > Output > Recording)
```

## The setup assistant

Each package contains `Install-ChurchCast.bat`. Close OBS, double-click it, and answer the questions. It:

- copies the scene collection and the streaming profile you choose into OBS (the same result as **Import**), with file paths pointing at where you really put the package;
- offers to add the HymnFlow control panel as a dock, and offers to fix HymnFlow if it was extracted one folder too deep;
- refuses to run while OBS is open, never uses the internet, never touches stream keys, and leaves anything already in OBS alone unless you add `-Replace` (a backup is made first);
- asks for your details (unless the Setup Wizard already built the package for you): church name, service title, speaker and title, contact line, opening scripture reference, countdown minutes, accent colour, your logo file and noise suppression. Press Enter to keep any value. Your logo is fitted inside a transparent 512x512 square (not stretched) and saved next to the package as `media\logo-custom.png`. The accent colour changes accent-coloured text and lines; the background pictures keep their gold, and the wizard is the place to recolour those. A colour too dark to read is flagged;
- writes a receipt, so `Install-ChurchCast.bat -Undo` removes exactly what it added.

Useful options: `-DryRun` (show, change nothing), `-StreamingProfile limited|standard|high|all`, `-HymnFlowFolder "D:\path"`, `-NoDock`, `-NoCustomise` (skip the questions), and answers on the command line such as `-ChurchName "Grace Chapel" -Accent '#33CC66' -CountdownMinutes 10 -LogoPath "C:\Pictures\logo.png"`. The script is plain text in `tools\Setup-ChurchCast.ps1`; read it first if Windows shows a warning. It runs with Windows PowerShell 5.1, which Windows 10 and 11 include.

It recognises what is already in OBS by name, not by file name (OBS renames imported files, for example `ChurchCast_Small_Church.json`). Tested (2026-12-13) on a real OBS settings folder: it found the existing collection, Standard profile and HymnFlow dock, added only the High Speed profile when asked, and `-Undo` removed exactly that. Tested earlier (2026-12-12) by running it against throwaway OBS settings folders and then opening them in OBS 33.0.3: fresh install, repeat run, `-Replace`, `-Undo`, an existing dock list, a folder name with a space, HymnFlow one folder too deep, and refusing while OBS was open. **Not yet tested on a real church PC.**

## OBS words in plain language

| Term | Meaning |
|---|---|
| Scene | One complete picture, such as *Offering* |
| Source | One ingredient of a scene: camera, image, text, web page |
| Scene collection | A set of scenes. A CHURCHCAST package gives you one |
| Profile | Technical settings: resolution, bitrate, encoder, recording |
| Filter | Processing applied to a source, such as a compressor |
| Transition | How one scene changes to the next |
| Browser Source | A web page shown as a source; HymnFlow uses this |
| Audio device | The input OBS listens to: mixer, interface or microphone |

Next: [OBS Studio from Zero](obs-from-zero.html).

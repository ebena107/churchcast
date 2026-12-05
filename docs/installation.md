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

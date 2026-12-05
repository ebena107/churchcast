# Audio and Video

## Video equipment

| Equipment | Connect | Notes |
|---|---|---|
| USB webcam | USB | Simplest. Choose 1080p or 720p in source properties |
| DSLR / mirrorless | HDMI to capture card to USB | Clean HDMI, auto power off disabled, mains power |
| Camcorder | HDMI or SDI to capture card | Same as above |
| Phone | [DroidCam OBS](plugins.html), or [VDO.Ninja](https://vdo.ninja) in a Browser Source | Mains power, do-not-disturb, strong Wi-Fi. Not tested by CHURCHCAST |
| Several cameras | One capture input each | Spread across USB controllers if devices drop out |

**Assign a camera once:** scene `[SRC] Camera N` > double-click `Video Capture N (assign device)` > **Device**.

Use **30 fps** unless you have a clear reason for 60. In 50 Hz regions (including Nigeria), if lights flicker set the camera anti-flicker or shutter to 50 Hz.

## Audio equipment

| Source | Connection | Noise suppression |
|---|---|---|
| Church mixer | Aux/matrix output to USB audio interface, or the mixer's USB out | **off** |
| USB microphone | USB | **on** |
| Wireless microphones | Into the mixer, then as above | **off** |
| Camera microphone | Arrives with the camera or capture card | last resort |

**Assign audio once:** scene `[SRC] Church Audio` > double-click `Church Audio Input (assign device)`. Until you do, it listens to the Windows default input. Countdown, intermission and closing scenes are deliberately silent.

## Gain staging

1. Set mixer channel gain first.
2. Send a dedicated stream mix (aux); the room mix often sounds thin online.
3. Set interface gain so OBS peaks around **-12 to -6 dB** in loud singing.
4. Use **48 kHz** in OBS, Windows and the interface.

## Filters shipped on the church audio input

| Filter | Default | Starting point |
|---|---|---|
| Noise Suppression (RNNoise) | off | on only for a bare microphone; it damages music |
| Gain | 0 dB | raise only if quiet |
| Compressor | on | 3:1, threshold -18 dB, attack 6 ms, release 60 ms |
| Limiter | on | threshold -3 dB |

No **noise gate** is included: it easily cuts off quiet prayer and preaching.

## Starting set-ups

| Church | Audio | Video |
|---|---|---|
| Small | USB mic or small mixer | one 720p/1080p camera |
| Standard | mixer aux to USB interface | 2-3 cameras |
| Advanced | dedicated broadcast mix | 4+ cameras |

## Sync, monitoring, echo

- **Lip sync / audio delay:** record a clap. If sound leads picture, use **Edit > Advanced Audio Properties > Sync Offset** (often 50-300 ms with capture cards).
- **Monitoring:** headphones only; never into the church speakers.
- **Echo:** usually one sound captured twice. Keep one audio path.
- **Feedback:** never route OBS output back into the channel feeding OBS.

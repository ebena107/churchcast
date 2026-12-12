# Your First Church Livestream: From Zero to Live

Allow two to three hours the first time, on a weekday. Pictures of every scene are on [Scene Templates](scene-templates.html). Click paths are shown as diagrams; screenshots of the OBS dialogs are not yet included.

## 1. Download and install OBS
- **Do / click:** get the installer from [obsproject.com/download](https://obsproject.com/download); accept defaults; Finish.
- **Expect:** OBS opens with an empty scene.
- **Common mistake:** downloading from an advert or mirror.
- **Troubleshooting:** update Windows and graphics drivers.
- **Success:** **Help > About** shows 33.0.3 or later.

## 2. Plugins
- **Do:** nothing yet. The packages work with plain OBS. [Optional plugins](plugins.html) can wait.
- **Expect:** no extra menus.
- **Common mistake:** installing many plugins before the first service.
- **Troubleshooting:** if OBS already has plugins and misbehaves, start in Safe Mode.
- **Success:** you moved to step 3.

## 3. Select the package
- **Do:** run the [Setup Wizard](wizard.html). One camera means *Small Church*.
- **Expect:** a ZIP in Downloads.
- **Common mistake:** choosing a bigger package than your equipment.
- **Troubleshooting:** if the wizard cannot build a ZIP, use [Downloads](downloads.html).
- **Success:** you know your package name.

## 4. Extract the ZIP
```text
Right-click ZIP > Extract All... > destination:  C:\ChurchCast
```
- **Expect:** `C:\ChurchCast\ChurchCast-Small-Church\ChurchCast-Small-Church.json`.
- **Common mistake:** opening files inside the ZIP, or accepting the suggested Downloads folder.
- **Troubleshooting:** extracted elsewhere? Run `Install-ChurchCast.bat` (it fixes the paths itself), or run `tools\Fix-Paths.bat` and import the `.local.json` it creates. The script is short plain text; read it first if Windows warns you.
- **Success:** the file above exists.

## 5. Import the scene collection and profile
**Easiest:** close OBS completely, then double-click `Install-ChurchCast.bat` in the package folder. It asks before each change, adds the scene collection, the streaming profile you pick and the HymnFlow dock, and can undo itself (`Install-ChurchCast.bat -Undo`). Add `-DryRun` to see what it would do first. Then open OBS and go to step 6.

**By hand** (works the same, nothing is installed for you):

```text
Scene Collection > Import > add ChurchCast-Small-Church.json > Import
Scene Collection > ChurchCast Small Church
Profile > Import > select profiles\ChurchCast-Standard-Broadband
Profile > ChurchCast Standard Broadband
```
- **Expect:** numbered scenes, blue CAMERA 1 placeholder, a ticking countdown on the first scene.
- **Common mistake:** importing but not selecting.
- **Troubleshooting:** [Missing media files](troubleshooting.html).
- **Success:** no Missing Files window.

## 6. Connect cameras
```text
Scenes: [SRC] Camera 1 > double-click "Video Capture 1 (assign device)" > Device > OK
```
- **Expect:** your picture covers the placeholder.
- **Common mistake:** adding a new camera to every scene.
- **Troubleshooting:** [OBS cannot detect camera](troubleshooting.html).
- **Success:** the worship scene shows your camera.

## 7. Connect the audio mixer
```text
Mixer AUX OUT -> USB audio interface -> computer
Scenes: [SRC] Church Audio > double-click "Church Audio Input (assign device)" > Device
```
- **Expect:** the meter moves in the worship scene.
- **Common mistake:** leaving it on the laptop microphone. Bare microphone? Right-click source > **Filters** > enable Noise Suppression.
- **Troubleshooting:** [No audio from mixer](troubleshooting.html).
- **Success:** a recording sounds clear in headphones.

## 8. Configure HymnFlow
- **Do / click:** follow [HymnFlow](hymnflow.html): extract the ZIP to `C:\` and rename the folder to `HymnFlow`, then **Docks > Custom Browser Docks**, import hymns.
- **Expect:** the dock lists sample hymns.
- **Common mistake:** an extra folder level (`C:\HymnFlow\hymnflow-v2.12.0-lite\...`), or dock and overlay loaded from different folders.
- **Troubleshooting:** [HymnFlow not displaying lyrics](troubleshooting.html).
- **Success:** a verse appears in the lyrics scene and changes with `→`.

## 9. Bible and presentation sources
- **Bible:** HymnFlow **Live** > Quick Scripture > `John 3:16` > look up > **Display**; show the Bible scene.
- **Slides:** open the presentation, then `[SRC] Presentation` > double-click `Presentation Window (assign window)` > choose it.
- **Expect:** the slide replaces the red placeholder.
- **Common mistake:** minimising the captured window.
- **Troubleshooting:** [Black Display Capture](troubleshooting.html).
- **Success:** the presentation scene shows the slide.

## 10. Add church branding
- **Do / click:** double-click each `TXT` source; replace `media\logo.png`; set countdown in `Countdown Timer` URL.
- **Expect:** shared text updates in every scene.
- **Common mistake:** leaving placeholder giving details.
- **Troubleshooting:** [Broken graphics](troubleshooting.html).
- **Success:** no "Your Church Name" remains.

## 11. Configure YouTube or Facebook
- **Do / click:** [Streaming Platforms](streaming.html); **Settings > Stream**.
- **Expect:** service and key or connected account saved.
- **Common mistake:** waiting until Sunday to enable live streaming.
- **Troubleshooting:** [Connection failure](troubleshooting.html).
- **Success:** a private test connects.

## 12. Test audio and video
- **Do:** record 3 minutes covering speech, singing, hymn, scripture, every scene.
- **Click:** **Start Recording**, then **File > Show Recordings**.
- **Expect:** a playable MKV file.
- **Common mistake:** judging only by the meters.
- **Troubleshooting:** [sync](troubleshooting.html) and [distortion](troubleshooting.html).
- **Success:** clear voice, lips in sync, lyrics readable on a phone.

## 13. Private test stream
- **Do:** private or unlisted, 10 minutes or more, from the venue.
- **Click:** **Start Streaming**; watch the status bar.
- **Expect:** dashboard preview within a minute.
- **Common mistake:** testing from home internet only.
- **Troubleshooting:** [Dropped frames](troubleshooting.html).
- **Success:** under 1% dropped.

## 14. Go live

Checklist, 30 minutes before:

- [ ] Mains power; Windows sleep and notifications off
- [ ] Cable internet; updates and backups paused
- [ ] Correct scene collection and profile
- [ ] Speaker, announcements and giving details updated
- [ ] Hymns loaded in HymnFlow
- [ ] Sound check recorded and heard
- [ ] **Studio Mode** on

- **Do / click:** show the countdown, **Start Recording**, **Start Streaming**, confirm on the platform.
- **Expect:** LIVE on the platform.
- **Common mistake:** pressing Start in OBS but not on a platform that also needs confirmation.
- **Success:** a second device shows the stream.

## 15. End the broadcast safely
1. Closing scene for 30-60 seconds.
2. **Stop Streaming**.
3. End the event on the platform if it does not end itself.
4. **Stop Recording** and check the file plays.
5. Note problems for next week.

- **Common mistake:** closing OBS while recording, or leaving the camera on air.
- **Success:** platform shows the stream ended and the recording plays.

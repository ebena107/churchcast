# Troubleshooting

Use the search box above. For other faults collect the log with **Help > Log Files**.

## OBS cannot detect camera
- **Symptoms:** Empty device list or black picture.
- **Possible causes:** Another app holds the camera; cable; Windows privacy setting.
- **Diagnose:** Open the Windows Camera app; check Privacy & security > Camera.
- **Solution:** Close other video apps, change USB port, reselect the device in [SRC] Camera N. The first entry OBS offers can be a phone-camera app with no phone connected (for example an "Iriun Webcam" or DroidCam entry); choose your real camera by name. A laptop camera with a privacy shutter or in a dark room also looks black.
- **Verify:** Live movement in preview.

## Black Display Capture
- **Symptoms:** Display or window capture is black.
- **Possible causes:** Laptop runs OBS on another GPU; protected content.
- **Diagnose:** Windows Settings > System > Display > Graphics.
- **Solution:** Assign OBS to the other GPU or change Capture Method.
- **Verify:** Moving a window shows in preview.

## No audio from mixer
- **Symptoms:** Meter does not move.
- **Possible causes:** Wrong device; send turned down; muted; scene without audio.
- **Diagnose:** Watch Windows input meter; open a worship scene.
- **Solution:** Assign the interface in [SRC] Church Audio; raise the send.
- **Verify:** 30 second recording has sound.

## Distorted audio
- **Symptoms:** Crackle or harshness.
- **Possible causes:** Input too hot; wrong input type; sample rate mismatch.
- **Diagnose:** Meter stays red.
- **Solution:** Lower the send, use line input or pad, set 48 kHz.
- **Verify:** Loud singing plays back clean.

## Audio and video out of sync
- **Symptoms:** Lips do not match.
- **Possible causes:** Capture card delay.
- **Diagnose:** Record a clap.
- **Solution:** Edit > Advanced Audio Properties > Sync Offset.
- **Verify:** A second clap lines up.

## Dropped frames
- **Symptoms:** Stream stutters.
- **Possible causes:** Slow or unstable upload.
- **Diagnose:** View > Stats: Dropped Frames (Network).
- **Solution:** Lower profile, use cable, stop uploads.
- **Verify:** Under 1% over 10 minutes.

## High CPU or GPU usage
- **Symptoms:** Encoding overloaded warning.
- **Possible causes:** x264 on weak CPU; too many sources.
- **Diagnose:** View > Stats and Task Manager.
- **Solution:** Hardware encoder, lower profile, close programs.
- **Verify:** Lagged and skipped frames stop rising.

## Streaming connection failure
- **Symptoms:** Failed to connect.
- **Possible causes:** Wrong key or server; account not enabled; firewall.
- **Diagnose:** Compare key; check platform dashboard.
- **Solution:** Paste again, use RTMPS, wait for activation.
- **Verify:** Dashboard shows preview.

## Browser Source not loading
- **Symptoms:** Blank countdown or overlay.
- **Possible causes:** Wrong file path.
- **Diagnose:** Read the source URL; open the file in Edge.
- **Solution:** Extract to C:\ChurchCast or run tools\Fix-Paths.bat and re-import; Refresh.
- **Verify:** Countdown ticks.

## HymnFlow not displaying lyrics
- **Symptoms:** Dock works, screen empty.
- **Possible causes:** Display off or blanked; dock and overlay from different folders.
- **Diagnose:** Compare dock URL with HymnFlow Lyrics URL.
- **Solution:** Same folder for both; Space or Z; refresh source.
- **Verify:** Arrow key changes the verse on screen.

## Broken graphics
- **Symptoms:** Stretched or odd images.
- **Possible causes:** Replacement has another shape.
- **Diagnose:** Check image size.
- **Solution:** 1920x1080 backgrounds, square PNG logo.
- **Verify:** All scenes look right.

## Missing media files
- **Symptoms:** Missing Files window.
- **Possible causes:** Package not at C:\ChurchCast.
- **Diagnose:** Read listed paths.
- **Solution:** Move folder, Search Directory, or Fix-Paths.bat.
- **Verify:** Reopen without warning.

## Plugin incompatibility
- **Symptoms:** Plugin gone after update.
- **Possible causes:** OBS 33 changed plugin folders; old build.
- **Diagnose:** Help > Log Files.
- **Solution:** Install the current plugin release.
- **Verify:** Plugin menu appears.

## OBS crashes
- **Symptoms:** OBS closes by itself.
- **Possible causes:** Plugin or driver fault.
- **Diagnose:** Start in Safe Mode; Help > Crash Reports.
- **Solution:** Update drivers, remove recent plugins; never update on service morning.
- **Verify:** 30 minute recording without crash.

## Blurry stream
- **Symptoms:** Soft or blocky picture.
- **Possible causes:** Bitrate too low; viewer quality; focus.
- **Diagnose:** Record locally and compare.
- **Solution:** Match profile to upload; lower resolution before bitrate.
- **Verify:** Sharp at full quality on another device.

## Echo and feedback
- **Symptoms:** Doubled sound or howling.
- **Possible causes:** Two active inputs; monitoring into room.
- **Diagnose:** Mute inputs one at a time.
- **Solution:** One audio path, monitoring off, mute playback devices.
- **Verify:** Clean recording.

## A button in OBS does nothing (for example Stop Recording)
- **Symptoms:** You click Start or Stop and nothing happens; the recording keeps running.
- **Possible causes:** A small message window from OBS or a plugin is open and blocks the main window. It can be hidden behind OBS or on another screen.
- **Diagnose:** Look for a message such as "Backtrack starting failed" (from the Vertical Canvas plugin) or any OK button; press Alt+Tab.
- **Solution:** Press OK on the message, then click the button again. Check the timer at the bottom right to confirm it stopped.
- **Verify:** The status bar says "Recording saved to ...".

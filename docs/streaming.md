# Streaming Platforms

## Choose a profile

Measure **upload** speed at the venue at service time. Keep video bitrate at or below about 60% of it.

| Profile | Output | Video / audio | Sensible upload |
|---|---|---|---|
| ChurchCast Limited Bandwidth | 852x480, 30 fps | 1500 / 128 kbps | 3 Mbps+ |
| ChurchCast Standard Broadband | 1280x720, 30 fps | 4000 / 128 kbps | 7 Mbps+ |
| ChurchCast High Speed | 1920x1080, 30 fps | 6000 / 160 kbps | 10 Mbps+ |

All use x264 `veryfast`, CBR, 2-second keyframes. On a busy CPU choose your hardware encoder under **Settings > Output > Streaming**.

### Platform guidance (read 2026-12-05)

- [YouTube](https://support.google.com/youtube/answer/2853702?hl=en), H.264 minimum / recommended: 1080p30 5 / 14 Mbps; 720p30 3 / 8; 480p30 0.4 / 4. The Limited profile is below recommended on purpose; High meets the 1080p minimum. With spare upload on YouTube only, raise it.
- [Meta](https://developers.facebook.com/documentation/live-video-api/reference): 1080p30 3000-6000, 720p30 1500-4000, 480p30 600-2000 kbps; 2 s keyframes; AAC 128-256 kbps; 8 hours maximum.

## Import a profile

**Profile > Import**, select a folder inside the package's `profiles` folder, then pick it in the **Profile** menu.

## YouTube Live

1. Verify the channel and enable live streaming. [The first activation can take up to 24 hours](https://support.google.com/youtube/answer/2907883?hl=en).
2. YouTube Studio > **Create > Go live > Stream** tab; set title and **visibility**.
3. OBS **Settings > Stream** > *YouTube - RTMPS* > connect the account, or use the stream key.
4. **Start Streaming**, check the preview in Live Control Room.

## Facebook Live

Meta requires an account **at least 60 days old** and a Page or professional-mode profile with **at least 100 followers** ([source](https://developers.facebook.com/documentation/live-video-api/reference)).

1. In Facebook Live Producer for your Page, choose streaming software.
2. Copy the stream key.
3. OBS **Settings > Stream** > *Facebook Live* > paste the key.
4. **Start Streaming**, check the preview, then go live on Facebook. Menu names change; follow what Live Producer shows.

## Both platforms

Use a restreaming service or the [Multiple RTMP Output plugin](plugins.html) (double the upload). Check current platform rules on simultaneous streaming.

## Custom RTMP

**Settings > Stream** > *Custom*: enter your provider's server (prefer `rtmps://`) and key, and obey its bitrate limit.

## Testing and privacy

Run a private or unlisted test of at least 10 minutes. Watch dropped frames. Use a cable; pause updates and cloud backups.

## Stream key security

The key lets anyone broadcast as you. Never screenshot, message or commit it. CHURCHCAST contains no keys. Reset a leaked key on the platform. Delete `service.json` before sharing a profile folder.

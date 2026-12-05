"""Generate importable OBS profiles (Profile > Import). No stream keys are included."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# id, name, width, height, video kbps, minimum recommended upload Mbps
PROFILES = [
    ("limited", "ChurchCast Limited Bandwidth", 852, 480, 1500, 3),
    ("standard", "ChurchCast Standard Broadband", 1280, 720, 4000, 7),
    ("high", "ChurchCast High Speed", 1920, 1080, 6000, 10),
]

def main():
    meta = []
    for pid, name, w, h, kbps, upload in PROFILES:
        folder = ROOT / "presets" / "profiles" / name.replace(" ", "-")
        folder.mkdir(parents=True, exist_ok=True)
        ini = "\n".join([
            "[General]", f"Name={name}", "",
            "[Video]", "BaseCX=1920", "BaseCY=1080", f"OutputCX={w}", f"OutputCY={h}",
            "FPSType=0", "FPSCommon=30", "ScaleType=bicubic", "",
            "[Output]", "Mode=Advanced", "",
            "[AdvOut]", "Encoder=obs_x264", "AudioEncoder=ffmpeg_aac", "Track1Bitrate=160" if pid == "high" else "Track1Bitrate=128",
            "RecType=Standard", "RecEncoder=none", "RecFormat2=mkv", "RecTracks=1", "",
            "[Audio]", "SampleRate=48000", "ChannelSetup=Stereo", ""])
        (folder / "basic.ini").write_text(ini, encoding="utf-8", newline="\n")
        enc = {"rate_control": "CBR", "bitrate": kbps, "keyint_sec": 2, "preset": "veryfast", "profile": "high"}
        (folder / "streamEncoder.json").write_text(json.dumps(enc, indent=2) + "\n", encoding="utf-8")
        meta.append({"id": pid, "name": name, "folder": folder.name, "width": w, "height": h, "fps": 30,
                     "videoKbps": kbps, "audioKbps": 160 if pid == "high" else 128, "minUploadMbps": upload})
        print("profile", name)
    (ROOT / "presets" / "profiles" / "profiles.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()

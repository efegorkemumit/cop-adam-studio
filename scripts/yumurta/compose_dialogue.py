"""Compose a Turkish dialogue timeline and matching mouth tracks from accepted, aligned WAVs."""
import argparse
import hashlib
import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from turkish_visemes import turkish_track


def stamp(frame, fps):
    ms = round(frame * 1000 / fps)
    seconds, ms = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02}:{minutes:02}:{seconds:02},{ms:03}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--take", required=True)
    parser.add_argument("--characters", nargs="+", required=True, help="Character order in the renderer")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text("utf-8"))
    rate = 24000
    fps, count = manifest["fps"], manifest["frames"]
    if fps != 30 or count <= 0 or len(set(args.characters)) != len(args.characters):
        parser.error("Expected a positive 30 fps scene and distinct characters")
    if args.take not in manifest["takes"]:
        parser.error("Unknown take")
    audio = np.zeros(round(count / fps * rate), dtype=float)
    mouths = {key: [[0, "rest_closed"] for _ in range(count)] for key in args.characters}
    last_end = {key: 0 for key in args.characters}
    captions = []
    for line in sorted(manifest["takes"][args.take]["lines"], key=lambda row: row["start"]):
        character = line["character"]
        stem = args.manifest.parent / line["stem"]
        if line.get("stem_sha256") and hashlib.sha256(stem.read_bytes()).hexdigest() != line["stem_sha256"]:
            parser.error(f"Alignment and stem differ: {stem.name}")
        with wave.open(str(stem)) as wav:
            if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (1, 2, rate):
                parser.error(f"Expected mono PCM16 24 kHz: {stem.name}")
            samples = np.frombuffer(wav.readframes(wav.getnframes()), np.int16) / 32768.0
        start = round(line["start"] * fps)
        offset = round(start * rate / fps)
        length = int(np.ceil(len(samples) * fps / rate))
        end = start + length
        if character not in mouths or start < last_end[character] or end > count or not length:
            parser.error(f"Invalid speaker, timing or overlapping line: {stem.name}")
        audio[offset:offset + len(samples)] += samples
        mouths[character][start:end] = turkish_track(samples, rate, line["words"], length, fps)
        last_end[character] = end
        captions.append(f"{len(captions)+1}\n{stamp(start,fps)} --> {stamp(end,fps)}\n{line['text']}\n")
    peak = np.max(np.abs(audio))
    if peak > .999:
        audio *= .999 / peak
    dest = args.output
    dest.mkdir(parents=True, exist_ok=True)
    with wave.open(str(dest / "dialogue.wav"), "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", ""))
        wav.writeframes(np.round(audio * 32768).astype("<i2").tobytes())
    subprocess.run([args.ffmpeg, "-y", "-v", "error", "-i", str(dest/"dialogue.wav"),
                    "-c:a", "aac", "-b:a", "160k", str(dest/"master.m4a")], check=True)
    (dest/"mouth.json").write_text(json.dumps(list(mouths.values())), "utf-8")
    (dest/"dialogue.tr.srt").write_text("\n".join(captions), "utf-8")


if __name__ == "__main__":
    main()

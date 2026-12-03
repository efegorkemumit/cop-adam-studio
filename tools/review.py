"""Build phone-size acting strips from exact frames of the encoded episode."""
import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]


def any_frame(terms):
    # FFmpeg limits expression nesting. Long left-associated sums can exceed that limit.
    terms = list(terms)
    while len(terms) > 1:
        terms = [f"({terms[i]}+{terms[i+1]})" if i + 1 < len(terms) else terms[i]
                 for i in range(0, len(terms), 2)]
    return terms[0]


def motion_review(ffmpeg, video, beats, frame_count, output):
    """Keep complete source frames at their original speed, in story order."""
    intervals = sorted((min(b["frames"]), max(b["frames"])) for b in beats)
    ranges = []
    for first, last in intervals:
        first = max(0, first - 6)
        last = min(frame_count - 1, last + 6)
        if ranges and first <= ranges[-1][1] + 1:
            ranges[-1][1] = max(ranges[-1][1], last)
        else:
            ranges.append([first, last])
    select = any_frame(f"between(n\\,{first}\\,{last})" for first, last in ranges)
    with tempfile.NamedTemporaryFile(dir=output.parent, suffix=".mp4", delete=False) as tmp:
        partial = Path(tmp.name)
    try:
        subprocess.run([
            ffmpeg, "-y", "-v", "error", "-i", str(video), "-an",
            "-vf", f"select={select},setpts=N/(30*TB),scale=360:640:flags=lanczos",
            "-fps_mode", "passthrough", "-c:v", "libx264", "-pix_fmt", "yuv420p",
            "-crf", "18", "-movflags", "+faststart", str(partial),
        ], check=True)
        os.replace(partial, output)
    finally:
        partial.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    parser.add_argument("--motion", action="store_true",
                        help="Also export the complete marked actions as a silent phone-size MP4")
    args = parser.parse_args()
    project = json.loads(args.project.read_text("utf-8"))
    config = {"ffmpeg": os.environ.get("FFMPEG", "ffmpeg")}
    folder = ROOT / project["output_directory"]
    video = folder / project["filename"]
    beats = project["acting_review"]
    frames = sorted({frame for beat in beats for frame in beat["frames"]})
    if not frames or frames[0] < 0 or frames[-1] >= round(project["duration"] * 30):
        raise ValueError("Review frames outside episode")
    width, height = 216, 384
    select = any_frame(f"eq(n\\,{frame})" for frame in frames)
    data = subprocess.check_output([
        config["ffmpeg"], "-v", "error", "-i", str(video), "-an",
        "-vf", f"select={select},scale={width}:{height}:flags=lanczos", "-fps_mode", "passthrough",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1",
    ])
    stride = width * height * 3
    if len(data) != len(frames) * stride:
        raise ValueError("Decoded frame count differs from request")
    frame_images = {n: Image.frombytes("RGB", (width, height), data[i*stride:(i+1)*stride])
                    for i, n in enumerate(frames)}
    sheet = Image.new("RGB", (max(len(b["frames"]) for b in beats)*width, len(beats)*(height+24)), "#202834")
    draw = ImageDraw.Draw(sheet)
    for row, beat in enumerate(beats):
        y = row*(height+24)
        for col, n in enumerate(beat["frames"]):
            x = col*width
            draw.text((x+6,y+4), f"{beat['label']}  {n/30:.2f}s", fill="white")
            sheet.paste(frame_images[n], (x,y+24))
    sheet.save(folder/"bakis-kontrolu.jpg", quality=94)
    if args.motion:
        motion_review(config["ffmpeg"], video, beats, round(project["duration"] * 30),
                      folder/"hareket-kontrolu.mp4")


if __name__ == "__main__":
    main()

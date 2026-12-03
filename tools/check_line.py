"""Check a short casting take with local Whisper and keep the scripted words."""
import argparse
import os
import re
import tempfile
import wave
from pathlib import Path


def tokens(text):
    return re.findall(r"[^\W\d_]+|\d+", text.casefold().replace("i\u0307", "i"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--text", required=True)
    parser.add_argument("--lang", choices=["tr", "en", "de", "es"], required=True)
    parser.add_argument("--models", type=Path, required=True, help="Local faster-whisper small cache")
    args = parser.parse_args()
    if args.input.resolve() == args.out.resolve():
        parser.error("Use a separate output file to preserve the original take.")
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4,
                         download_root=str(args.models), local_files_only=True)
    segments, _ = model.transcribe(str(args.input), language=args.lang, beam_size=4,
                                   word_timestamps=True, condition_on_previous_text=False)
    heard = [w for seg in segments for w in seg.words]
    expected = tokens(args.text)
    recognized = []
    end = None
    for idx, word in enumerate(heard):
        recognized.extend(tokens(word.word))
        if recognized == expected and expected:
            end = word.end + 0.25
            if idx + 1 < len(heard):
                end = min(end, max(word.end, heard[idx + 1].start - 0.05))
            break
        if expected[:len(recognized)] != recognized:
            break
    if end is None:
        parser.exit(2, "Take needs review: " + " ".join(w.word.strip() for w in heard) + "\n")
    with wave.open(str(args.input), "rb") as src:
        params = src.getparams()
        audio = src.readframes(min(src.getnframes(), round(end * src.getframerate())))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.out.parent) as tmp:
        target = Path(tmp) / "take.wav"
        with wave.open(str(target), "wb") as dest:
            dest.setparams(params)
            dest.writeframes(audio)
        os.replace(target, args.out)
    print(args.out)


if __name__ == "__main__":
    main()

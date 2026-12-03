"""Download one pinned Piper voice with integrity checks for offline synthesis."""
import argparse
import hashlib
import json
import os
import shutil
import tempfile
import urllib.request
from pathlib import Path

LOCK = Path(__file__).resolve().parents[1] / "examples/voice-library/piper-models.json"


def digest(file):
    sha = hashlib.sha256()
    with file.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(chunk)
    return sha.hexdigest()


def main():
    models = json.loads(LOCK.read_text("utf8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", choices=sorted(models))
    parser.add_argument("--models", required=True, type=Path)
    args = parser.parse_args()
    info = models[args.model]
    folder = args.models / args.model
    folder.mkdir(exist_ok=True, parents=True)
    base = f"https://huggingface.co/rhasspy/piper-voices/resolve/{info['revision']}/{info['folder']}/"
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        pending = []
        for suffix, key in [(".onnx", "sha256"), (".onnx.json", "config_sha256")]:
            name = args.model + suffix
            destination = folder / name
            if destination.exists() and digest(destination) == info[key]:
                continue
            with urllib.request.urlopen(base + name, timeout=180) as response:
                partial = Path(temp) / name
                with partial.open("wb") as stream:
                    shutil.copyfileobj(response, stream)
            if digest(partial) != info[key]:
                raise RuntimeError(f"SHA-256 mismatch for {name}")
            pending.append((partial, destination))
        for partial, destination in pending:
            os.replace(partial, destination)
    print(folder)


if __name__ == "__main__":
    main()

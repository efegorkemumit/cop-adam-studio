"""Refresh the static file:// gallery from the production voice manifest."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    rows = json.loads((ROOT / "examples/voice-library/voices.json").read_text("utf8"))
    ids = set()
    for row in rows:
        if row["id"] in ids:
            raise ValueError(f"Duplicate voice: {row['id']}")
        ids.add(row["id"])
        sample = ROOT / row["sample"]
        if hashlib.sha256(sample.read_bytes()).hexdigest() != row["sha256"]:
            raise ValueError(f"Sample checksum mismatch: {row['id']}")
        if row.get("reference") and not (ROOT / row["reference"]).is_file():
            raise FileNotFoundError(row["reference"])
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "site/voice-data.js").write_text(f"window.studioVoices = {data};\n", "utf8")


if __name__ == "__main__":
    main()

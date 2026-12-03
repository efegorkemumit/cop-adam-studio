"""Enable the skill for one assistant in this project."""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = {"codex": ".agents", "claude": ".claude"}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("platform", choices=TARGET)
    args = parser.parse_args()
    tail = Path("skills/cop-adam-studio/SKILL.md")
    content = (ROOT / args.platform / tail).read_bytes()
    destination = ROOT / TARGET[args.platform] / tail
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists():
        if destination.read_bytes() != content:
            parser.exit(1, f"Existing skill differs. Compare the two SKILL.md files before updating: {destination}\n")
    else:
        with destination.open("xb") as stream:
            stream.write(content)
    print(destination.relative_to(ROOT))

if __name__ == "__main__":
    main()

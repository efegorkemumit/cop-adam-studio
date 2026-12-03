# Çöp Adam Studio

Local stick-figure animation skills for Codex and Claude Code. Open [the studio](index.html?lang=en) after extracting the repository. GitHub displays HTML as source. The site also works on a static web host.

Play the [45-second Turkish short](examples/yagmur-bayragi.mp4), listen to the [two new readings](index.html?lang=en#ses), and switch between video and isolated dialogue. Each reading uses its own mouth timing. The full-length film keeps its original performance. A saved pick stays in your browser.

[Audition the voice library](voices.html?lang=en) · [Spanish samples](voices.html?lang=en#es) · [Render a new line](docs/ses-kutuphanesi.md) · [Credits](examples/voice-library/CREDITS.md)

## Run locally

Install Python 3.10+, FFmpeg and ffprobe. Set `FFMPEG`, `FFPROBE` or `CHROMIUM_PATH` if binaries are outside your path or you wish to use an existing Chromium. The first Playwright setup can download its browser. Playback and example rendering use local files.

```sh
python tools/install.py codex
# Or: python tools/install.py claude
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m playwright install chromium
.venv/bin/python tools/render.py --preview
.venv/bin/python tools/render.py
.venv/bin/python tools/review.py episodes/yagmur-bayragi/project.json --motion
```

On Windows, use `.venv\Scripts\python` in place of `.venv/bin/python`. Open this repository in your assistant and start a new session. [Codex guide](codex/kurulum.html?lang=en) · [Claude Code guide](claude/kurulum.html?lang=en)

The editable source, audio master, mouth track, subtitles and park artwork are in `episodes/yagmur-bayragi`. Duplicate the episode to make a new short and update every path, timing and output in its project JSON. The resulting film and checks appear under `build/`. New speech synthesis requires separately installed local models. See [credits](NOTICES.md).

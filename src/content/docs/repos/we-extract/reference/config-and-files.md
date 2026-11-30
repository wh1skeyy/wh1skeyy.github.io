---
title: "Config & Files"
description: "Key paths, config fields, and repository layout."
editUrl: "https://github.com/wh1skeyy/WE-Extract/edit/main/docs/src/content/docs/reference/config-and-files.md"
sidebar: {"label":"Config & Files","order":14}
head: [{"tag":"meta","attrs":{"name":"repo","content":"WE-Extract"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: WE-Extract. Group: Tools &amp; automation.</p>

## Runtime config

Default config file: `~/.we_extract_config.json` (in the user home directory).

Important keys:

- `steamPaths` - Steam/library paths to scan.
- `outputDir` - default extraction/record output directory.
- `ffmpegPath` - ffmpeg executable path or command name.
- `record.durationSec` - record duration (default 15).
- `record.fps` - record FPS (default 30).
- `record.bitrateMbps` - MediaRecorder bitrate in Mbps (default 8).
- `record.startDelaySec` - delay before capture starts (default 2).
- `record.chromePath` / `record.chrome` - Chrome/Chromium path.

## Repository layout

```txt
.
├── docs/                 # Astro Starlight docs site (source)
├── scripts/
│   ├── we_extract.py     # local HTTP server, scan/extract/job API
│   └── we_capture.py     # Chrome CDP record/capture implementation
├── web/                  # static frontend served by Python backend
│   ├── app.js
│   ├── index.html
│   ├── styles.css
│   └── assets/
├── README.md
├── LICENSE
├── run.bat
└── run.sh
```

## Generated/local files

Ignored or local-only paths include:

- `__pycache__/`, `*.pyc`
- `binaries/`, logs, `_rec_out/`
- `.we_extract_config.json`
- `*.webm` generated recordings
- `docs/node_modules/`, `docs/.astro/`, `docs/dist/`
- `AUDIT.md` (local audit notes; never commit)
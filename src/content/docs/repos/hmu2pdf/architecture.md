---
title: "Architecture"
description: "Folder layout, main modules, and data flow of the scraper and web app."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/docs/architecture.md"
sidebar: {"label":"Architecture","order":10}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

## Folder layout

```
HMU-Scraping/
├── scraper.py              # Python CLI scraper: parse, download, bind PDF
├── requirements.txt        # Python dependencies
├── README.md               # Short project overview
├── cloudflare/
│   ├── worker.js           # Cloudflare Worker CORS proxy source
│   └── wrangler.toml       # Worker project configuration
├── docs/
│   ├── index.html          # Static browser web app (Tailwind + pdf-lib)
│   ├── index.md            # Starlight docs index
│   ├── getting-started.md
│   ├── configuration.md
│   ├── architecture.md
│   ├── usage.md
│   └── troubleshooting.md
└── .gitignore              # Ignores generated PDFs, bytecode, local scratch
```

## Main modules

- `scraper.py` — CLI entry point. Parses page-image URLs or FullBookReader.aspx viewer URLs, auto-detects page count via binary search, downloads pages in parallel with `ThreadPoolExecutor`, and binds images into a PDF with `img2pdf`.
- `cloudflare/worker.js` — Edge function that forwards allowed `thuvien.hmu.edu.vn` image requests and injects CORS headers so the browser can fetch cross-origin images.
- `docs/index.html` — Single-page web app. Vanilla HTML/Tailwind with pdf-lib for client-side PDF assembly. Includes VN/EN language toggle and programmatic PDF download trigger.

## Data flow

CLI mode:
1. User supplies a page-image URL or viewer URL.
2. `parse_base_url` or `parse_viewer_url` builds the page URL template and optional total page count.
3. If page count is unknown, binary search probes pages until the last valid one is found.
4. `ThreadPoolExecutor` downloads all pages concurrently with retry.
5. `img2pdf.convert` embeds JPEG bytes into `output.pdf` without re-encoding.

Web app mode:
1. User enters a book URL and optional Cloudflare Worker proxy URL.
2. Pages are fetched through the proxy and stored in browser memory as `Uint8Array` buffers.
3. `pdf-lib` embeds each image into a `PDFDocument`, one page per image.
4. The assembled PDF is saved as a `Blob` and triggered via a programmatic anchor click.
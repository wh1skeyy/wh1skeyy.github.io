---
title: "Getting started"
description: "Prerequisites, installation, and first run of the HMU Ebook Scraper."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/docs/getting-started.md"
sidebar: {"label":"Getting started","order":12}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

## Prerequisites

- Python 3.11 or later
- pip
- Internet access to thuvien.hmu.edu.vn

## Install

```bash
pip install -r requirements.txt
```

`requirements.txt` declares `requests`, `Pillow`, and `img2pdf`.

## First run

Run the scraper with the URL of any page image (for example `000001.jpg`):

```bash
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/TempDir/books/<BOOK_ID>//FullPreview/000001.jpg" --pages 50
```

The script downloads pages in parallel and writes `output.pdf` by default. Omit `--pages` to auto-detect the page count using binary search.

## Web app

Open `docs/index.html` in a browser. Paste the first-page URL, set options, and click start. Pages download through the Cloudflare Worker proxy and the PDF is assembled client-side.
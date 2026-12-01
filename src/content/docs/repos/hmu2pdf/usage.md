---
title: "Usage"
description: "Real commands and examples that exist in the repo."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/docs/usage.md"
sidebar: {"label":"Usage","order":15}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

## CLI commands

Auto-detect page count:

```bash
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/TempDir/books/<BOOK_ID>//FullPreview/000001.jpg"
```

Specify page count:

```bash
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/TempDir/books/<BOOK_ID>//FullPreview/000001.jpg" --pages 120 --output mybook.pdf
```

Specific page range:

```bash
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/TempDir/books/<BOOK_ID>//FullPreview/000001.jpg" --start 1 --end 50 --output chapter1.pdf
```

More parallel threads:

```bash
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/TempDir/books/<BOOK_ID>//FullPreview/000001.jpg" --pages 200 --workers 8
```

FullBookReader.aspx viewer URL:

```bash
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/FullBookReader.aspx?Url=/pages/cms/TempDir/books/<BOOK_ID>//FullPreview&TotalPage=226&ext=jpg"
```

## CLI flags

| Flag | Default | Description |
|------|---------|-------------|
| `--url` | required | URL of any page image (e.g. `000001.jpg`) |
| `--pages` | auto | Total number of pages to download |
| `--start` | from URL | Override starting page number |
| `--end` | — | Explicit ending page (overrides `--pages`) |
| `--output` | `output.pdf` | Output PDF filename/path |
| `--workers` | `4` | Parallel download threads |

## Web app

1. Open `docs/index.html`.
2. Paste the first-page URL of a book.
3. Optionally paste a Cloudflare Worker proxy URL (the app defaults to a hardcoded proxy endpoint).
4. Set total pages (leave blank for auto-detect), concurrency, and output filename.
5. Click start. Pages download and the PDF is assembled in the browser.
6. Click download to save the PDF.
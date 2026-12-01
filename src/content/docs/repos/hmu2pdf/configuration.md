---
title: "Configuration"
description: "Config files and constants read by the scraper and worker."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/docs/configuration.md"
sidebar: {"label":"Configuration","order":11}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

## Configuration files

| File | Purpose |
|------|---------|
| `requirements.txt` | Python dependencies: `requests`, `Pillow`, `img2pdf` |
| `cloudflare/wrangler.toml` | Cloudflare Worker project config: script name, entry point, compatibility date |
| `cloudflare/worker.js` | Worker source: CORS proxy for `thuvien.hmu.edu.vn` image URLs |

## Scraper constants (in `scraper.py`)

The scraper reads no environment variables. Behavior is controlled by CLI flags and hardcoded constants:

| Constant | Value | Meaning |
|----------|-------|---------|
| `DEFAULT_OUTPUT` | `output.pdf` | Default output PDF path |
| `DEFAULT_WORKERS` | `4` | Default parallel download threads |
| `RETRY_LIMIT` | `3` | Download retries per page |
| `RETRY_DELAY` | `1.5` | Seconds between retries |
| `REQUEST_TIMEOUT` | `20` | Seconds per HTTP request timeout |
| `SSL_VERIFY` | `False` | TLS verification disabled for the HMU domain |

CLI flags override these at runtime: `--url`, `--pages`, `--start`, `--end`, `--output`, `--workers`.

## Worker constants (in `cloudflare/worker.js`)

| Constant | Value | Meaning |
|----------|-------|---------|
| `ALLOWED_HOSTS` | `['thuvien.hmu.edu.vn', 'hmu.edu.vn']` | Hosts the worker will proxy (whitelist) |
| `CORS_HEADERS` | `Access-Control-Allow-Origin: *`, etc. | CORS headers added to every response |

The local `worker.js` accepts `GET` and `HEAD` only. It does not include a `POST /contact` endpoint. The web app at `docs/index.html` submits contact form data to `https://a.63dd3c8d9c26f7c5.workers.dev/contact`; that endpoint is deployed separately and is not present in the local worker source.
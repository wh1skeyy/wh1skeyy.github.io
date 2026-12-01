---
title: "HMU Ebook Scraper"
description: "Python CLI and static web app that downloads HMU library page images and bundles them into a PDF."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/docs/index.md"
sidebar: {"label":"HMU Ebook Scraper","order":13}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

HMU Ebook Scraper downloads page images from thuvien.hmu.edu.vn and bundles them into a single PDF.

It includes a Python command-line scraper with binary-search page detection and parallel downloads, a static browser-based web app that assembles PDFs client-side, and a Cloudflare Worker CORS proxy that lets the browser fetch image URLs.

Use the CLI for batch downloads or the web app for interactive extraction. Generated book PDFs are local output only and are not part of the repository.
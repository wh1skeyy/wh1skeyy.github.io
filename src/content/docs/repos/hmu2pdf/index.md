---
title: "hmu2pdf"
description: "Python CLI and static web app that downloads HMU library page images and bundles them into a PDF."
editUrl: "https://github.com/wh1skeyy/hmu2pdf/edit/main/README.md"
sidebar: {"label":"Overview","order":0}
head: [{"tag":"meta","attrs":{"name":"repo","content":"hmu2pdf"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: hmu2pdf. Group: Tools &amp; automation.</p>

<div class="repo-facts not-content">
<dl>
<div class="fact"><dt>Group</dt><dd><a href="../../groups/tools-and-automation/">Tools &amp; automation</a></dd></div>
<div class="fact"><dt>Language</dt><dd>HTML, JavaScript, Python</dd></div>
<div class="fact"><dt>License</dt><dd>none declared</dd></div>
<div class="fact"><dt>Stars</dt><dd>0</dd></div>
<div class="fact"><dt>Forks</dt><dd>0</dd></div>
<div class="fact"><dt>Last push</dt><dd><time datetime="2026-12-01T10:30:24Z">2026-12-01</time></dd></div>
<div class="fact"><dt>Links</dt><dd><a href="https://github.com/wh1skeyy/hmu2pdf">GitHub</a> · <a href="https://github.com/wh1skeyy/hmu2pdf/issues">Issues</a></dd></div>
</dl>
</div>

A Python tool that downloads page images from thuvien.hmu.edu.vn and bundles them into a single PDF, plus a static browser web app and Cloudflare Worker image proxy.

- Live web app: [hmu2pdf.pages.dev](https://hmu2pdf.pages.dev)
- Repository: [github.com/wh1skeyy/hmu2pdf](https://github.com/wh1skeyy/hmu2pdf)

## Quick start

```bash
pip install -r requirements.txt
python scraper.py --url "https://thuvien.hmu.edu.vn/pages/cms/TempDir/books/.../FullPreview/000001.jpg" --pages 50
```

See the `docs/` markdown files for usage, configuration, architecture, and deployment details.


---
title: "WE-Extract Docs"
description: "This directory contains the Astro Starlight documentation site for WE-Extract."
editUrl: "https://github.com/wh1skeyy/WE-Extract/edit/main/docs/README.md"
sidebar: {"label":"WE-Extract Docs","order":10}
head: [{"tag":"meta","attrs":{"name":"repo","content":"WE-Extract"}},{"tag":"meta","attrs":{"name":"group","content":"Tools & automation"}}]
prev: false
next: false
---

<p class="sr-only">Repository: WE-Extract. Group: Tools &amp; automation.</p>

This directory contains the Astro Starlight documentation site for WE-Extract.

## Local commands

From `docs/`:

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Notes

- The docs are source files; `node_modules/`, `.astro/`, and `dist/` are ignored by the repository.
- Keep docs factual and aligned with the implementation in `scripts/` and `web/`.
- The main app still runs from the repository root with `python scripts/we_extract.py`.
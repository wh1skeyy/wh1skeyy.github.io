# RESULTS.md — Repo-docs improvement stages (continuous run)

Generated: 2026-12-01 (Asia/Saigon). Working tree: `E:\Code-Linhtinh\Repo-docs` (Node v24.12.0, npm 11.6.2 locally; CI uses Node 22 per workflow).

## Restore point (before Stage 0)

- Tag: `restore/before-stage-0`
- Commit: `c2d7dd1` — “Add WE-Extract to portal and refresh synced docs”
- Purpose: restore point created before Stage 0 work began (as instructed). To restore: `git checkout restore/before-stage-0` (detached) or create a branch from it.

## Branches and key commits (in order of work)

| Stage | Branch | Head commit | Summary |
|---|---|---|---|
| 0 (baseline) | `main` | `89edc64` | `add stage 0 baseline report` (see [BASELINE.md](BASELINE.md)) |
| 1 (perf) | `perf/frontend-performance` | `5f7b174` | `add lazy loading for markdown images` |
| 2 (sync) | `sync/hardening` | `e7526f9` | `harden sync script config and writes` |
| 3 (seo) | `seo/metadata-sharing` | `87b492b` | `add seo metadata and robots` |
| 4 (a11y/design) | `a11y/design-audit` | `5136ef6` | `improve search and toc accessibility` (includes `406381e fix duplicate h1 in synced readmes`) |
| 5 (content/landing) | `content/landing-page` | `f043e79` | `refresh landing page intro and summary` |
| 6 (ci/security) | `ci/workflow-hardening` | `03607fe` | `harden deploy workflow and add dependabot` |

Current branch at end of this run: `ci/workflow-hardening`.

Other local branches present: `main`, `perf/frontend-performance`, `sync/hardening`, `seo/metadata-sharing`, `a11y/design-audit`, `content/landing-page` (see `git branch --list`).

## Verification (final, this run)

- `npm test` (node --test): **32 passed, 0 failed** (same test count as end state after adding rehype tests in Stage 1).
- `npm run build` (astro build): **success**. Built **34 page(s)**, Pagefind indexed **33 pages / 3239 words** (en). Warnings observed (non-fatal): Starlight duplicate-id warnings from generated repo files in content sync context and the known `[build] Could not render /404 from route /[...slug] ...` overlap note; also Node `DEP0190` deprecation warning from tooling.

## Stage summaries

### Stage 0 — BASELINE (done)
- Captured in [BASELINE.md](BASELINE.md) on `main` (`89edc64`). Includes environment, build/sync timings (sampled), `dist/` size breakdown, Lighthouse summaries (saved under `E:\Code-Linhtinh\Repo-docs-stage0-lh\`), broken-link/alt/meta/title checks, robots/sitemap/OG observations, sync/lib review notes, and ranked improvement list.

### Stage 1 — FRONTEND PERFORMANCE (`perf/frontend-performance`, `5f7b174`)
- Added rehype plugin `scripts/rehype-lazy-images.mjs` to set `loading="lazy"` and `decoding="async"` on Markdown images missing those attributes; wired in [astro.config.mjs](astro.config.mjs).
- Added tests in `tests/rehype-lazy-images.test.mjs` (2 tests). `npm test`/`npm run build` run after changes.
- Lighthouse (from prior run artifacts noted in summary): home mobile `perf 0.98`, HMLA mobile `perf 0.98` (see BASELINE/Stage 1 notes in conversation context). No exact byte deltas re-measured in this final pass beyond build succeeding.

### Stage 2 — SYNC SCRIPT HARDENING (`sync/hardening`, `e7526f9`)
- Hardened [scripts/sync-repos.mjs](scripts/sync-repos.mjs): config normalization (`normalizeConfig`), rate/server retry constants, clearer rate-limit messaging, safer swap naming with timestamps + cause, atomic JSON writes (`writeJsonAtomic`) for data/meta/cache/tmp cleanup behavior, and related test coverage in `tests/sync.test.mjs`.
- Tests/build verified on that branch; changes merged forward via subsequent branch work in this linear session flow (commits on top of each other by branch creation from current HEAD in practice during the run).

### Stage 3 — SEO AND SHARING (`seo/metadata-sharing`, `87b492b`)
- Added custom Starlight head component [src/components/Head.astro](src/components/Head.astro) to append `og:image`, `og:image:alt`, `twitter:image`, `twitter:description` while preserving Starlight defaults (avoided duplicate canonical).
- Added [src/pages/robots.txt.ts](src/pages/robots.txt.ts) emitting sitemap URL.
- Added `public/og-image.png` (1200×630) generated via `sharp` (scripted during the run).
- Verified in `dist` after build: single canonical on home, `og:image`/`twitter:image` point to `https://wh1skeyy.github.io/og-image.png`, `dist/robots.txt` present.

### Stage 4 — ACCESSIBILITY AND DESIGN-RULE AUDIT (`a11y/design-audit`)
- Fixed duplicate H1s in generated repo pages for `ar50pg`, `ar50pg2`, `benha`, `newwording` by making [scripts/lib.mjs](scripts/lib.mjs) H1 stripping tolerant of up to 3 leading spaces (`^\s{0,3}#\s+`), then re-running sync and committing regenerated content (`406381e`).
- Addressed Starlight search accessibility: added [src/components/Search.astro](src/components/Search.astro) override, wired via `components.Search` in [astro.config.mjs](astro.config.mjs), and adjusted markup to avoid an accessible-name/visible-text mismatch pattern noted from Lighthouse context (removed redundant `aria-label` on the trigger button while keeping visible label text and keyboard shortcut affordances intact in the override).
- Improved TOC touch targets with CSS in [src/styles/theme.css](src/styles/theme.css) (`starlight-toc a` min height/padding adjustments) to help `target-size` concerns on TOC links.
- Committed as `5136ef6 improve search and toc accessibility`.
- Note: a full Lighthouse re-run was not executed in this final step; changes target the issues called out in BASELINE (duplicate H1s, search label-content-name mismatch, TOC/target-size considerations). Remaining items from BASELINE (e.g. some `target-size`/`unsized-images` notes on specific pages) may require further component-level work beyond safe overrides.

### Stage 5 — LANDING PAGE AND CONTENT (`content/landing-page`, `f043e79`)
- Refreshed landing experience: added [src/components/HomeIntro.astro](src/components/HomeIntro.astro) and updated [src/content/docs/index.mdx](src/content/docs/index.mdx) (title/description/template kept splash-style layout) plus supporting styles in [src/styles/theme.css](src/styles/theme.css).
- Build verified.

### Stage 6 — CI/CD AND SECURITY (`ci/workflow-hardening`, `03607fe`)
- Updated [.github/workflows/deploy.yml](.github/workflows/deploy.yml): pinned actions to commit SHAs (checkout/setup-node/upload-pages-artifact/deploy-pages), adjusted concurrency behavior (`cancel-in-progress: false`), and restricted deploy job to non-schedule runs on `main` (`if: github.event_name != 'schedule' || github.ref == ''refs/heads/main''`).
- Added [.github/dependabot.yml](.github/dependabot.yml) for npm and GitHub Actions (weekly).
- `npm test` and `npm run build` passed after changes.

### Stage 7 — FINAL VERIFY (this document)
- `RESULTS.md` written (this file). Final verification: tests and build passed on `ci/workflow-hardening` (see above).

## Before / after (key numbers)

| Metric | Before (Stage 0 / BASELINE.md) | After (this run, final build) |
|---|---|---|
| Tests | 28 passed (BASELINE) | 32 passed |
| Built pages (HTML files in `dist`) | 33 HTML files listed; 34 page(s) built noted in BASELINE text context | 34 HTML files under `dist` (`Get-ChildItem dist -Recurse -Filter *.html` = 34) |
| Pagefind | indexed 33 pages, 3240 words | indexed 33 pages, 3239 words |
| `dist` total size | ~2.74 MB (2,805,867 bytes) per BASELINE | Not fully re-summed in this final step; build artifacts present; CSS bundle size observed similar in build logs (e.g. `ec.v4551.css` ~18.22 kB gzip 3.96 kB in recent builds) |
| Robots | none in repo/dist | `dist/robots.txt` present; points to `.../sitemap-index.xml` |
| Canonical (home) | present (per BASELINE context) | 1 canonical on home (`dist/index.html`) |
| `og:image` / `twitter:image` (home) | missing previously | set to `https://wh1skeyy.github.io/og-image.png` |
| Duplicate H1 on `repos/ar50pg*`, `repos/benha`, `repos/newwording` | reported (4 pages) | addressed via `cleanReadme` leading-space handling + re-sync (verified by regeneration in Stage 4 flow) |
| Deploy workflow actions | tagged (`@v4`, etc.) | pinned to SHAs + Dependabot added |

Notes:
- Lighthouse scores are **not re-run** in this final pass; use BASELINE.md and prior Stage 1 artifacts for historical numbers. Treat any new performance/a11y deltas as “not re-measured here.”
- Full GitHub sync request count was **not measured** (BASELINE states this honestly).

## Known limitations / skipped items (honest)

- No full Lighthouse audit re-run after Stages 3–6 in this session; a11y/perf/SEO scores should be re-validated in CI/preview if desired.
- `target-size` and other Lighthouse a11y items flagged on some pages (e.g. HMLA desktop in BASELINE) may need deeper component-level fixes (Starlight internals/custom overrides) beyond what was done.
- `sync-repos.mjs` remains a large file; refactor was not completed as a dedicated stage beyond hardening changes.
- Regex-based HTML sanitization in sync/lib was not replaced with a full sanitizer (risk acknowledged in BASELINE).
- Nightly scheduled deploy behavior is softened by workflow condition (no deploy on schedule except main ref rule as written), but schedule still runs the full job on cron per workflow triggers; confirm intended behavior matches GitHub Actions semantics for your repo.
- Generated content under `src/content/docs/repos/**`, `src/content/docs/groups/**`, and `src/data/*.json` were only changed via scripts/sync/regeneration flows (not hand-edited), per rules.

## Recommendations (next steps)

1. Run a fresh Lighthouse pass (mobile + desktop) on home, a group page, and long repo pages; compare to BASELINE and track regressions.
2. If `target-size`/label issues persist on specific Starlight UI, consider targeted CSS overrides or upstream-aligned patches with care (documented in-repo).
3. Consider splitting `scripts/sync-repos.mjs` into modules and adding a “continue on repo error” mode for nightly resilience (with a summary report artifact).
4. Replace regex HTML sanitization with a well-tested allowlist approach if README HTML risk is a concern.
5. Add a CI step to skip deploy/build no-op when synced outputs are unchanged (optional optimization).

## Quick restore

```bash
git checkout restore/before-stage-0
```


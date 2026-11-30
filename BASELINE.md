# Stage 0 baseline (wh1skeyy.github.io docs portal)

**Recorded:** 2026-12-01 (local). **Branch:** `main` (working tree was clean before Stage 0 artifacts noted below; see “Working tree / artifacts”). **OS:** Windows, Node `v24.12.0`, npm `11.6.2` (repo `package.json` requires Node 22+ in practice for CI; local runs used Node 24). CI deploy workflow uses Node 22.

This document is read-only capture of the current state plus measurements. No generated content (`src/content/docs/**`, `src/data/**`) was intentionally modified as part of Stage 0 beyond what the toolchain did during verification; the full sync run produced changes in the working tree which were reverted to match the pre–full-sync baseline state (see “Working tree / artifacts”).

## Environment and commands run (Stage 0)

| Step | Command | Result (key notes) |
|------|---------|-------------------|
| Tests | `npm test` (`node --test`) | **28/28 passed** (same as repo baseline). Duration reported by test runner: ~213 ms. |
| Build (after `npm install` repair) | `npm run build` (`astro build`) | **Succeeded**. Built **34 page(s)** in **~7.52s** (Astro build summary). Pagefind indexed **33 pages**, **3240 words** (1 language, `en`) in **~0.92s**. Sitemap generated (`sitemap-index.xml`, `sitemap-0.xml`). Warning: `[build] Could not render \`/404\` from route \`/[...slug]\` as it conflicts with higher priority route \`/404\`.` (harmless static-route overlap note). |
| Full sync (timed) | `FULL_SYNC=1 node scripts/sync-repos.mjs` (run with no `GITHUB_TOKEN` / unauthenticated) | **Completed**. Output: “Syncing repositories for wh1skeyy (unauthenticated, 60 req/h limit)”, **Found 20 repositories**, hidden by config: **wh1skeyy.github.io (1)**; note “wh1skeyy listed in hidden but not a repository of wh1skeyy”. **Wrote 20 repos in 5 groups** (no cache skips in this full run). **Elapsed (wall, `Measure-Command` around full sync process): ~7.0s** (sampled). |
| Cached sync (timed) | `node scripts/sync-repos.mjs` | **~0.44s** (sampled, cache usable). |
| Build (timed) | `Measure-Command { npm run build \| Out-Null }` | **~10.11s** wall (PowerShell sample) including process overhead; Astro internal summary above was **~7.52s** total build time. Use Astro summary as the primary “build” number; the PowerShell wrapper is coarser. |
| Preview | `npm run preview` started (Vite/Astro preview) | Ran in background during measurement session; stopped/cancelled after Lighthouse runs. No production deploy measured here. |

## GitHub API request count (Stage 0)

**Not directly counted from network logs in this baseline run.** `scripts/sync-repos.mjs` does make authenticated/unauthenticated GitHub API calls (list repos via `/user/repos` fallback to `/users/.../repos`, per-repo tree/readme/releases in parallel pools). With **no `GITHUB_TOKEN`** set locally, unauthenticated **~60 req/h** applies and risk of rate limiting is real.

From this run: **full sync succeeded** with message “unauthenticated, 60 req/h limit”, produced 20 repos total (1 hidden filtered from listing in effect), and completed without rate-limit failure output. **Estimated order of magnitude:** on the order of **tens of requests** for 20 repos (list + per-repo metadata/tree/readme/releases lookups as implemented), but **exact count was not measured** (no request counter/log capture). **Action for later stages:** if you want a number, instrument `gh()` to count calls or run with `GITHUB_TOKEN` and capture stderr/logs; do not invent a number.

## Reference copy (temp)

Created for Stage 0 comparison: **`E:\Code-Linhtinh\Repo-docs-stage0-ref\src\content\docs`** and **`E:\Code-Linhtinh\Repo-docs-stage0-ref\src\data`** (copied after baseline build context). A second copy attempt inside the repo was moved to that path; the in-repo `.stage0-ref` / `.stage0-lh` were moved out and cleaned from git status at the end of Stage 0 work (see “Working tree / artifacts”).

## Generated content counts (from current working tree / sync output context)

- `src/content/docs` (generated + authored files present in repo): **25 `.md` files**, **8 `.mdx` files** under `src/content/docs` tree (PowerShell count). This matches the structure seen: 1 root `index.mdx`, `404.mdx`, `changelog.mdx`, 6 group `.mdx` under `groups/`, 19 repo directories under `repos/` with `index.md`/extra pages (e.g. WE-Extract has multiple `.md` files).
- **Built HTML pages:** **33 HTML files** under `dist/` (from `Get-ChildItem dist -Recurse -Filter *.html`). Pagefind reported **indexed 33 pages**. (Static route note mentioned `/404` rendering conflict in logs; the site still produces `404.html` in output.)
- Groups (from `src/data/groups.json`, current state): **5 groups** in built data context after a full sync in this run: Web apps, Data & ML, Tools & automation, Language & translation, Hardware & firmware (plus “Other” only if present; the repo’s current `repos.config.json` defines 7 groups; generated `groups.json` may list those with repos). Stage 0 full sync printed: “Wrote 20 repos in 5 groups”.
- Repos generated: **20 repos** listed by sync (including hidden filtering behavior as above).

## `dist/` size (built output), measured after `npm run build`

**Total:** **2,805,867 bytes (~2.74 MB / 2.68 MB on disk summary)** (`TOTAL_BYTES=2805867`, `TOTAL_KB=2740.1`, `TOTAL_MB=2.68`).

By extension/group (from `Get-ChildItem dist -Recurse -File | Group-Object`):

| Type | Count | Bytes |
|------|-------|-------|
| `.html` | 33 | 1,800,872 |
| `.js` | 12 | 567,219 |
| `.css` | 6 | 164,036 |
| `.pagefind` | 2 | 115,151 |
| `.pf_index` | 2 | 58,259 |
| `.woff2` (fonts) | 3 | 48,944 |
| `.pf_fragment` | 32 | 47,760 |
| `.xml` | 2 | 2,793 |
| `.pf_meta` | 1 | 375 |
| `.svg` | 1 | 286 |
| `.json` | 1 | 172 |

Categorized summary (same build): html **33 (1.72 MB)**, js **12 (554.9 KB)**, css **6 (160.2 KB)**, fonts woff2 **3 (47.8 KB)**, images svg **1 (286 B)**.

**Pagefind directory (`dist/pagefind`):** total of listed files ~**~747 KB** summed from the top listing shown (e.g. `pagefind-component-ui.js` 179.7 KB, `pagefind-ui.js` 123.7 KB, WASM/index/fragment files etc., largest 15 listed). This is part of `dist/` totals above.

### 10 largest files in `dist/` (by size)

| Size (KB) | Path (under `dist/`) |
|-----------|----------------------|
| 179.7 | `pagefind/pagefind-component-ui.js` |
| 123.7 | `pagefind/pagefind-ui.js` |
| 118.2 | `repos/hmla-prediction/index.html` |
| 111.4 | `repos/rfm-analysis-ortd/index.html` |
| 103.9 | `repos/devskillsforcareer/index.html` |
| 95.3 | `_astro/ui-core.BOweWABM.js` |
| 93.2 | `repos/we-extract/index.html` |
| 74.8 | `_astro/index.B67jDQ9U.css` |
| 74.6 | `repos/scheduler/index.html` |
| 69.5 | `repos/our-wishlist/index.html` |

### Font files

**Source (`src/styles/fonts`):** 3 files — `jetbrains-mono-latin-ext.woff2` (11,624 B), `jetbrains-mono-latin.woff2` (31,432 B), `jetbrains-mono-vietnamese.woff2` (5,888 B). **Shipped in `dist` (`_astro/*.woff2`):** 3 files totaling **~47.8 KB** (11.4 + 30.7 + 5.8 KB). Only JetBrains Mono woff2 files present in `dist`.

## Preview + Lighthouse (Stage 0 attempt)

- Preview server started via `npm run preview` (Astro preview); after port-in-use it reported **http://localhost:4322/** (background job; stopped after measurements).
- **Lighthouse:** `npx --yes lighthouse --version` reported **13.6.0**. Chrome available on machine at `C:\Program Files\Google\Chrome\Application\chrome.exe` (per environment context in prior turns). Lighthouse JSON reports written to **`E:\Code-Linhtinh\Repo-docs-stage0-lh\`** (moved out of repo) for:
  - `/` (home), `/groups/web-apps/`, `/repos/hmla-prediction/`, `/repos/frauddetection/` — mobile and desktop presets (as run).

**Lighthouse summary (from saved JSON):**

| Page | Mode | Perf | A11y | BP | SEO | LCP | CLS | TBT | Transfer (audit) |
|------|------|------|------|----|-----|-----|-----|-----|-------------------|
| home (`/`) | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | ~84 KiB |
| home (`/`) | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 10 ms | ~84 KiB |
| groups/web-apps | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.004 | 0 ms | ~85 KiB |
| groups/web-apps | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 80 ms | ~85 KiB |
| repos/frauddetection | desktop | 100 | **96** | 100 | 100 | 0.3 s | 0.001 | 0 ms | ~87 KiB |
| repos/frauddetection | mobile | **99** | 100 | 100 | 100 | 0.8 s | 0.009 | 90 ms | ~87 KiB |
| repos/hmla-prediction | desktop | 100 | **97** | 100 | 100 | 0.4 s | 0.001 | 0 ms | ~756 KiB |
| repos/hmla-prediction | mobile | 100 | 100 | 100 | 100 | 1.3 s | 0.001 | 70 ms | ~756 KiB |

**Notable audit details (from JSON):**
- `errors-in-console`: score 1 (pass) on sampled pages.
- `meta-description`, `canonical` (where reported): pass on sampled pages.
- **repos/hmla-prediction (desktop):** failing audits include `label-content-name-mismatch` (score 0, “Elements with visible text labels do not have matching accessible names”), `target-size` (score 0, “Touch targets do not have sufficient size or spacing”), `network-dependency-tree-insight` (informational/insight in that run context). **Color contrast:** `color-contrast` scored **1** (pass) on frauddetection desktop/mobile checks sampled.
- **repos/frauddetection (desktop):** Lighthouse accessibility score **96** in this run; the specific failing sub-audit(s) lowering that score were not exhaustively enumerated beyond the hmla set above in this pass (re-check if needed). Mobile scored a11y 100.

**Note on Unicode in some CLI captures:** some tables above show mojibake in `displayValue` strings in pasted console output (e.g. `0.3Â s`); the JSON files in `E:\Code-Linhtinh\Repo-docs-stage0-lh\` are the source of truth for exact values.

## Built output checks (`dist/`)

- **Broken internal links (scanned):** **0** broken internal links found by the Stage 0 HTML scan (href/src resolved against built paths; external/mailto/data ignored). 
- **Missing `alt` on `<img>`:** **none found** in sampled scan of all `dist/*.html`.
- **Pages without meta description:** **none** (all checked HTML had `<meta name="description" ...>` in the scan).
- **Duplicate `<title>` values:** **none** (all titles unique in the scan set).
- **Console errors (runtime):** **not measured** in-browser beyond Lighthouse `errors-in-console` audit on sampled pages (all passed in sampled runs). No browser DevTools console log capture performed here.
- **`robots.txt`:** **not present** in repo `public/` (`E:\Code-Linhtinh\Repo-docs\public` contains only `favicon.svg`) and **not present** in `dist/` after build.
- **`sitemap-index.xml`:** **present** in `dist/` (`https://wh1skeyy.github.io/sitemap-index.xml` in file). **`sitemap-0.xml`:** **present**.
- **`og:image`:** **no `og:image` meta found** in any of the 33 built HTML pages (checked). No dedicated OG image asset found in `dist` search results (only unrelated `changelog/` and `repos/lerdgeix-modlogs/` directory/file names that are not OG images). Starlight/head setup in `astro.config.mjs` does not add an OG image by default.
- **Twitter card:** home page HTML includes `twitter:card` (observed `summary_large_image` in built HTML context) but **no `og:image`** to back it meaningfully.

## Theme / design tokens (relevant to Stage 0 notes)

- `src/styles/theme.css`: defines tokens including `--ink`, `--paper`, `--muted`, `--hairline`, `--hairline-strong`, `--surface`, `--surface-low`, `--glass`, spacing `--space-*`, font stack `--font` (JetBrains Mono first). Dark mode uses inverted palette under `:root:not([data-theme='light'])` (as implemented). Touch targets bumped on coarse pointers for some controls (e.g. `.field input/select` min-height **48px** in base; coarse media also sets 48px in places). Focus ring uses `outline: 2px solid var(--ink); outline-offset: 2px` on `:focus-visible`. Reduced motion respected via `prefers-reduced-motion` block.

## `scripts/sync-repos.mjs` + `scripts/lib.mjs` review (Stage 0)

### Dead code / unused exports (observed)
- `scripts/lib.mjs` exports `searchHead`, `searchText`, `factsBlock` (and others) used by sync/templates; **no obviously unused exported helper jumped out** from a quick scan, but a full call-graph pass was not done. (`formatRateLimitError` is used in sync error handling.)
- `scripts/sync-repos.mjs` exports `swapDir` (exported for tests) — **used by tests**; not “dead” in practice.
- In `sync-repos.mjs`, `readJson`/`hashConfig`/`legacyHash`/cache logic is used; no commented-out large blocks observed in the reviewed sections.

### Duplicated logic
- Language/extension classification appears in `lib.mjs` (`EXTENSIONS`, `languageFromPath`, used by `collectLanguages`/fallbacks). Reasonable single source.
- Repo slug assignment duplicated in effect? `assignSlugs` lives only in sync; group slugging uses `slugify` from `groups.mjs` (shared) — fine.
- HTML stripping in `lib.mjs` uses multiple regex passes (`stripDangerousHtml`, badge stripping). Some overlap in intent with “dangerous tags” patterns; not obviously duplicated files, but **regex-based HTML sanitization is fragile** (see below).

### Functions > ~60 lines (notable)
- `scripts/lib.mjs`: `cleanReadme` is long (~60+ lines including comments/logic) — handles frontmatter, fences, setext, badge stripping, demotion rules. `rewriteLinks` is long (multiple regex passes, ~60+ lines). Both are cohesive but large.
- `scripts/sync-repos.mjs`: `processRepo` is **~130 lines** (builds data, writes index/releases/docs pages, slug handling). `main` is **~140 lines** (cache, fetch, pool, swap, writes meta/cache). This is the main “one file does a lot” hotspot (file total **572 lines**).
- `scripts/groups.mjs`: functions are small/modular.

### Untested branches / edge cases (suggested)
- `lib.mjs`: `rewriteLinks` branches for query/hash combinations, protocol-relative edge cases (`//...`) are partially exercised? Tests cover some cases; **unusual URLs, malformed markdown links, reference links with extra spacing variants** may be under-tested. `stripDangerousHtml` regexes can miss obfuscated cases (by design not a full sanitizer) — **untested adversarial HTML** beyond the basic test shown.
- `cleanReadme`: fenced code with certain language aliases/nesting edge cases beyond tests; **very large READMEs / performance not tested**.
- `sync-repos.mjs`: error paths in `gh()` (403 variants, retries, secondary rate limits), `getTree`/`getReadme`/`getReleases` pagination/limits, **per-repo failures mid-pool** behavior (warn + throw in current code path in reviewed fragment? `processRepo` throws on caught error after warn in that block — so one bad repo fails the whole sync), cache invalidation when `configHash` changes is tested implicitly? Not directly unit-tested for `main` flow (mostly integration-style logic). `swapDir` is tested (3 tests).
- **One bad README could fail the whole sync?** Yes: in `processRepo`/`main`, if `processRepo` throws, `main` catches, logs via `formatRateLimitError`, leaves previous docs untouched via swap strategy only after successful build into tmp — but **any uncaught throw inside `pool`/`processRepo` rejects the promise chain** in the current structure: the `.catch` in `pool` callback rethrows; `Promise.all` over workers means a rejection will reject `pool`/`await pool(...)`, so **`main()` will reject and exit non-zero**, printing “Sync failed…” and cleaning tmp. **So a single repo’s processing error aborts the entire sync** (by current design). This is a resilience risk for nightly runs.

## Observations tied to user-suspected items (confirmed / ruled out)

- **No `public/robots.txt`**: confirmed (repo has only `favicon.svg`; `dist` has no `robots.txt`).
- **No `og:image` despite `summary_large_image` Twitter card intent in practice?** Built HTML has Twitter card meta in places? Home showed `twitter:card` true in a quick check; **no `og:image` anywhere in built HTML** (confirmed by scan: `og:image` missing count 33/33 sampled pages). No OG image asset in `dist`.
- **Repos with no detected language show label `"repository"` as if it were a language (from UI code):** in `RepoCard.astro`: `<span class="label">{repo.language || 'repository'}</span>`. Confirmed in code. In data, repos like FraudDetection/HomeCredit-Default-Risk have `language: null` (and notes in descriptions). Also LerdgeIX-ModLogs shows language null in the “no language” listing earlier? (Stage 0 listed: FraudDetection null, HomeCredit-Default-Risk null, LerdgeIX-ModLogs null, OCR null, Optiplex3020-BIOSReflash null in that quick table — so several show up as “repository” label in the grid.) This is a presentation choice in code, not a GitHub “language” value leak except the fallback text.
- **Empty repos (FraudDetection, HomeCredit-Default-Risk) clutter landing page:** confirmed present in generated data (`hasReadme true` in current synced data for them per JSON inspection earlier? Wait: earlier inspection showed for those two: `hasReadme: true, readmeEmpty: false, docs: [], releases: []`, descriptions say “no code has been pushed yet” style text in some cases — but they are listed as repos). They appear in `src/data/repos.json` / site listings. Whether they “clutter” is subjective; they are real repos in the account per sync.
- **Nightly run deploys even when nothing changed:** `.github/workflows/deploy.yml` runs on cron and always runs `npm test`, syncs (`FULL_SYNC=1 node scripts/sync-repos.mjs`), builds, deploys — **no diff/check step** to skip deploy when nothing changed. Confirmed.
- **`sync-repos.mjs` is one 572-line file:** confirmed.
- **HTML sanitizing in `lib.mjs` is regex-based:** confirmed (`stripDangerousHtml` uses regexes for script/style/iframe/object/embed/form blocks and `on*=` / `javascript:` stripping). Tests exist for basic cases.
- **Actions pinned to tags not SHAs:** confirmed in `.github/workflows/deploy.yml` (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`).

## Extra findings (Stage 0)

- **H1 count issues in built HTML:** scan found **4 pages** with **2 `<h1>` elements**: `repos/ar50pg/index.html`, `repos/ar50pg2/index.html`, `repos/benha/index.html`, `repos/newwording/index.html`. Inspection showed e.g. first H1 is the repo title (`Ar50pg`) and second is content like “Split-Screen Registration Portal” (from README/body) — suggests the generated page structure produces an extra H1 (theme/Starlight title + content H1). This is an accessibility/heading-structure concern.
- **Lighthouse a11y flags on sampled long repo page:** `repos/hmla-prediction` desktop showed `label-content-name-mismatch`, `target-size`, `network-dependency-tree-insight` (and others not zeroed). These point to interactive controls/labels and touch target sizing in rendered UI (Starlight components + custom CSS) worth auditing in Stage 4.
- **`npm install` was needed during Stage 0** because `node_modules/.bin/astro` was missing/broken in the working tree state encountered (EPERM-related cleanup warnings appeared earlier; install completed with warnings). `package-lock.json` and some generated files were touched by that flow and were reverted to keep working tree aligned with intent.
- **Dark mode:** implemented via `:root:not([data-theme='light'])` overrides in `theme.css` (confirmed in file). Not manually toggled in Lighthouse runs recorded here (defaults) — visual QA deferred.

## Working tree / artifacts (end of Stage 0)

- Intentional repo changes from Stage 0 process were reverted for generated/data files changed by a full sync/test cycle; **`git status --short` at end showed** only transient moves that were cleaned up (artifacts moved to `E:\Code-Linhtinh\Repo-docs-stage0-ref` and `E:\Code-Linhtinh\Repo-docs-stage0-lh`, then `.gitignore` restored). Final working tree state should be clean of Stage 0 debris except normal untracked ignores if any remain — verify with `git status` before starting Stage 1.
- **Do not commit** `BASELINE.md` changes inside Stage 0 branch rules except as the Stage 0 deliverable on the chosen branch strategy (user said “one branch per stage…”; Stage 0 says “write only `BASELINE.md`”). Decide branch name with user if they want a `baseline/...` branch.

## Ranked top-10 improvements (effort S/M/L), measured where possible

1. **Add `public/robots.txt` (and ensure correct `site`/`base` behavior)** — *Effort S.* Missing entirely; blocks basic crawler directives. (Measured: absent.)
2. **Add social sharing metadata: real `og:image` + consistent OG/Twitter tags** — *Effort M.* No `og:image` in any built page; Twitter card present without image asset. Needs a designed/static image or generated approach. (Measured: 33/33 pages missing `og:image`.)
3. **Fix duplicate/extra `<h1>` on some repo pages (e.g. AR50PG*, Benha, Newwording)** — *Effort S–M.* Built HTML shows 2 H1s on those pages; hurts heading outline/a11y. Investigate whether Starlight renders page title and markdown also emits H1. (Measured: 4 pages flagged.)
4. **Address Lighthouse a11y issues on content-heavy repo pages (`label-content-name-mismatch`, `target-size`)** — *Effort M.* Seen on `repos/hmla-prediction` desktop (scores still 97 desktop/100 mobile in that sample but audits fail). Audit Starlight components + custom controls in `RepoGrid`/search/select and repo cards. (Measured via Lighthouse JSON.)
5. **Reduce sync single-point-of-failure: don’t abort entire sync on one repo error** — *Effort M.* Current behavior throws and fails `main()` on any `processRepo` error. For nightly reliability, consider collecting failures and continuing (with clear report) while preserving last good swap only if desired policy allows — or at minimum document and gate deploy on success explicitly. (Code-reviewed: `processRepo` throws → `pool` rejects → `main` exits 1.)
6. **Refactor `sync-repos.mjs` (572 lines) into modules (`fetch`, `transform`, `write`, `cache`)** — *Effort M.* Improves testability and review; behavior unchanged if done carefully. (Code-reviewed.)
7. **Harden/clarify HTML sanitization in `lib.mjs` (regex-based)** — *Effort M–L.* Regex stripping is brittle; consider a small allowlist sanitizer or document threat model (content comes from repo READMEs you control via GitHub in practice?) and add tests for edge cases. (Code-reviewed; basic tests exist.)
8. **CI: avoid unnecessary deploys when sync produces no material changes; consider `FULL_SYNC=1` cost** — *Effort S–M.* Nightly always deploys. Options: compare `src/data/meta.json`/hashes or `git diff --quiet` after sync before build/deploy, or run non-full sync smarter. Also `FULL_SYNC=1` in workflow forces full refetch each time (slower, more API pressure). (Workflow-reviewed.)
9. **CI security/hygiene: pin actions to SHAs, review permissions, add Dependabot/npm audit policy** — *Effort S.* Tags can move; currently `contents: read, pages: write, id-token: write` is reasonable. Add scheduled audit/link-check considerations if desired. (Workflow-reviewed.)
10. **Landing/content polish: clarify “repository” label fallback and handle empty/no-language repos intentionally** — *Effort S.* `RepoCard` shows `repo.language || 'repository'` (code). Also consider hiding or labeling FraudDetection/HomeCredit-Default-Risk if they add noise (configurable via `hidden` or better copy). (Code + data-reviewed.)

**Skipped/not measured in Stage 0 (stated honestly):** exact GitHub API call count per full sync; in-browser console error capture beyond Lighthouse sampled audits; full cross-browser testing; color-contrast deep dive beyond sampled Lighthouse passes (frauddetection/hmla samples mostly passed contrast audit).
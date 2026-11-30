# repo-docs

A Cloudflare-docs-style portal for every repository on
[github.com/wh1skeyy](https://github.com/wh1skeyy). Astro + Starlight, styled with
the Monospace Editorial design system from
[wh1skeyy/Scheduler](https://github.com/wh1skeyy/Scheduler).

## Run it

```bash
npm install
cp .env.example .env        # optional: add GITHUB_TOKEN to lift the 60 req/h limit
export GITHUB_TOKEN=...     # or set it in your shell
npm run sync                # fetch repos, READMEs, docs, releases, file trees
npm run dev                 # http://localhost:4321
npm test                    # node --test
npm run build               # static output in dist/
```

`npm run sync && npm run build` works from a clean clone with only `GITHUB_TOKEN`
set. Without a token the public API allows 60 requests/hour, which is enough for a
small account because READMEs are fetched from `raw.githubusercontent.com`.

## What the sync does

1. Lists the account's repositories through the GitHub API.
2. Reads each repository's file tree, README, `docs/**/*.md(x)` files and the latest
   10 releases. READMEs and doc files come from `raw.githubusercontent.com`, which
   does not count against the API limit.
3. Writes one page per repo at `src/content/docs/repos/<slug>/index.md`, optional
   extra pages for `docs/` (nested folders become nested sidebar groups), and a
   `releases.md` page when the repo has releases.
4. Rewrites relative links and images to GitHub, cleans badges/comments/unsafe HTML,
   removes the first H1, and leaves `# comments` inside fenced code blocks alone.
5. Builds a useful page from the file tree when a repository has no README, an empty
   README or no commits at all.
6. Writes `src/data/repos.json`, `src/data/groups.json` and `src/data/meta.json`, then
   generates one page per non-empty group at `/groups/<slug>/`.
7. Prints every repo that landed in `Other`, plus the full repo-to-group mapping.

### Cache and full syncs

`.sync-cache.json` (git-ignored) stores each repo's `pushed_at` and generated data.
An unchanged repo is copied from the previous output instead of refetched. The cache
is invalidated when grouping/title/description configuration changes, and by:

```bash
npm run sync -- --full          # or FULL_SYNC=1 npm run sync
```

CI always does a full run. Delete `.sync-cache.json` at any time to force one locally.

## Groups

Every repo belongs to exactly one group. A repo's group is resolved in this order:

1. `overrides.<repo>.group` in `repos.config.json`
2. `assign.<repo>`: the explicit repo-to-group map
3. the first GitHub topic found in `topicToGroup`
4. `defaultGroup` (`Other`)

`groups` sets the order, one-line description and optional pinned `order` of each
group. Pinned repos appear first in that group, in the listed order; everything else
is most recently pushed first. Groups with no repos are hidden, unlisted groups are
added alphabetically, and `Other` is always last. All grouping decisions live in
`repos.config.json`, never in generated files.

Current groups (20 repos, 6 non-empty):

| Group | Repos |
| --- | --- |
| Web apps | Scheduler, our-wishlist, Benha, Ar50pg, Ar50pg2, input-demo, portfolio |
| Data & ML | HMLA-Prediction, RFM-Analysis-ORTD, DevSkillsforCareer, econo, FraudDetection, HomeCredit-Default-Risk, OCR |
| Language & translation | Newwording |
| Hardware & firmware | LerdgeIX-ModLogs |
| Tools & automation | blank-app, image-convert, WE-Extract |
| Other | Optiplex3020-BIOSReflash |

### Topics to add on GitHub

You do not have to change topics, but these make future repos group themselves through
`topicToGroup`:

| Repository | Suggested topics |
| --- | --- |
| Scheduler, our-wishlist, portfolio, Benha, Ar50pg, Ar50pg2, input-demo | `web`, `webapp`, `frontend` |
| Newwording | `translation`, `language-learning`, `vocabulary` |
| HMLA-Prediction, RFM-Analysis-ORTD, DevSkillsforCareer, econo, FraudDetection, HomeCredit-Default-Risk, OCR | `data-science`, `machine-learning`, `data-analysis`, `jupyter-notebook` |
| LerdgeIX-ModLogs | `hardware`, `3d-printing` |
| Optiplex3020-BIOSReflash | `hardware`, `firmware`, `bios` |
| blank-app, image-convert | `automation`, `template`, `cli` |

`topicToGroup` also maps `trading`, `fintech`, `crypto`, `thesis`, `research`, `paper`,
`electronics`, `ocr`, `computer-vision`, `streamlit`, `react`, `nextjs` and others so
new repos land in a sensible group without edits.

## Hide a repository from the site

Add the repository name to `hidden` in `repos.config.json`:

```json
"hidden": ["wh1skeyy", "scratch-notes"]
```

A hidden repo stays public on GitHub — it is only absent from this site. The sync
filters it out before generating anything, so it has no page, no sidebar entry, no
landing-page card, no group membership, no releases and no search results, and it is
not counted in the repo total. Matching is case-insensitive on the GitHub repo name.

Notes:

- `exclude` is the older name for the same list and still works; both are merged.
- Hiding is a display decision only. Never delete a repo for this — use `hidden`.
- Removing a name restores the repo on the next sync.
- Hidden repos still count against the GitHub API quota (they are listed, then skipped).
- After editing, run `npm run sync`. Stop `npm run dev` first on Windows: the dev
  server keeps file handles open and blocks the output directory swap.

## Pages

- **Landing** (`/`): a “Recently updated” row (top 6 across all groups), then one
  section per group, with a client-side name/topic/description filter and a language
  filter. Filter state is stored in `?q=` and `?lang=` so it survives a reload or share.
- **Group pages** (`/groups/<slug>/`): description, language summary and the group's
  repo grid.
- **Repo overview** (`/repos/<slug>/`): a facts block (group, language, license, stars,
  forks, last push, topics and links), then the README or generated file-tree overview.
- **Releases** (`/repos/<slug>/releases/`): the latest releases, only generated when
  the repo has at least one.
- **Changelog** (`/changelog/`): releases across all repos, newest first, with the group
  shown for each entry.
- **404**: custom page in the same design system.

Search is built with Pagefind and covers every generated page. Each repo page and doc
page includes `<meta name="repo">` and `<meta name="group">` tags plus hidden text, so
searching a repo or group name finds the right pages. Sidebar groups stay collapsed
except the section containing the page you are reading.

## Design rules

JetBrains Mono only. Ink `#0a0a0a` on white. 1px hairlines at `rgba(10,10,10,.12)`.
Square corners, no drop shadows, no gradients. Hover and active states invert (ink fill,
white text). Section labels are 12px uppercase with 0.04em tracking; helper text is
14px lowercase in muted ink. Interactive targets are at least 48px on touch screens,
with a visible 2px focus ring and `prefers-reduced-motion` support. Dark mode is the same
system inverted (white ink on `#0a0a0a`). Tokens live in `src/styles/theme.css`; the
JetBrains Mono files are self-hosted in `src/styles/fonts/` and bundled through Vite so
they respect `BASE_URL`.

## Generated files (do not hand-edit)

- `src/content/docs/repos/**`
- `src/content/docs/groups/**`
- `src/data/repos.json`
- `src/data/groups.json`
- `src/data/meta.json`

Fix problems in `scripts/`, `repos.config.json` or the Astro components instead.

## Deploy to GitHub Pages

This site is published as the user-pages repo **`wh1skeyy.github.io`**, so it is served
from the domain root at `https://wh1skeyy.github.io/`.

1. Push this repository to GitHub as `wh1skeyy.github.io`.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Run the **Sync and deploy docs** workflow once (Actions → Sync and deploy docs →
   Run workflow). It also runs on every push to `main` and daily at 03:17 UTC.
4. The workflow derives `BASE_PATH` from the repository name: a user-pages repo named
   `<owner>.github.io` gets `/`, anything else gets `/<repo>`. Set the same variables
   yourself if you deploy elsewhere.
5. Optional private repos: create a fine-grained `REPO_DOCS_TOKEN` secret with
   **Contents: read** and **Metadata: read**, set `includePrivate: true` in
   `repos.config.json`, and remember that the built Pages site is public.
6. Optional manual token: set `GITHUB_TOKEN` in your shell for local syncs. CI uses the
   repository's `GITHUB_TOKEN` unless `REPO_DOCS_TOKEN` exists.

The site's own repository is listed in `hidden`, so it never documents itself.

Workflow failures already send an email notification to the repository owner through
GitHub's normal Actions notifications. No extra setup is needed.

Test a project-pages build locally:

```bash
BASE_PATH=/repo-docs SITE_URL=https://wh1skeyy.github.io npm run build
```

## Troubleshooting

- **Rate limit:** set `GITHUB_TOKEN`; the message includes the reset time.
- **A repo is in “Other”:** add `assign.<repo>` or a topic mapped in `topicToGroup`.
- **A repo should not appear at all:** add it to `hidden` in `repos.config.json`, then
  re-run `npm run sync` with the dev server stopped.
- **`EPERM`/`EBUSY` during sync:** the dev server is holding the output directory. Stop
  `npm run dev`, sync, then start it again. The sync now rolls back instead of leaving
  the site without pages.
- **Broken README output:** fix `scripts/lib.mjs` (and add a test) rather than the
  generated page. The sync handles raw HTML, badge rows, relative links, directories,
  anchors, non-`main` branches, empty repos and very long descriptions.
- **Stale page after a config edit:** the cache invalidates automatically; if you edited
  the renderer, run `npm run sync -- --full`.

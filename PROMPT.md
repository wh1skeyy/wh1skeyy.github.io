# Prompt for the local AI

Copy everything below the line into your local AI (Claude Code, Cursor, Aider, etc.)
with this project folder open.

---

You are finishing a documentation portal for every repository on my GitHub account (`wh1skeyy`). It is an Astro + Starlight site modeled on developers.cloudflare.com, styled with the design system from my repo `wh1skeyy/Scheduler`. A working starter already exists in this folder. Read `README.md`, `repos.config.json`, `astro.config.mjs`, `scripts/sync-repos.mjs`, `scripts/groups.mjs`, `src/styles/theme.css` and `src/components/RepoGrid.astro` first. Then work through the phases below in order. After each phase run `npm test` and `npm run build`, fix anything that breaks, and commit with a clear message before moving on.

## How grouping works (already implemented, do not redesign)

- Every repo belongs to exactly one group. The sidebar has one top-level section per group, the landing page is sectioned by group, and each group has its own page at `/groups/<slug>/` (generated).
- A repo's group is resolved by `resolveGroup` in `scripts/groups.mjs`, in this order: `overrides.<repo>.group`, then `assign.<repo>`, then the first GitHub topic found in `topicToGroup`, then `defaultGroup` ("Other").
- `groups` in `repos.config.json` sets the order and one-line description of each group. Empty groups are hidden, unlisted groups go alphabetically after the listed ones, and "Other" is always last.
- All grouping decisions live in `repos.config.json`. Never put them in generated files.

## Ground rules

- Do not replace Astro or Starlight, and do not add a CSS framework.
- Design system (non-negotiable): JetBrains Mono only (already self-hosted in `public/fonts`); ink `#0a0a0a` on white; 1px hairlines `rgba(10,10,10,0.12)`; border radius 0; no drop shadows, no gradients; hover and active states invert (ink background, white text); section labels are 12px uppercase with 0.04em tracking; helper text is 14px lowercase in muted ink; interactive targets at least 48px tall on touch screens; visible 2px focus ring; respect `prefers-reduced-motion`. Do not add decoration that is not in the design.
- Everything generated lives under `src/content/docs/repos/`, `src/content/docs/groups/`, `src/data/repos.json` and `src/data/groups.json`. Never hand-edit those. Fix problems in `scripts/` or `repos.config.json` instead.
- Starlight frontmatter uses `prev: false` / `next: false` to hide pagination; there is no `pagination` frontmatter key.
- Never commit tokens. `GITHUB_TOKEN` comes from the environment.
- Keep the sync script dependency-free (Node 22 built-ins only) unless a library clearly saves effort.

## Phase 1: first real sync and hardening

1. Run `GITHUB_TOKEN=<my token> npm run sync`. The starter's sync has never run against the live API, so expect edge cases. The script ends by listing repos that landed in "Other".
2. Run `npm run build`. For every page that fails or renders badly, find the cause and fix the sync script rather than the page. Likely problems: READMEs containing raw HTML or `{ }` that break Markdown parsing, badge rows, relative links that point to directories, anchors, repos with a non-`main` default branch, empty repos, and very long descriptions.
3. Handle repos with no README by building a useful fallback page from the repo's file tree and language (not just a stub).
4. Make the sync idempotent and fast: skip a repo when its `pushed_at` is unchanged since the last run (cache in `.sync-cache.json`, git-ignored; CI should still do a full run daily).
5. Add tests (`node --test`) for `rewriteLinks`, `cleanReadme` (including fenced code blocks that contain `# comments`). Move those functions into `scripts/lib.mjs` so they can be imported without running the sync. `tests/groups.test.mjs` already covers grouping; keep it passing.

## Phase 2: assign every repo to a group

1. For each repo in "Other", read its README, language, topics and file tree, then decide which existing group fits. Add the decision to `assign` in `repos.config.json`.
2. If several repos clearly share a theme that no group covers, add a new group to `groups` (name, one-line lowercase description) and place it in the order that makes sense. Prefer 5 to 9 groups in total; merge groups that would hold a single repo unless that repo is clearly distinct.
3. Where a repo should also be discoverable by GitHub topic, list the topics I should add on GitHub and extend `topicToGroup` so future repos group themselves. Do not change topics on GitHub yourself.
4. Print the final mapping as a table (repo, group, reason) in your report.
5. Support an optional `order` list per group in `repos.config.json` to pin repos to the top of their group (default stays most recently pushed first). Update `RepoGrid.astro`, the sidebar in `astro.config.mjs`, README and tests accordingly.

## Phase 3: Cloudflare-style structure

1. Group pages: show the group description as an intro paragraph, then the repo grid. Add a short generated "what's in this group" line listing the languages used.
2. Landing page: add a "recently updated" row (top 6, across all groups) above the sections, and make the filter state persist in the URL query string.
3. Per-repo overview page: show a small facts block (language, license, topics, stars, last push, links, and the repo's group with a link to the group page) in the design system's label and caption style. Add "Releases" as a second page per repo, generated from the latest GitHub releases (skip when none exist).
4. Add a `/changelog/` page that lists recent releases across all repos, newest first, with the group shown for each.
5. Detect and render `docs/` subfolders as nested sidebar groups, not only top-level files.
6. Keep the sidebar usable with many repos: groups open by default only when they contain the current page; all others collapsed.

## Phase 4: quality

1. Make sure Pagefind search covers all generated pages, and add the repo name and group name to each page's search metadata so searching either finds the right pages first.
2. Check light and dark themes. Dark mode must be the same system inverted (white ink on `#0a0a0a`), still no shadows or gradients.
3. Accessibility pass: heading order, link names, color contrast AA, keyboard navigation through the sidebar and landing sections.
4. Add a custom 404 page in the same style, and a footer with "generated from github.com/wh1skeyy" and the last sync time.
5. Lighthouse should score 95+ on performance, accessibility and best practices for the landing page, one group page and one repo page. Report the actual numbers.

## Phase 5: deployment

1. Verify `.github/workflows/deploy.yml` works with a project-pages base path (`/repo-name`) and with a user-pages repo (`wh1skeyy.github.io`). Fix any asset or link that ignores `BASE_URL`.
2. Document in `README.md` how to enable Pages, add the optional `REPO_DOCS_TOKEN` secret, and trigger a manual run.
3. Document that workflow failures already email the repo owner.

## Definition of done

- `npm run sync && npm run build` succeeds from a clean clone with only a token set.
- Every public repo on the account has a page, a sidebar entry, a landing card and exactly one group. "Other" is empty or each repo in it has a stated reason.
- No page uses rounded corners, shadows or a font other than JetBrains Mono.
- `npm test` passes.
- At the end, give me a short report: what you changed per phase, the repo-to-group table, anything you could not do, and any repo whose README needed special handling.

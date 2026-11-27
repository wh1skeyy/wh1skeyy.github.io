/**
 * Pure helpers for sorting repos into groups. No I/O, so they are easy to test.
 *
 * A repo's group is resolved in this order:
 *   1. repos.config.json  overrides[<repo>].group
 *   2. repos.config.json  assign[<repo>]
 *   3. the first GitHub topic that appears in topicToGroup
 *   4. defaultGroup (usually "Other")
 */

export const slugify = (s) =>
  String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');

const ci = (obj = {}) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));

/**
 * Repos hidden from the site. `hidden` is the documented option; `exclude` is the
 * older name and still works. Matching is case-insensitive, on the GitHub repo name.
 * A hidden repo stays public on GitHub — the sync simply never generates a page for
 * it, so it is absent from the landing page, sidebar, search and every group.
 */
export function hiddenNames(config = {}) {
  const names = [...(config.hidden || []), ...(config.exclude || [])];
  return new Set(names.map((n) => String(n).toLowerCase()));
}

export const isHidden = (repo, config = {}) => hiddenNames(config).has(String(repo.name).toLowerCase());

/**
 * The repos that should appear on the site: hidden ones are dropped, then the
 * fork/private/archived switches are applied. Pure, so it is easy to test.
 */
export function visibleRepos(repos, config = {}) {
  return (repos || []).filter(
    (repo) =>
      !isHidden(repo, config) &&
      (config.includeForks || !repo.fork) &&
      (config.includePrivate || !repo.private) &&
      (config.includeArchived !== false || !repo.archived),
  );
}

export function resolveGroup(repo, config) {
  const fallback = config.defaultGroup || 'Other';
  const overrides = ci(config.overrides);
  const assign = ci(config.assign);
  const topicMap = ci(config.topicToGroup);
  const name = repo.name.toLowerCase();

  if (overrides[name]?.group) return overrides[name].group;
  if (assign[name]) return assign[name];
  for (const t of repo.topics || []) {
    if (topicMap[t.toLowerCase()]) return topicMap[t.toLowerCase()];
  }
  return fallback;
}

const recentFirst = (a, b) => (b.updated || '').localeCompare(a.updated || '') || a.name.localeCompare(b.name);

/**
 * Sort the repos in one group. A group can pin repos to the top with
 * `order: ["Repo", ...]` in repos.config.json; everything else stays most
 * recently pushed first.
 */
export function sortRepos(repos, groupConfig = {}) {
  const pinned = (groupConfig?.order || []).map((n) => String(n).toLowerCase());
  const rank = (repo) => {
    const i = pinned.indexOf(repo.name.toLowerCase());
    return i === -1 ? Number.POSITIVE_INFINITY : i;
  };
  return [...repos].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra !== Number.POSITIVE_INFINITY) return a.name.localeCompare(b.name);
    return recentFirst(a, b);
  });
}

/**
 * Ordered list of non-empty groups: configured order first, then any extra groups
 * (alphabetical), with the default group always last.
 */
export function buildGroups(repos, config) {
  const fallback = config.defaultGroup || 'Other';
  const described = new Map((config.groups || []).map((g) => [g.name, g]));
  const counts = new Map();
  const languages = new Map();
  for (const r of repos) {
    counts.set(r.group, (counts.get(r.group) || 0) + 1);
    const set = languages.get(r.group) || new Map();
    for (const lang of r.languages?.length ? r.languages : [r.language]) {
      if (lang && lang !== 'Other') set.set(lang, (set.get(lang) || 0) + 1);
    }
    languages.set(r.group, set);
  }

  const configured = (config.groups || []).map((g) => g.name);
  const extras = [...counts.keys()]
    .filter((n) => !configured.includes(n) && n !== fallback)
    .sort((a, b) => a.localeCompare(b));
  const order = [...configured, ...extras, fallback];

  return order
    .filter((n, i) => order.indexOf(n) === i && counts.get(n) > 0)
    .map((name) => {
      const cfg = described.get(name) || {};
      return {
        name,
        slug: slugify(name),
        description: cfg.description || '',
        order: cfg.order || [],
        count: counts.get(name),
        languages: [...(languages.get(name) || new Map())]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
          .map(([lang]) => lang),
      };
    });
}

export function groupPageSource(group) {
  const fm = [
    '---',
    `title: ${JSON.stringify(group.name)}`,
    `description: ${JSON.stringify(group.description || `Repositories in ${group.name}.`)}`,
    'tableOfContents: false',
    'prev: false',
    'next: false',
    `head: ${JSON.stringify([
      { tag: 'meta', attrs: { name: 'group', content: group.name } },
    ])}`,
    '---',
    '',
    "import RepoGrid from '../../../components/RepoGrid.astro';",
    '',
    `<RepoGrid group={${JSON.stringify(group.name)}} />`,
    '',
  ];
  return fm.join('\n');
}

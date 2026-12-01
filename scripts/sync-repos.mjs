#!/usr/bin/env node
/**
 * Pulls every repo for a GitHub user and turns each README (+ optional /docs tree)
 * into Starlight pages under src/content/docs/repos/<slug>/.
 * Also writes src/data/repos.json, groups.json and meta.json.
 *
 * Usage:  node scripts/sync-repos.mjs [--full]
 * Env:    GITHUB_TOKEN (optional), GITHUB_USER (optional), FULL_SYNC=1
 * Config: repos.config.json
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { slugify, resolveGroup, buildGroups, groupPageSource, hiddenNames, visibleRepos } from './groups.mjs';
import {
  cleanReadme,
  rewriteLinks,
  firstParagraph,
  truncate,
  fallbackPage,
  collectLanguages,
  docPageSlug,
  docSidebarOrder,
  frontmatter,
  readFrontmatter,
  stripFrontmatter,
  searchHead,
  searchText,
  factsBlock,
  releasePageSource,
  formatRateLimitError,
} from './lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DOCS = path.join(ROOT, 'src/content/docs/repos');
const OUT_GROUPS = path.join(ROOT, 'src/content/docs/groups');
const TMP_ROOT = path.join(ROOT, '.sync-tmp');
const TMP_DOCS = path.join(TMP_ROOT, 'repos');
const TMP_GROUPS = path.join(TMP_ROOT, 'groups');
const OUT_DATA = path.join(ROOT, 'src/data/repos.json');
const OUT_GROUP_DATA = path.join(ROOT, 'src/data/groups.json');
const OUT_META = path.join(ROOT, 'src/data/meta.json');
const CACHE_FILE = path.join(ROOT, '.sync-cache.json');

function normalizeConfig(raw = {}) {
  const config = raw && typeof raw === 'object' ? raw : {};
  const user = typeof config.user === 'string' ? config.user.trim() : '';
  if (!user) throw new Error('repos.config.json: "user" must be a non-empty string');
  const defaultGroup = typeof config.defaultGroup === 'string' && config.defaultGroup.trim() ? config.defaultGroup.trim() : 'Other';
  const asStringArray = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()) : []);
  const asObject = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  return {
    ...config,
    user,
    includeForks: Boolean(config.includeForks),
    includePrivate: Boolean(config.includePrivate),
    includeArchived: Boolean(config.includeArchived),
    hidden: asStringArray(config.hidden),
    exclude: asStringArray(config.exclude),
    overrides: asObject(config.overrides),
    assign: asObject(config.assign),
    topicToGroup: asObject(config.topicToGroup),
    groups: Array.isArray(config.groups) ? config.groups : [],
    defaultGroup,
  };
}

const config = normalizeConfig(JSON.parse(await fs.readFile(path.join(ROOT, 'repos.config.json'), 'utf8')));
const USER = process.env.GITHUB_USER || config.user;
const TOKEN = process.env.GITHUB_TOKEN || '';
const FULL_SYNC = process.env.FULL_SYNC === '1' || process.argv.includes('--full');
const API = 'https://api.github.com';

const headers = {
  'User-Agent': 'repo-docs-sync',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const encodePath = (value) => String(value).split('/').map((part) => encodeURIComponent(part)).join('/');

const RATE_LIMIT_MAX_ATTEMPTS = 3;
const RATE_LIMIT_MAX_WAIT_MS = 60_000;
const SERVER_ERROR_MAX_ATTEMPTS = 3;
const GITHUB_TIMEOUT_MS = 30_000;

function rateLimitMessage(resetAt) {
  return `GitHub rate limit hit${resetAt ? ` (resets ${resetAt})` : ''}. ${
    TOKEN
      ? 'Authenticated requests are limited too; wait for the reset or reduce sync scope.'
      : 'Set GITHUB_TOKEN for a higher limit.'
  }`;
}

async function gh(route, accept = 'application/vnd.github+json') {
  const url = route.startsWith('http') ? route : API + route;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      headers: { ...headers, Accept: accept },
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    });
    if (res.status === 404 || res.status === 409 || res.status === 451) return null;
    if (res.status === 403 || res.status === 429) {
      const remaining = res.headers.get('x-ratelimit-remaining');
      const reset = res.headers.get('x-ratelimit-reset');
      const retryAfter = Number(res.headers.get('retry-after') || 0);
      const resetAt = reset ? new Date(Number(reset) * 1000).toISOString() : '';
      const exhausted = remaining === '0';
      const secondary = !exhausted && (retryAfter > 0 || res.status === 429);
      if (exhausted || secondary) {
        if (attempt >= RATE_LIMIT_MAX_ATTEMPTS - 1) throw new Error(rateLimitMessage(resetAt));
        const waitMs = retryAfter
          ? retryAfter * 1000
          : exhausted && reset
            ? Math.max(Number(reset) * 1000 - Date.now(), 1000)
            : 2 ** attempt * 1000;
        await sleep(Math.min(waitMs, RATE_LIMIT_MAX_WAIT_MS));
        continue;
      }
      const body = await res.text().catch(() => '');
      const detail = body ? `: ${body.slice(0, 240)}` : '';
      const hint =
        /resource not accessible by integration/i.test(body) && route.includes('/user/repos')
          ? ' The Actions GITHUB_TOKEN cannot list user repos; use /users/<user>/repos for public repos, or set REPO_DOCS_TOKEN with repo read access for private repos.'
          : '';
      throw new Error(`GitHub API ${res.status} for ${url}${detail}${hint}`);
    }
    if (res.status >= 500 && attempt < SERVER_ERROR_MAX_ATTEMPTS - 1) {
      await sleep(500 * (attempt + 1));
      continue;
    }
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const detail = body ? `: ${body.slice(0, 240)}` : '';
      throw new Error(`GitHub API ${res.status} for ${url}${detail}`);
    }
    return accept.includes('raw') ? res.text() : res.json();
  }
}

async function rawText(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
    if (res.ok) return res.text();
    if (res.status === 404) return null;
    if (res.status >= 500 && attempt === 0) {
      await sleep(500);
      continue;
    }
    if (!res.ok) return null;
  }
  return null;
}

async function listRepos() {
  const all = [];
  const canUseUserEndpoint = Boolean(TOKEN);
  let useUserEndpoint = canUseUserEndpoint;
  for (let page = 1; ; page++) {
    const route = useUserEndpoint
      ? `/user/repos?affiliation=owner&per_page=100&page=${page}`
      : `/users/${USER}/repos?per_page=100&page=${page}`;
    let batch;
    try {
      batch = await gh(route);
    } catch (error) {
      if (
        useUserEndpoint &&
        page === 1 &&
        /403/.test(error.message) &&
        /resource not accessible by integration|Bad credentials|\/user\/repos/i.test(error.message)
      ) {
        if (config.includePrivate) {
          throw new Error(
            `${error.message}\nPrivate repo sync needs REPO_DOCS_TOKEN with repository read access. The default Actions GITHUB_TOKEN cannot use /user/repos.`,
          );
        }
        console.warn('  note: /user/repos is not accessible with this token; falling back to public /users/<user>/repos.');
        useUserEndpoint = false;
        batch = await gh(`/users/${USER}/repos?per_page=100&page=${page}`);
      } else {
        throw error;
      }
    }
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all.filter((repo) => repo.owner.login.toLowerCase() === USER.toLowerCase());
}

const rawUrl = (repo, file) =>
  `https://raw.githubusercontent.com/${repo.full_name}/${encodeURIComponent(repo.default_branch)}/${encodePath(file)}`;

async function getFile(repo, file) {
  const text = await rawText(rawUrl(repo, file));
  if (text !== null) return text;
  // Raw URLs do not always work for private repositories; fall back to the API.
  return gh(`/repos/${repo.full_name}/contents/${encodePath(file)}`, 'application/vnd.github.raw');
}

const README_NAMES = ['README.md', 'readme.md', 'README.markdown', 'README', 'README.txt'];

async function getReadme(repo, files) {
  const fromTree = files.find((file) => /^readme(\.md|\.markdown|\.txt|\.rst)?$/i.test(file));
  if (fromTree) {
    const text = await getFile(repo, fromTree);
    return { path: fromTree, text };
  }
  for (const name of README_NAMES) {
    const text = await getFile(repo, name);
    if (text !== null) return { path: name, text };
  }
  return { path: null, text: null };
}

async function getTree(repo) {
  const tree = await gh(`/repos/${repo.full_name}/git/trees/${encodePath(repo.default_branch)}?recursive=1`);
  const files = (tree?.tree || []).filter((entry) => entry.type === 'blob').map((entry) => entry.path);
  return { files, truncated: Boolean(tree?.truncated) };
}

async function getReleases(repo) {
  const releases = (await gh(`/repos/${repo.full_name}/releases?per_page=10`)) || [];
  if (!Array.isArray(releases)) return [];
  return releases.map((release) => ({
    tag: release.tag_name,
    name: release.name || release.tag_name,
    publishedAt: release.published_at,
    url: release.html_url,
    prerelease: Boolean(release.prerelease),
    summary: String(release.body || '').slice(0, 4000),
  }));
}

const licenseName = (repo) => {
  const license = repo.license;
  if (!license) return null;
  if (license.spdx_id && license.spdx_id !== 'NOASSERTION') return license.spdx_id;
  return license.name || null;
};

function assignSlugs(repos) {
  const used = new Set();
  return repos.map((repo) => {
    const base = slugify(repo.name) || 'repo';
    let slug = base;
    let n = 2;
    while (used.has(slug)) slug = `${base}-${n++}`;
    used.add(slug);
    return { repo, slug };
  });
}

async function processRepo({ repo, slug }) {
  const ov = config.overrides?.[repo.name] ?? {};
  const group = resolveGroup(repo, config);
  const groupSlug = slugify(group);
  const displayTitle = ov.title || repo.name;
  const dir = path.join(TMP_DOCS, slug);
  await fs.mkdir(dir, { recursive: true });

  const [{ files, truncated }, rawReleases] = await Promise.all([getTree(repo), getReleases(repo)]);
  const readmeResult = await getReadme(repo, files);
  const readmeText = readmeResult.text || '';
  const hasReadme = Boolean(readmeText.trim());
  const readmeEmpty = Boolean(readmeResult.path && !hasReadme);

  const body = hasReadme
    ? cleanReadme(rewriteLinks(readmeText, repo, '', new Set(files)))
    : '';
  const hasBody = body.replace(/\s+/g, '').length >= 20;
  const languages = collectLanguages(files, repo.language);
  const description = truncate(ov.description || repo.description || firstParagraph(body) || '', 220);
  const descriptionSource = ov.description ? 'override' : repo.description ? 'repo' : firstParagraph(body) ? 'readme' : 'none';
  const fallback = fallbackPage(repo, files, languages, hasReadme || readmeEmpty);
  const content = hasBody ? body : fallback;

  const releases = rawReleases.map(({ summary, ...release }) => release);
  const data = {
    name: repo.name,
    fullName: repo.full_name,
    title: displayTitle,
    slug,
    description,
    descriptionSource,
    language: repo.language || null,
    languages,
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    size: repo.size ?? 0,
    created: repo.created_at,
    updated: repo.pushed_at,
    url: repo.html_url,
    homepage: repo.homepage || null,
    defaultBranch: repo.default_branch,
    license: licenseName(repo),
    topics: repo.topics || [],
    archived: Boolean(repo.archived),
    fork: Boolean(repo.fork),
    private: Boolean(repo.private),
    group,
    hasReadme,
    readmeEmpty,
    readmeTruncated: truncated,
    docs: [],
    releases,
  };

  const indexSource =
    frontmatter({
      title: displayTitle,
      description: description || `Documentation for ${displayTitle}.`,
      ...(readmeResult.path ? { editUrl: `${repo.html_url}/edit/${repo.default_branch}/${readmeResult.path}` } : {}),
      sidebar: { label: 'Overview', order: 0 },
      head: searchHead(displayTitle, group),
      prev: false,
      next: false,
    }) +
    `${searchText(displayTitle, group)}\n\n` +
    `${factsBlock(data, groupSlug)}\n\n` +
    `${content}\n`;
  await fs.writeFile(path.join(dir, 'index.md'), indexSource);

  if (rawReleases.length) {
    await fs.writeFile(path.join(dir, 'releases.md'), releasePageSource({ ...data, releases: rawReleases }, groupSlug));
  }

  // /docs can be nested. Keep the folder structure so Starlight renders nested sidebar groups.
  // Standalone Starlight sites often keep content at docs/src/content/docs/**; strip that
  // prefix so portal slugs stay clean, and skip the Starlight root index because the repo
  // README already becomes the generated overview page.
  const starlightDocsPrefix = /^docs\/src\/content\/docs\//i;
  const docFiles = files
    .filter((file) => /^docs\/.*\.mdx?$/i.test(file) && !file.split('/').includes('node_modules'))
    .filter((file) => !starlightDocsPrefix.test(file) || !/^index\.mdx?$/i.test(file.replace(starlightDocsPrefix, '')))
    .sort();
  const usedDocs = new Set(['index', 'releases']);
  for (const file of docFiles.slice(0, 120)) {
    const text = await getFile(repo, file);
    if (!text) continue;
    const starlightRel = starlightDocsPrefix.test(file) ? file.replace(starlightDocsPrefix, '') : null;
    const slugSource = starlightRel ? `docs/${starlightRel}` : file;
    let docSlug = docPageSlug(slugSource);
    let n = 2;
    while (usedDocs.has(docSlug)) docSlug = `${docPageSlug(slugSource)}-${n++}`;
    usedDocs.add(docSlug);

    const fm = readFrontmatter(text);
    const body = stripFrontmatter(text);
    const h1 = body.match(/^#\s+(.+)$/m)?.[1]?.trim();
    const fileTitle = path.posix.basename(file).replace(/\.mdx?$/i, '').replace(/[-_]/g, ' ');
    const title = String(fm.title || h1 || fileTitle)
      .replace(/[*_`]/g, '')
      .trim()
      .slice(0, 120);
    const docDir = path.posix.dirname(file);
    const rewritten = cleanReadme(rewriteLinks(body, repo, docDir, new Set(files)));
    const docDescription = truncate(fm.description || firstParagraph(text) || `${title} for ${displayTitle}.`, 220);

    const target = path.join(dir, `${docSlug}.md`);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(
      target,
      frontmatter({
        title,
        description: docDescription,
        editUrl: `${repo.html_url}/edit/${repo.default_branch}/${file}`,
        sidebar: { label: title, order: docSidebarOrder(fm.order, data.docs.length) },
        head: searchHead(displayTitle, group),
        prev: false,
        next: false,
      }) +
        `${searchText(displayTitle, group)}\n\n` +
        (rewritten.trim() || `_This page is empty._\n`),
    );
    data.docs.push({ title, slug: docSlug, path: file });
  }

  console.log(
    `  ok  ${repo.name}${hasReadme ? '' : readmeEmpty ? ' (empty README, generated)' : ' (no README, generated)'}${
      data.docs.length ? ` +${data.docs.length} docs` : ''
    }${releases.length ? ` +${releases.length} releases` : ''}`,
  );
  return data;
}

async function pool(items, size, fn) {
  const results = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        results[idx] = await fn(items[idx]);
      }
    }),
  );
  return results;
}

const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
};

async function writeJsonAtomic(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.${Date.now()}.tmp`);
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`);
  try {
    await fs.rename(tmp, file);
  } catch (error) {
    // Windows can refuse rename-over-existing; fall back to replace carefully.
    if (process.platform === 'win32') {
      await fs.rm(file, { force: true });
      await fs.rename(tmp, file);
    } else {
      throw error;
    }
  } finally {
    await fs.rm(tmp, { force: true }).catch(() => {});
  }
}

/**
 * Replace `target` with `source` without a window where `target` is missing.
 * The old directory is renamed aside first and restored if the new one cannot be
 * moved in (Windows keeps file locks open on a running dev server, for example).
 * Backups live in .sync-tmp so Astro's content glob never sees them.
 */
async function swapDir(source, target) {
  const backup = path.join(TMP_ROOT, `${path.basename(target)}.old-${process.pid}-${Date.now()}`);
  const hadTarget = await fs
    .access(target)
    .then(() => true)
    .catch(() => false);
  if (hadTarget) await fs.rename(target, backup);
  try {
    await fs.rename(source, target);
  } catch (error) {
    if (hadTarget) await fs.rename(backup, target).catch(() => {});
    throw new Error(
      `${error.message}\nCould not replace ${path.relative(ROOT, target)}. ` +
        'Stop the dev server (npm run dev) and run the sync again.',
      { cause: error },
    );
  }
  if (hadTarget) await fs.rm(backup, { recursive: true, force: true }).catch(() => {});
}

export { swapDir, normalizeConfig, writeJsonAtomic };

const hashConfig = (extra = {}) =>
  crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        user: USER,
        overrides: config.overrides || {},
        assign: config.assign || {},
        topicToGroup: config.topicToGroup || {},
        defaultGroup: config.defaultGroup || 'Other',
        includeForks: config.includeForks,
        includePrivate: config.includePrivate,
        includeArchived: config.includeArchived,
        ...extra,
      }),
    )
    .digest('hex');

const contentHash = hashConfig();
// Older versions hashed the hidden list too. Accept those caches once so upgrading
// does not throw away every repo and force a full refetch against the API limit.
const legacyHidden = [...(config.exclude || []), ...(config.hidden || [])];
const legacyHash = hashConfig({ exclude: legacyHidden });

async function main() {
  console.log(`Syncing repositories for ${USER}${TOKEN ? ' (authenticated)' : ' (unauthenticated, 60 req/h limit)'}`);
  const allRepos = await listRepos();
  const hidden = hiddenNames(config);
  const hiddenRepos = allRepos.filter((repo) => hidden.has(repo.name.toLowerCase()));
  const repos = visibleRepos(allRepos, config);
  console.log(`Found ${repos.length} repositories`);
  if (hiddenRepos.length) {
    console.log(`Hidden by repos.config.json (${hiddenRepos.length}): ${hiddenRepos.map((r) => r.name).join(', ')}`);
  }
  for (const name of config.hidden || []) {
    if (!allRepos.some((r) => r.name.toLowerCase() === String(name).toLowerCase())) {
      console.log(`  note: "${name}" is listed in "hidden" but is not a repository of ${USER}`);
    }
  }

  const cache = await readJson(CACHE_FILE, null);
  const cacheUsable =
    !FULL_SYNC &&
    cache &&
    cache.version === 2 &&
    cache.user === USER &&
    (cache.configHash === contentHash || cache.configHash === legacyHash);
  if (FULL_SYNC) console.log('Full sync requested; ignoring .sync-cache.json');
  else if (!cacheUsable) console.log('No usable sync cache; fetching every repository');

  const staleTmp = await fs.readdir(path.dirname(OUT_DATA)).catch(() => []);
  for (const name of staleTmp) {
    if (/^\.(repos|groups|meta)\.json\..*\.tmp$/.test(name)) {
      await fs.rm(path.join(path.dirname(OUT_DATA), name), { force: true }).catch(() => {});
    }
  }
  await fs.rm(TMP_ROOT, { recursive: true, force: true });
  await fs.mkdir(TMP_DOCS, { recursive: true });
  await fs.mkdir(TMP_GROUPS, { recursive: true });
  await fs.mkdir(path.dirname(OUT_DATA), { recursive: true });

  const entries = assignSlugs(repos);
  let skipped = 0;

  const data = await pool(entries, 4, async (entry) => {
    const { repo, slug } = entry;
    const cached = cacheUsable ? cache.repos?.[repo.name] : null;
    const cachedGroup = cached ? resolveGroup(repo, config) : null;
    const cachedDir = cached ? path.join(OUT_DOCS, cached.data?.slug || slug) : null;

    if (
      cached &&
      cached.pushedAt === repo.pushed_at &&
      cached.data &&
      cachedGroup === cached.data.group &&
      cachedDir &&
      (await fs
        .access(path.join(cachedDir, 'index.md'))
        .then(() => true)
        .catch(() => false))
    ) {
      await fs.cp(cachedDir, path.join(TMP_DOCS, slug), { recursive: true });
      const ov = config.overrides?.[repo.name] ?? {};
      const refreshed = {
        ...cached.data,
        name: repo.name,
        fullName: repo.full_name,
        title: ov.title || repo.name,
        slug,
        description: ov.description ? truncate(ov.description, 220) : cached.data.description || truncate(repo.description || '', 220),
        stars: repo.stargazers_count ?? 0,
        forks: repo.forks_count ?? 0,
        topics: repo.topics || [],
        archived: Boolean(repo.archived),
        fork: Boolean(repo.fork),
        private: Boolean(repo.private),
        homepage: repo.homepage || null,
        defaultBranch: repo.default_branch,
        license: licenseName(repo),
        updated: repo.pushed_at,
        group: cachedGroup,
      };
      skipped++;
      console.log(`  cache ${repo.name}`);
      return refreshed;
    }

    try {
      return await processRepo(entry);
    } catch (error) {
      console.warn(`  fail ${repo.name}: ${error.message}`);
      throw error;
    }
  });

  data.sort((a, b) => a.name.localeCompare(b.name));
  const groups = buildGroups(data, config);
  for (const group of groups) {
    await fs.writeFile(path.join(TMP_GROUPS, `${group.slug}.mdx`), groupPageSource(group));
  }

  // Swap the freshly built pages in without ever leaving the site without content.
  // Each old directory is moved aside first, so a failed move can be rolled back.
  await swapDir(TMP_DOCS, OUT_DOCS);
  await swapDir(TMP_GROUPS, OUT_GROUPS);
  await fs.rm(TMP_ROOT, { recursive: true, force: true });

  const syncedAt = new Date().toISOString();
  await writeJsonAtomic(OUT_DATA, data);
  await writeJsonAtomic(OUT_GROUP_DATA, groups);
  await writeJsonAtomic(OUT_META, { user: USER, syncedAt, repoCount: data.length, groupCount: groups.length });
  await writeJsonAtomic(CACHE_FILE, {
    version: 2,
    user: USER,
    configHash: contentHash,
    syncedAt,
    repos: Object.fromEntries(data.map((repo) => [repo.name, { pushedAt: repo.updated, data: repo }])),
  });

  const other = data.filter((repo) => repo.group === (config.defaultGroup || 'Other'));
  if (other.length) {
    console.log(
      `\n${other.length} repos are in "${config.defaultGroup || 'Other'}". Assign them in repos.config.json ("assign") or add a GitHub topic:`,
    );
    for (const repo of other) console.log(`  - ${repo.name}${repo.language ? ` (${repo.language})` : ''}`);
  }

  console.log(`\nRepo -> group`);
  for (const repo of data) console.log(`  ${repo.name.padEnd(28)} ${repo.group}`);
  console.log(
    `\nWrote ${data.length} repos in ${groups.length} groups${skipped ? ` (${skipped} from cache)` : ''}`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch(async (error) => {
    console.error(`\nSync failed: ${formatRateLimitError(error, { tokenPresent: Boolean(TOKEN) })}`);
    console.error('Previously generated docs were left untouched.');
    await fs.rm(TMP_ROOT, { recursive: true, force: true }).catch(() => {});
    process.exit(1);
  });
}

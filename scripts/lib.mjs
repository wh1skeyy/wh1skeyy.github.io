/**
 * Markdown + content helpers for the repo sync. Kept dependency-free and free of
 * I/O so they can be imported by tests without running the sync.
 */
import path from 'node:path';
import { slugify } from './groups.mjs';

const FENCE = /^\s{0,3}(`{3,}|~{3,})/;

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Trim to a maximum length without cutting a word in half. */
export function truncate(text, max = 220) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:!?-]+$/, '')}…`;
}

export function stripFrontmatter(md) {
  return String(md ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

/**
 * Read simple `key: value` pairs from a leading YAML frontmatter block.
 * Only string-ish values are supported; anything else is ignored.
 */
export function readFrontmatter(md) {
  const text = String(md ?? '').replace(/^\uFEFF/, '');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.+)$/);
    if (!pair) continue;
    let value = pair[2].trim();
    if (/^["'].*["']$/.test(value)) value = value.slice(1, -1);
    else if (/^[\[{]/.test(value)) continue;
    fields[pair[1]] = value.replace(/\\"/g, '"').trim();
  }
  return fields;
}

function stripDangerousHtml(md) {
  return md
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|style|iframe|object|embed)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/((?:href|src)\s*=\s*["'])\s*javascript:[^"']*(["'])/gi, '$1#$2');
}

/** Remove rows that are nothing but shields.io / badge images. */
function stripBadgeRows(md) {
  return md
    .split('\n')
    .filter((line) => {
      if (!/shields\.io|badge|badgen/i.test(line)) return true;
      const leftover = line
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/<[^>]+>/g, '')
        .trim();
      return leftover !== '';
    })
    .join('\n');
}

const FENCE_ALIASES = {
  env: 'bash',
  dotenv: 'bash',
  console: 'bash',
  plaintext: 'txt',
  text: 'txt',
  jsonc: 'json',
  md: 'markdown',
  yml: 'yaml',
};

/** Keep Expressive Code from warning about common fence-language aliases. */
function normalizeFenceLine(line) {
  const match = line.match(/^(\s{0,3}(?:`{3,}|~{3,}))([A-Za-z0-9_+-]+)(.*)$/);
  if (!match) return line;
  const alias = FENCE_ALIASES[match[2].toLowerCase()];
  return alias ? `${match[1]}${alias}${match[3]}` : line;
}

/**
 * Clean a README for use as a Starlight page:
 * - strip YAML frontmatter, HTML comments and dangerous tags
 * - drop badge-only rows
 * - drop the first H1 (the page title renders it) and demote any other H1
 * - never touch `# comments` inside fenced code blocks
 */
export function cleanReadme(md, options = {}) {
  if (!md) return '';
  let text = String(md).replace(/\r\n?/g, '\n');
  text = stripFrontmatter(text);
  text = text.replace(/<!--[\s\S]*?-->/g, '');
  text = stripDangerousHtml(text);
  if (options.badges !== false) text = stripBadgeRows(text);

  const lines = text.split('\n');
  const out = [];
  let fence = null;
  let removedH1 = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(FENCE);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fence) {
        fence = { char: marker[0], length: marker.length };
        out.push(normalizeFenceLine(line));
      } else if (marker[0] === fence.char && marker.length >= fence.length) {
        fence = null;
        out.push(line);
      } else {
        out.push(line);
      }
      continue;
    }
    if (fence) {
      out.push(line);
      continue;
    }

    // Setext H1: a non-empty line underlined with ===.
    if (
      !removedH1 &&
      i + 1 < lines.length &&
      /^\s*=+\s*$/.test(lines[i + 1]) &&
      line.trim() &&
      !/^\s*[-*+>|]/.test(line)
    ) {
      removedH1 = true;
      i++;
      while (out.length && out[out.length - 1].trim() === '') out.pop();
      continue;
    }

    if (/^\s{0,3}#\s+/.test(line)) {
      const heading = line.replace(/^\s{0,3}/, '');
      if (!removedH1) {
        removedH1 = true;
        continue;
      }
      out.push(heading.replace(/^#\s+/, '## '));
      continue;
    }

    out.push(line);
  }

  return `${out.join('\n').replace(/^\n+/, '').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

function splitFenceState(line, fence) {
  const match = line.match(FENCE);
  if (!match) return fence;
  const marker = match[1];
  if (!fence) return { char: marker[0], length: marker.length };
  return marker[0] === fence.char && marker.length >= fence.length ? null : fence;
}

function rewriteOnePath(target, repo, dir, tree, kind) {
  if (!target) return null;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return null;
  if (target.startsWith('data:')) return null;

  const hashIndex = target.indexOf('#');
  const queryIndex = target.indexOf('?');
  const cut = [hashIndex, queryIndex].filter((i) => i >= 0);
  const end = cut.length ? Math.min(...cut) : target.length;
  const rawPath = target.slice(0, end);
  const suffix = target.slice(end);
  if (!rawPath) return null;

  let clean = rawPath.replace(/^<|>$/g, '').replace(/^\.\//, '');
  const isRoot = clean.startsWith('/');
  if (isRoot) clean = clean.slice(1);

  const joined = isRoot ? clean : path.posix.normalize(path.posix.join(dir || '', clean));
  const norm = joined === '.' ? '' : joined.replace(/^\.\//, '');
  const safeDecode = (value) => {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };
  const encoded = norm
    .split('/')
    .map((part) => encodeURIComponent(safeDecode(part).trim()))
    .join('/');

  const files = tree instanceof Set ? tree : new Set(tree || []);
  const isKnownFile = files.has(norm);
  const isKnownDir = norm === '' || [...files].some((file) => file.startsWith(`${norm}/`));
  const looksLikeFile = /\.[a-z0-9]{1,10}$/i.test(norm);
  const directory = isKnownFile ? false : isKnownDir ? true : !looksLikeFile;

  const blob = `https://github.com/${repo.full_name}/blob/${repo.default_branch}/`;
  const raw = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/`;
  const treeBase = `https://github.com/${repo.full_name}/tree/${repo.default_branch}/`;

  if (kind === 'image') return raw + encoded + suffix;
  return (directory ? treeBase : blob) + encoded + suffix;
}

/**
 * Rewrite relative links/images so they resolve on GitHub instead of on the docs
 * site. Fenced code blocks are left untouched. A file tree (array/set of paths)
 * makes directory links use /tree/ instead of /blob/.
 */
export function rewriteLinks(md, repo, dir = '', tree = null) {
  if (!md) return '';
  const files = tree instanceof Set ? tree : new Set(tree || []);
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  let fence = null;

  const rewriteLine = (line) => {
    let out = line;

    // Markdown images.
    out = out.replace(/!\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^)\s]+))\s*((?:"[^"]*"|'[^']*')?)\s*\)/g, (m, alt, angle, plain, title) => {
      const url = rewriteOnePath(angle || plain, repo, dir, files, 'image');
      return url ? `![${alt}](${url}${title ? ` ${title}` : ''})` : m;
    });

    // Markdown links (but not images).
    out = out.replace(/(?<!!)\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^)\s]+))\s*((?:"[^"]*"|'[^']*')?)\s*\)/g, (m, text, angle, plain, title) => {
      const url = rewriteOnePath(angle || plain, repo, dir, files, 'link');
      return url ? `[${text}](${url}${title ? ` ${title}` : ''})` : m;
    });

    // Reference-style link definitions: [label]: path "title"
    out = out.replace(/^(\s*\[[^\]]+\]:\s*)(\S+)(.*)$/, (m, start, target, rest) => {
      const url = rewriteOnePath(target, repo, dir, files, 'link');
      return url ? `${start}${url}${rest}` : m;
    });

    // HTML images and links.
    out = out.replace(/(<img\b[^>]*\ssrc\s*=\s*")([^"]+)(")/gi, (m, a, src, b) => {
      const url = rewriteOnePath(src, repo, dir, files, 'image');
      return url ? a + url + b : m;
    });
    out = out.replace(/(<img\b[^>]*\ssrc\s*=\s*')([^']+)(')/gi, (m, a, src, b) => {
      const url = rewriteOnePath(src, repo, dir, files, 'image');
      return url ? a + url + b : m;
    });
    out = out.replace(/(<a\b[^>]*\shref\s*=\s*")([^"]+)(")/gi, (m, a, href, b) => {
      const url = rewriteOnePath(href, repo, dir, files, 'link');
      return url ? a + url + b : m;
    });
    out = out.replace(/(<a\b[^>]*\shref\s*=\s*')([^']+)(')/gi, (m, a, href, b) => {
      const url = rewriteOnePath(href, repo, dir, files, 'link');
      return url ? a + url + b : m;
    });

    return out;
  };

  return lines
    .map((line) => {
      if (fence) {
        fence = splitFenceState(line, fence);
        return line;
      }
      if (FENCE.test(line)) {
        fence = splitFenceState(line, null);
        return line;
      }
      return rewriteLine(line);
    })
    .join('\n');
}

/** Plain first paragraph, useful as a page/repo description. */
export function firstParagraph(md) {
  if (!md) return '';
  const text = String(md)
    .replace(/```[\s\S]*?```/g, '\n\n')
    .replace(/~~~[\s\S]*?~~~/g, '\n\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}#{1,6}\s+.*$/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/[*_`~]/g, '');

  const paragraph = text
    .split(/\n{2,}/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .find((s) => s.length > 12);
  return truncate(paragraph || '', 220);
}

const EXTENSIONS = {
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript',
  '.mts': 'TypeScript',
  '.cts': 'TypeScript',
  '.js': 'JavaScript',
  '.jsx': 'JavaScript',
  '.mjs': 'JavaScript',
  '.cjs': 'JavaScript',
  '.py': 'Python',
  '.ipynb': 'Jupyter Notebook',
  '.java': 'Java',
  '.kt': 'Kotlin',
  '.c': 'C',
  '.h': 'C',
  '.cpp': 'C++',
  '.hpp': 'C++',
  '.cs': 'C#',
  '.go': 'Go',
  '.rs': 'Rust',
  '.rb': 'Ruby',
  '.php': 'PHP',
  '.swift': 'Swift',
  '.lua': 'Lua',
  '.r': 'R',
  '.sql': 'SQL',
  '.html': 'HTML',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.svelte': 'Svelte',
  '.vue': 'Vue',
  '.astro': 'Astro',
  '.sh': 'Shell',
  '.ps1': 'PowerShell',
  '.ino': 'Arduino',
  '.asm': 'Assembly',
  '.vhd': 'VHDL',
};

export function languageFromPath(file) {
  const ext = path.posix.extname(String(file)).toLowerCase();
  return EXTENSIONS[ext] || null;
}

/** Primary language first, then the most common languages found in the tree. */
export function collectLanguages(files, primary) {
  const counts = new Map();
  for (const file of files || []) {
    const lang = languageFromPath(file);
    if (lang) counts.set(lang, (counts.get(lang) || 0) + 1);
  }
  const ordered = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([l]) => l);
  if (primary && !ordered.includes(primary)) ordered.unshift(primary);
  else if (primary) {
    ordered.splice(ordered.indexOf(primary), 1);
    ordered.unshift(primary);
  }
  return ordered.slice(0, 6);
}

function topLevelSummary(files) {
  const dirs = new Map();
  const rootFiles = [];
  for (const file of files) {
    const [first, ...rest] = file.split('/');
    if (rest.length) dirs.set(first, (dirs.get(first) || 0) + 1);
    else rootFiles.push(first);
  }
  const items = [
    ...[...dirs].map(([name, count]) => ({ name: `${name}/`, count })),
    ...rootFiles.map((name) => ({ name, count: 1 })),
  ];
  return items.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function detectSetup(files) {
  const lower = files.map((f) => f.toLowerCase());
  const has = (name) => lower.includes(name);
  if (has('package.json')) return 'This looks like a Node.js project. Install the dependencies with `npm install`, then check `package.json` for the available scripts.';
  if (has('requirements.txt')) return 'This looks like a Python project. Create a virtual environment, then install the dependencies with `pip install -r requirements.txt`.';
  if (has('pyproject.toml')) return 'This looks like a Python project. Install it with `pip install .` (or `uv sync` if it uses `uv`).';
  if (has('cargo.toml')) return 'This looks like a Rust project. Build it with `cargo build` and run it with `cargo run`.';
  if (has('go.mod')) return 'This looks like a Go project. Build it with `go build ./...` and run the relevant command.';
  if (has('dockerfile') || has('docker-compose.yml')) return 'A container setup is included. Start with `docker compose up` and read the Dockerfile for the build steps.';
  if (lower.some((f) => f.endsWith('.ipynb'))) return 'The work is in Jupyter notebooks. Open the notebooks in Jupyter Lab or Google Colab and run the cells from top to bottom.';
  if (has('index.html')) return 'Open `index.html` in a browser, or serve the folder with any static file server.';
  if (has('makefile')) return 'A Makefile is included. Run `make` to see the available targets.';
  return null;
}

function fileTreeBlock(files, limit = 80) {
  const shown = files.slice(0, limit);
  const more = files.length - shown.length;
  return [
    '```text',
    ...shown,
    ...(more > 0 ? [`… and ${more} more file${more === 1 ? '' : 's'}`] : []),
    '```',
  ].join('\n');
}

/**
 * Build a useful page for a repository with no README (or an empty one) from
 * its file tree and language instead of leaving a stub.
 */
export function fallbackPage(repo, files = [], languages = [], hasReadme = false) {
  const name = repo.name || repo.full_name || 'this repository';
  const sorted = [...new Set(files)].sort();
  const empty = repo.size === 0 || sorted.length === 0;
  const intro = hasReadme
    ? 'The README for this repository is empty, so this overview is generated from the repository file tree.'
    : 'No README has been added yet, so this overview is generated from the repository file tree.';

  if (empty) {
    return [
      '## Empty repository',
      '',
      `**${name}** does not have any commits yet. Once code and a README are pushed, this page will update on the next sync.`,
      '',
      `Create the first file at [${repo.full_name}](${repo.html_url}) and the next sync will build the page from it.`,
      '',
    ].join('\n');
  }

  const summary = topLevelSummary(sorted);
  const dirs = summary.filter((item) => item.name.endsWith('/'));
  const setup = detectSetup(sorted);
  const langs = languages.length ? languages.join(', ') : repo.language || 'not detected';

  const lines = [
    '## Overview',
    '',
    intro,
    '',
    '### What is in the repository',
    '',
    `- **${sorted.length}** file${sorted.length === 1 ? '' : 's'} across **${dirs.length}** top-level folder${dirs.length === 1 ? '' : 's'}.`,
    `- **Languages:** ${langs}.`,
    `- **Default branch:** \`${repo.default_branch || 'main'}\`.`,
    '',
    '### Top-level layout',
    '',
    '| Path | Files |',
    '| --- | ---: |',
    ...summary.slice(0, 24).map((item) => `| \`${item.name.replaceAll('|', '\\|')}\` | ${item.count} |`),
    '',
  ];

  if (setup) lines.push('### Getting started', '', setup, '');
  lines.push('### Files', '', fileTreeBlock(sorted), '');
  lines.push(`Browse the full tree at [github.com/${repo.full_name}](${repo.html_url}).`, '');
  return lines.join('\n');
}

/** A reserved filename would otherwise collide with the repo overview/releases pages. */
export function docPageSlug(relativePath) {
  const withoutExt = String(relativePath).replace(/^docs\//i, '').replace(/\.mdx?$/i, '');
  const segments = withoutExt.split('/').filter(Boolean).map((segment) => slugify(segment) || 'page');
  let slug = segments.join('/');
  if (!slug) slug = 'docs';
  if (/^index$/i.test(slug)) return 'docs-index';
  if (/^readme$/i.test(slug)) return 'docs-readme';
  if (/^releases$/i.test(slug)) return 'docs-releases';
  return slug;
}

function yamlValue(value) {
  if (value === undefined) return null;
  return JSON.stringify(value);
}

/** Serialise a Starlight frontmatter object as valid YAML (JSON is a YAML subset). */
export function frontmatter(fields) {
  const lines = Object.entries(fields)
    .map(([key, value]) => {
      const encoded = yamlValue(value);
      return encoded === null ? null : `${key}: ${encoded}`;
    })
    .filter(Boolean);
  return `---\n${lines.join('\n')}\n---\n\n`;
}

/** Pagefind reads these meta tags, and the hidden text gives it body terms too. */
export function searchHead(repo, group) {
  return [
    { tag: 'meta', attrs: { name: 'repo', content: repo } },
    { tag: 'meta', attrs: { name: 'group', content: group } },
  ];
}

/**
 * Sidebar position for a repo doc page. A page may pin itself with `order: 1`
 * (1 = first) in its own frontmatter; every other page keeps the usual
 * discovery position, so existing sites do not get reshuffled.
 */
export function docSidebarOrder(frontmatterOrder, index) {
  const explicit = Number.parseInt(frontmatterOrder, 10);
  if (Number.isFinite(explicit) && explicit > 0) return Math.min(explicit, 9);
  return 10 + index;
}

export function formatRateLimitError(error, { tokenPresent = false } = {}) {
  const message = String(error?.message || error || '');
  if (!/rate limit hit/i.test(message)) return message;
  const reset = message.match(/\(resets ([^)]+)\)/)?.[1];
  if (tokenPresent) {
    return `GitHub rate limit hit${reset ? ` (resets ${reset})` : ''}. Authenticated requests are limited too; wait for the reset, retry later, or reduce sync scope.`;
  }
  return `GitHub rate limit hit${reset ? ` (resets ${reset})` : ''}. Set GITHUB_TOKEN for a higher limit. For GitHub Actions, pass GITHUB_TOKEN or REPO_DOCS_TOKEN to the sync step.`;
}

export function searchText(repo, group) {
  return `<p class="sr-only">Repository: ${escapeHtml(repo)}. Group: ${escapeHtml(group)}.</p>`;
}

/** Facts block for the repo overview page. */
export function factsBlock(data, groupSlug) {
  const rows = [];
  const add = (label, value) => {
    if (value === undefined || value === null || value === '') return;
    rows.push(`<div class="fact"><dt>${escapeHtml(label)}</dt><dd>${value}</dd></div>`);
  };

  add('Group', `<a href="../../groups/${escapeHtml(groupSlug)}/">${escapeHtml(data.group)}</a>`);
  add('Language', escapeHtml(data.languages?.length ? data.languages.slice(0, 4).join(', ') : data.language || 'not detected'));
  add('License', escapeHtml(data.license || 'none declared'));
  add('Stars', escapeHtml(String(data.stars ?? 0)));
  add('Forks', escapeHtml(String(data.forks ?? 0)));
  if (data.updated) {
    add(
      'Last push',
      `<time datetime="${escapeHtml(data.updated)}">${escapeHtml(new Date(data.updated).toISOString().slice(0, 10))}</time>`,
    );
  }
  if (data.topics?.length) {
    add(
      'Topics',
      `<span class="topics">${data.topics
        .map((topic) => `<span class="topic">${escapeHtml(topic)}</span>`)
        .join(' ')}</span>`,
    );
  }

  const links = [
    `<a href="${escapeHtml(data.url)}">GitHub</a>`,
    data.homepage ? `<a href="${escapeHtml(data.homepage)}">Live site</a>` : null,
    `<a href="${escapeHtml(data.url)}/issues">Issues</a>`,
    data.releases?.length ? '<a href="releases/">Releases</a>' : null,
  ].filter(Boolean);
  add('Links', links.join(' · '));

  return [
    '<div class="repo-facts not-content">',
    '<dl>',
    ...rows,
    '</dl>',
    '</div>',
  ].join('\n');
}

/** Per-repo releases page. Only generated when the repo has releases. */
export function releasePageSource(data, groupSlug) {
  const releases = data.releases || [];
  const body = releases
    .map((release) => {
      const date = release.publishedAt
        ? `<time datetime="${escapeHtml(release.publishedAt)}">${escapeHtml(release.publishedAt.slice(0, 10))}</time>`
        : 'undated';
      const name = release.name || release.tag || 'Release';
      const excerpt = release.summary ? firstParagraph(release.summary) : '';
      return [
        `## ${name.replace(/^#+\s*/, '')}`,
        '',
        `${date} · [\`${release.tag || 'tag'}\`](${release.url})${release.prerelease ? ' · pre-release' : ''}`,
        '',
        excerpt || 'No release notes were provided.',
        '',
      ].join('\n');
    })
    .join('\n');

  return (
    frontmatter({
      title: 'Releases',
      description: `Release notes for ${data.title || data.name}.`,
      sidebar: { label: 'Releases', order: 80 },
      head: searchHead(data.title || data.name, data.group),
      prev: false,
      next: false,
    }) +
    `${searchText(data.title || data.name, data.group)}\n\n` +
    `${body}\n`
  );
}

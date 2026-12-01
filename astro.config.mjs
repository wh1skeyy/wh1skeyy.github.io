// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import fs from 'node:fs';
import { sortRepos } from './scripts/groups.mjs';
import rehypeLazyImages from './scripts/rehype-lazy-images.mjs';

const USER = process.env.GITHUB_USER || 'wh1skeyy';
const SITE = process.env.SITE_URL || `https://${USER}.github.io`;
const BASE = process.env.BASE_PATH || '/';

/** Sidebar is generated from the synced repo list, so new repos appear with no manual edits. */
function loadRepos() {
  try {
    return JSON.parse(fs.readFileSync(new URL('./src/data/repos.json', import.meta.url), 'utf8'));
  } catch {
    return [];
  }
}

function loadGroups() {
  try {
    return JSON.parse(fs.readFileSync(new URL('./src/data/groups.json', import.meta.url), 'utf8'));
  } catch {
    return [];
  }
}

const repos = loadRepos();
const groups = loadGroups();

/**
 * Starlight renders every sidebar group as a <details>. Keep every group closed
 * except the ancestors of the current page, so a long sidebar stays usable.
 */
const sidebarOpenScript = `
document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('.sidebar-content');
  if (!sidebar) return;
  const current = sidebar.querySelector('a[aria-current="page"]');
  const open = new Set();
  if (current) {
    let node = current.closest('details');
    while (node) {
      open.add(node);
      node = node.parentElement ? node.parentElement.closest('details') : null;
    }
  }
  sidebar.querySelectorAll('details').forEach((details) => {
    details.open = open.has(details);
  });
});
`;

export default defineConfig({
  site: SITE,
  base: BASE,
  // The dev toolbar is a debugging overlay, not part of the design. Off everywhere.
  devToolbar: { enabled: false },
  // README fences often use shell-ish aliases Shiki does not ship with. Starlight's
  // Expressive Code integration reads these aliases from Astro's markdown config.
  markdown: {
    rehypePlugins: [rehypeLazyImages],
    shikiConfig: {
      langAlias: {
        env: 'bash',
        dotenv: 'bash',
        console: 'bash',
        plaintext: 'txt',
        text: 'txt',
        jsonc: 'json',
        md: 'markdown',
        yml: 'yaml',
      },
    },
  },
  integrations: [
    starlight({
      title: `${USER}/docs`,
      description: `Documentation for every repository on github.com/${USER}.`,
      social: [{ icon: 'github', label: 'GitHub', href: `https://github.com/${USER}` }],
      customCss: ['./src/styles/fonts.css', './src/styles/theme.css'],
      components: {
        Footer: './src/components/Footer.astro',
        Head: './src/components/Head.astro',
        Search: './src/components/Search.astro',
      },
      expressiveCode: {
        styleOverrides: { borderRadius: '0' },
      },
      pagefind: true,
      head: [{ tag: 'script', content: sidebarOpenScript }],
      sidebar: [
        {
          label: 'Overview',
          items: [
            { label: 'All repositories', link: '/' },
            { label: 'Changelog', link: '/changelog/' },
          ],
        },
        // One top-level section per non-empty group. The client script opens only
        // the section that contains the page you are reading.
        ...groups.map((g) => ({
          label: g.name,
          collapsed: true,
          items: [
            { label: 'Group overview', link: `/groups/${g.slug}/` },
            ...sortRepos(
              repos.filter((r) => r.group === g.name),
              g,
            ).map((r) => ({
              label: r.title || r.name,
              collapsed: true,
              autogenerate: { directory: `repos/${r.slug}` },
            })),
          ],
        })),
      ],
      lastUpdated: false,
      pagination: true,
    }),
  ],
});

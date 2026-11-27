import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveGroup, buildGroups, slugify, sortRepos, groupPageSource } from '../scripts/groups.mjs';

const config = {
  defaultGroup: 'Other',
  groups: [
    { name: 'Web apps', description: 'web', order: ['Scheduler'] },
    { name: 'Trading & fintech' },
  ],
  assign: { Scheduler: 'Web apps' },
  topicToGroup: { trading: 'Trading & fintech', firmware: 'Hardware' },
  overrides: { Special: { group: 'Pinned' } },
};

test('override beats assign beats topic beats default', () => {
  assert.equal(resolveGroup({ name: 'Special', topics: ['trading'] }, { ...config, assign: { special: 'Web apps' } }), 'Pinned');
  assert.equal(resolveGroup({ name: 'scheduler', topics: ['trading'] }, config), 'Web apps');
  assert.equal(resolveGroup({ name: 'bot', topics: ['x', 'Trading'] }, config), 'Trading & fintech');
  assert.equal(resolveGroup({ name: 'misc', topics: [] }, config), 'Other');
});

test('buildGroups orders configured, then extras A-Z, then default; drops empty groups', () => {
  const repos = [
    { group: 'Other' }, { group: 'Hardware' }, { group: 'Web apps' }, { group: 'Web apps' }, { group: 'Pinned' },
  ];
  const g = buildGroups(repos, config);
  assert.deepEqual(g.map((x) => x.name), ['Web apps', 'Hardware', 'Pinned', 'Other']);
  assert.equal(g[0].count, 2);
  assert.equal(g[0].description, 'web');
  assert.deepEqual(g[0].order, ['Scheduler']);
});

test('buildGroups collects the languages used in each group', () => {
  const repos = [
    { group: 'Web apps', language: 'TypeScript', languages: ['TypeScript', 'CSS'] },
    { group: 'Web apps', language: 'Python', languages: ['Python', 'TypeScript'] },
  ];
  const g = buildGroups(repos, { ...config, defaultGroup: 'Other' });
  assert.deepEqual(g[0].languages, ['TypeScript', 'CSS', 'Python']);
});

test('sortRepos pins order first, then most recently pushed, then name', () => {
  const repos = [
    { name: 'old', updated: '2025-01-01T00:00:00Z' },
    { name: 'new', updated: '2026-01-01T00:00:00Z' },
    { name: 'Scheduler', updated: '2024-01-01T00:00:00Z' },
    { name: 'same-a', updated: '2026-01-01T00:00:00Z' },
  ];
  assert.deepEqual(
    sortRepos(repos, { order: ['scheduler'] }).map((r) => r.name),
    ['Scheduler', 'new', 'same-a', 'old'],
  );
  assert.deepEqual(sortRepos(repos, {}).map((r) => r.name), ['new', 'same-a', 'old', 'Scheduler']);
});

test('slugify handles ampersands and spaces', () => {
  assert.equal(slugify('Trading & fintech'), 'trading-and-fintech');
  assert.equal(slugify('Web apps'), 'web-apps');
  assert.equal(slugify('Data & ML'), 'data-and-ml');
});

test('group page source is valid frontmatter plus a RepoGrid', () => {
  const src = groupPageSource({ name: 'Trading & fintech', description: 'bots "and" more' });
  assert.match(src, /^---\ntitle: "Trading & fintech"/);
  assert.match(src, /description: "bots \\"and\\" more"/);
  assert.match(src, /<RepoGrid group=\{"Trading & fintech"\} \/>/);
  assert.match(src, /head: \[\{"tag":"meta","attrs":\{"name":"group","content":"Trading & fintech"\}\}\]/);
});

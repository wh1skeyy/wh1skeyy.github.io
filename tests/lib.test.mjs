import test from 'node:test';
import assert from 'node:assert/strict';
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
} from '../scripts/lib.mjs';

const repo = {
  full_name: 'wh1skeyy/demo',
  default_branch: 'trunk',
  name: 'demo',
  html_url: 'https://github.com/wh1skeyy/demo',
  size: 10,
};

const tree = new Set(['README.md', 'docs/setup.md', 'docs/guide/index.md', 'img/shot.png', 'src/config.js']);

test('rewriteLinks points images at raw and links at GitHub', () => {
  const out = rewriteLinks(
    [
      '![screenshot](img/shot.png)',
      '[setup](docs/setup.md)',
      '[docs](docs/)',
      '[source](src/config.js#L10)',
      '[home](/README.md)',
    ].join('\n'),
    repo,
    '',
    tree,
  );
  assert.match(out, /!\[screenshot\]\(https:\/\/raw\.githubusercontent\.com\/wh1skeyy\/demo\/trunk\/img\/shot\.png\)/);
  assert.match(out, /\[setup\]\(https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/docs\/setup\.md\)/);
  assert.match(out, /\[docs\]\(https:\/\/github\.com\/wh1skeyy\/demo\/tree\/trunk\/docs\/\)/);
  assert.match(out, /\[source\]\(https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/src\/config\.js#L10\)/);
  assert.match(out, /\[home\]\(https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/README\.md\)/);
});

test('rewriteLinks leaves external links, anchors and code blocks alone', () => {
  const md = [
    '[external](https://example.com/a)',
    '[anchor](#install)',
    '```md',
    '[inside](docs/setup.md)',
    '```',
    '~~~',
    '<img src="img/shot.png">',
    '~~~',
  ].join('\n');
  const out = rewriteLinks(md, repo, '', tree);
  assert.match(out, /\[external\]\(https:\/\/example\.com\/a\)/);
  assert.match(out, /\[anchor\]\(#install\)/);
  assert.match(out, /\[inside\]\(docs\/setup\.md\)/);
  assert.match(out, /<img src="img\/shot\.png">/);
});

test('rewriteLinks handles HTML, titles, reference links and spaces', () => {
  const out = rewriteLinks(
    [
      '<img src="../img/shot.png" alt="x">',
      '<a href="setup.md">setup</a>',
      '[setup](setup.md "Setup guide")',
      '[ref]: setup.md',
      '[space](Some%20File.md)',
    ].join('\n'),
    repo,
    'docs',
    tree,
  );
  assert.match(out, /<img src="https:\/\/raw\.githubusercontent\.com\/wh1skeyy\/demo\/trunk\/img\/shot\.png"/);
  assert.match(out, /<a href="https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/docs\/setup\.md">setup<\/a>/);
  assert.match(out, /\[setup\]\(https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/docs\/setup\.md "Setup guide"\)/);
  assert.match(out, /\[ref\]: https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/docs\/setup\.md/);
  assert.match(out, /Some%20File\.md/);
});

test('rewriteLinks decides directories from the tree instead of the extension', () => {
  const out = rewriteLinks('[readme](README.md) [folder](docs/guide)', repo, '', tree);
  assert.match(out, /\[readme\]\(https:\/\/github\.com\/wh1skeyy\/demo\/blob\/trunk\/README\.md\)/);
  assert.match(out, /\[folder\]\(https:\/\/github\.com\/wh1skeyy\/demo\/tree\/trunk\/docs\/guide\)/);
});

test('cleanReadme drops the first H1 and demotes later ones', () => {
  const md = [
    '<p align="center"><img src="logo.png"></p>',
    '',
    '# Demo project',
    '',
    'Intro text.',
    '',
    '# Another heading',
    '',
    'Body.',
  ].join('\n');
  const out = cleanReadme(md);
  assert.doesNotMatch(out, /^# Demo project/m);
  assert.match(out, /^## Another heading/m);
  assert.match(out, /Intro text\./);
});

test('cleanReadme does not treat # comments inside fences as headings', () => {
  const md = [
    '# Title',
    '',
    '```bash',
    '# install the dependencies',
    'npm install',
    '```',
    '',
    '## Keep me',
  ].join('\n');
  const out = cleanReadme(md);
  assert.match(out, /```bash\n# install the dependencies\nnpm install\n```/);
  assert.match(out, /## Keep me/);
});

test('cleanReadme handles frontmatter, comments, badges, scripts and setext headings', () => {
  const md = [
    '---',
    'title: ignored',
    '---',
    '<!-- hidden -->',
    '[![build](https://img.shields.io/badge/build-passing-green)](https://example.com)',
    'Setext title',
    '============',
    '',
    '<script>alert(1)</script>',
    'Hello <a href="javascript:alert(1)">there</a>.',
  ].join('\n');
  const out = cleanReadme(md);
  assert.doesNotMatch(out, /title: ignored/);
  assert.doesNotMatch(out, /hidden/);
  assert.doesNotMatch(out, /shields\.io/);
  assert.doesNotMatch(out, /Setext title/);
  assert.doesNotMatch(out, /<script>/);
  assert.doesNotMatch(out, /javascript:/);
  assert.match(out, /Hello <a href="#">there<\/a>\./);
});

test('cleanReadme leaves an unclosed fence alone at the end of the file', () => {
  const out = cleanReadme('# Title\n\n```sh\n# not a heading\n');
  assert.match(out, /```sh\n# not a heading/);
});

test('firstParagraph and truncate make short plain descriptions', () => {
  assert.equal(
    firstParagraph('# Title\n\nA short **plain** description with [a link](https://example.com).\n\nMore.'),
    'A short plain description with a link.',
  );
  assert.equal(truncate('one two three four', 10), 'one two…');
  assert.equal(truncate('short', 10), 'short');
});

test('fallbackPage uses the file tree, language and setup hints', () => {
  const out = fallbackPage({ ...repo, language: 'TypeScript' }, [...tree, 'package.json'], ['TypeScript', 'CSS'], false);
  assert.match(out, /No README has been added yet/);
  assert.match(out, /Languages:\*\* TypeScript, CSS/);
  assert.match(out, /package\.json/);
  assert.match(out, /file tree|Files/);
  assert.match(out, /src\/config\.js/);
});

test('fallbackPage explains an empty repository', () => {
  const out = fallbackPage({ ...repo, size: 0 }, [], []);
  assert.match(out, /Empty repository/);
  assert.match(out, /does not have any commits/);
});

test('collectLanguages puts the primary language first', () => {
  assert.deepEqual(collectLanguages([...tree, 'src/app.ts'], 'Python'), ['Python', 'JavaScript', 'TypeScript']);
});

test('docPageSlug keeps nested docs paths and avoids reserved page names', () => {
  assert.equal(docPageSlug('docs/Setup Guide.md'), 'setup-guide');
  assert.equal(docPageSlug('docs/guide/index.md'), 'guide/index');
  assert.equal(docPageSlug('docs/README.md'), 'docs-readme');
  assert.equal(docPageSlug('docs/releases.md'), 'docs-releases');
});

test('docSidebarOrder honours an explicit order and keeps unordered pages after it', () => {
  assert.equal(docSidebarOrder('1', 0), 1);
  assert.equal(docSidebarOrder('4', 3), 4);
  assert.equal(docSidebarOrder(undefined, 0), 10);
  assert.equal(docSidebarOrder('', 2), 12);
  assert.equal(docSidebarOrder('nope', 1), 11);
  assert.equal(docSidebarOrder('0', 1), 11);
});

test('frontmatter serialises strings, arrays and booleans as YAML-safe JSON', () => {
  const out = frontmatter({
    title: 'Demo "quoted"',
    head: [{ tag: 'meta', attrs: { name: 'repo', content: 'demo' } }],
    prev: false,
    sidebar: { label: 'Overview', order: 0 },
  });
  assert.match(out, /^---\n/);
  assert.match(out, /title: "Demo \\"quoted\\""/);
  assert.match(out, /prev: false/);
  assert.match(out, /sidebar: \{"label":"Overview","order":0\}/);
});

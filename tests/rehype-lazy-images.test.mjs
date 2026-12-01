import test from 'node:test';
import assert from 'node:assert/strict';
import { rehype } from 'rehype';
import rehypeLazyImages from '../scripts/rehype-lazy-images.mjs';

async function run(html) {
  const file = await rehype().use(rehypeLazyImages).process(html);
  return String(file);
}

test('rehypeLazyImages adds lazy loading and async decoding', async () => {
  const out = await run('<p><img src="https://example.com/a.png" alt="a"></p>');
  assert.match(out, /loading="lazy"/);
  assert.match(out, /decoding="async"/);
});

test('rehypeLazyImages preserves explicit loading', async () => {
  const out = await run('<img src="/a.png" alt="a" loading="eager" decoding="sync">');
  assert.match(out, /loading="eager"/);
  assert.match(out, /decoding="sync"/);
  assert.doesNotMatch(out, /loading="lazy"/);
});

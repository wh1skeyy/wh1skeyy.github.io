import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRateLimitError } from '../scripts/lib.mjs';

test('formatRateLimitError returns original message for non-rate-limit errors', () => {
  assert.equal(formatRateLimitError(new Error('boom')), 'boom');
});

test('formatRateLimitError gives actionable unauthenticated guidance', () => {
  const msg = formatRateLimitError(new Error('GitHub rate limit hit (resets 2026-11-30T17:43:01.000Z). Set GITHUB_TOKEN.'), { tokenPresent: false });
  assert.match(msg, /Set GITHUB_TOKEN/);
  assert.match(msg, /GITHUB_TOKEN or REPO_DOCS_TOKEN/);
});

test('formatRateLimitError gives authenticated guidance without telling user to set token', () => {
  const msg = formatRateLimitError(new Error('GitHub rate limit hit (resets 2026-11-30T17:43:01.000Z). Set GITHUB_TOKEN.'), { tokenPresent: true });
  assert.match(msg, /Authenticated requests are limited too/);
  assert.doesNotMatch(msg, /Set GITHUB_TOKEN for a higher limit/);
});

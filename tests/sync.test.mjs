import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { swapDir } from '../scripts/sync-repos.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const WORK = path.join(ROOT, '.sync-tmp');

const reset = async () => {
  await fs.rm(WORK, { recursive: true, force: true });
  await fs.mkdir(WORK, { recursive: true });
};

test('swapDir replaces the target with the new directory', async () => {
  await reset();
  const source = path.join(WORK, 'src');
  const target = path.join(WORK, 'out');
  await fs.mkdir(source);
  await fs.writeFile(path.join(source, 'new.md'), 'new');
  await fs.mkdir(target);
  await fs.writeFile(path.join(target, 'old.md'), 'old');

  await swapDir(source, target);

  assert.equal(await fs.readFile(path.join(target, 'new.md'), 'utf8'), 'new');
  await assert.rejects(fs.access(path.join(target, 'old.md')));
  await assert.rejects(fs.access(source));
  await fs.rm(WORK, { recursive: true, force: true });
});

test('swapDir keeps the old directory when the swap fails', async () => {
  await reset();
  const source = path.join(WORK, 'missing');
  const target = path.join(WORK, 'out');
  await fs.mkdir(target);
  await fs.writeFile(path.join(target, 'old.md'), 'old');

  await assert.rejects(swapDir(source, target), /Could not replace/);

  // The site keeps its previous pages instead of ending up empty.
  assert.equal(await fs.readFile(path.join(target, 'old.md'), 'utf8'), 'old');
  await fs.rm(WORK, { recursive: true, force: true });
});

test('swapDir creates the target when there is nothing to replace', async () => {
  await reset();
  const source = path.join(WORK, 'src');
  const target = path.join(WORK, 'fresh');
  await fs.mkdir(source);
  await fs.writeFile(path.join(source, 'a.md'), 'a');

  await swapDir(source, target);

  assert.equal(await fs.readFile(path.join(target, 'a.md'), 'utf8'), 'a');
  await fs.rm(WORK, { recursive: true, force: true });
});

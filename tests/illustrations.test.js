import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {games} from '../src/games/catalogue.js';
import {gameIllustration, illustrations} from '../src/games/illustrations.js';

const routes = ['juniper', 'pyramid', ...games.map(game => game.id)];

test('game illustration data contains only valid game routes and checked 21:9 files', () => {
  assert.deepEqual(Object.keys(illustrations).sort(), [...routes].sort());
  const hashes = new Set();
  for (const [route, art] of Object.entries(illustrations)) {
    assert.ok(routes.includes(route), route);
    assert.equal(art.width * 9, art.height * 21, route);
    assert.ok(art.alt.length > 20, route);
    assert.equal(art.path, `assets/games/${route}.webp`, route);
    const file = readFileSync(new URL('../' + art.path, import.meta.url));
    const hash = createHash('sha256').update(file).digest('hex');
    assert.ok(!hashes.has(hash), `duplicate artwork on ${route}`);
    hashes.add(hash);
    assert.equal(file.toString('ascii', 0, 4), 'RIFF', route);
    assert.equal(file.toString('ascii', 8, 12), 'WEBP', route);
    assert.ok(file.length < 225_000, route);
    const kind = file.toString('ascii', 12, 16);
    const size = kind === 'VP8 ' ? [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff]
      : kind === 'VP8X' ? [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1]
        : kind === 'VP8L' ? [(file.readUInt32LE(21) & 0x3fff) + 1, ((file.readUInt32LE(21) >>> 14) & 0x3fff) + 1]
          : [];
    assert.deepEqual(size, [art.width, art.height], route);
  }
});

test('catalogue illustrations complement nearby text while game pages provide alternative text', () => {
  for (const route of Object.keys(illustrations)) {
    assert.match(gameIllustration(route), /<figure[^>]*>.*alt="[^"]+"/);
    assert.match(gameIllustration(route, {thumbnail: true}), /alt=""/);
  }
  assert.equal(gameIllustration('missing'), '');
  assert.equal(gameIllustration('__proto__'), '');
});

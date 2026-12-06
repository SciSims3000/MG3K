import assert from 'node:assert/strict';
import test from 'node:test';
import {wheelEntries, spinIndex, wheelDestination} from '../src/random-wheel.js';

test('picker keeps one valid entry from each catalogue route', () => {
  const entries = wheelEntries([
    {id:'juniper',name:'Juniper Green'}, {id:'pyramid',name:'Card Pyramid'},
    {id:'juniper',name:'duplicate'}, {id:'#bad',name:'Invalid'}, {id:'empty',name:' '}, null,
  ]);
  assert.deepEqual(entries.map(game=>game.name), ['Juniper Green', 'Card Pyramid']);
});

test('fourteen equal random ranges map to fourteen distinct sectors', () => {
  const n = 14;
  const mapped = Array.from({length:n}, (_, index)=>spinIndex(n, ()=>(index+.5)/n));
  assert.deepEqual(mapped, Array.from({length:n}, (_, index)=>index));
  assert.equal(spinIndex(n, () => 0), 0);
  assert.equal(spinIndex(n, () => .99999), 13);
  assert.equal(spinIndex(0), -1);
});

test('wheel ends with the chosen sector aligned under the fixed pointer', () => {
  let previous = 0;
  for (const index of [13, 0, 7, 2, 2, 9]) {
    const next = wheelDestination(previous, index, 14);
    assert(next - previous >= 1800 - 1e-8);
    assert(next - previous < 2160 + 1e-8);
    const offset = (next + index * 360 / 14) % 360;
    assert(Math.min(offset, 360 - offset) < 1e-8);
    previous = next;
  }
});

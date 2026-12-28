import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyKey, describeSet, formatDay, parseEntry, type Field, type Key } from '../src/logic/entry';

const type = (keys: Key[], field: Field) => keys.reduce((text, key) => applyKey(text, key, field), '');

test('weights take decimals, reps do not', () => {
  assert.equal(type(['1', '4', '7', '.', '5'], 'weight'), '147.5');
  assert.equal(type(['1', '.', '2'], 'reps'), '12');
  assert.equal(type(['.', '5'], 'weight'), '0.5');
});

test('nonsense taps are ignored', () => {
  assert.equal(type(['1', '.', '.', '2', '5', '5'], 'weight'), '1.25');
  assert.equal(type(['0', '5'], 'reps'), '5');
  assert.equal(type(['1', '2', '3', '4'], 'reps'), '123');
  assert.equal(type(['back'], 'reps'), '');
});

test('empty is not zero', () => {
  assert.equal(parseEntry(''), null);
  assert.equal(parseEntry('0'), 0);
  assert.equal(parseEntry('12.'), 12);
});

test('sets read naturally', () => {
  assert.equal(describeSet({ reps: 10, weight: 135 }), '10 × 135 lb');
  assert.equal(describeSet({ reps: 12, weight: null }), '12 reps');
  assert.equal(describeSet({ reps: null, weight: 50 }), '50 lb');
});

test('days are relative only when recent', () => {
  const now = new Date(2026, 11, 28, 0, 30).getTime();
  assert.equal(formatDay(new Date(2026, 11, 27, 23, 50).getTime(), now), 'Yesterday');
  assert.equal(formatDay(new Date(2026, 11, 21, 9).getTime(), now), 'Mon, Dec 21');
  assert.equal(formatDay(new Date(2025, 11, 21, 9).getTime(), now), 'Sun, Dec 21, 2025');
});

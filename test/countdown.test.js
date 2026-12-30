'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load');

const {
  HOUR, DAY, createPresets, createCustom, parseCustom, splitDuration,
  describeRemaining, describeElapsed, milestoneStates,
} = load('countdown.js', [
  'HOUR', 'DAY', 'createPresets', 'createCustom', 'parseCustom', 'splitDuration',
  'describeRemaining', 'describeElapsed', 'milestoneStates',
]);

const MIN = 60_000;
const now = Date.UTC(2026, 0, 1);

test('presets are running, with ascending milestones that end at the deadline', () => {
  for (const { start, target, milestones } of createPresets(now)) {
    assert.ok(start < now && now < target);
    const ratios = milestones.map(([, ratio]) => ratio);
    assert.deepEqual(ratios, [...ratios].sort((a, b) => a - b));
    assert.equal(ratios.at(-1), 1);
  }
});

test('a custom countdown ends on a milestone named after it', () => {
  const custom = createCustom({ name: 'Thesis due', start: now, target: now + DAY });
  assert.deepEqual(custom.milestones.map(([, ratio]) => ratio), [0.25, 0.5, 0.75, 1]);
  assert.equal(custom.milestones.at(-1)[0], 'Thesis due');
});

test('parseCustom keeps valid data and caps the name', () => {
  const value = { name: 'Thesis', start: now, target: now + HOUR, extra: true };
  assert.deepEqual(parseCustom(value), { name: 'Thesis', start: now, target: now + HOUR });
  assert.equal(parseCustom({ ...value, name: 'x'.repeat(90) }).name.length, 40);
});

test('parseCustom rejects junk', () => {
  const good = { name: 'Thesis', start: now, target: now + HOUR };
  const junk = [
    null, undefined, 'Thesis', 42, [], {},
    { ...good, name: undefined }, { ...good, name: '' }, { ...good, name: '   ' }, { ...good, name: 7 },
    { ...good, start: undefined }, { ...good, start: NaN }, { ...good, start: String(now) },
    { ...good, target: undefined }, { ...good, target: null }, { ...good, target: Infinity },
    { ...good, target: 1e20 }, { ...good, target: now }, { ...good, target: now - 1 },
  ];
  for (const value of junk) assert.equal(parseCustom(value), null, JSON.stringify(value));
});

test('splitDuration floors at each boundary and never goes negative', () => {
  const cases = [
    [-5000, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [999, 0, 0, 0, 0],
    [1000, 0, 0, 0, 1],
    [59 * MIN + 59_000, 0, 0, 59, 59],
    [DAY - 1, 0, 23, 59, 59],
    [DAY, 1, 0, 0, 0],
    [1234 * DAY + HOUR, 1234, 1, 0, 0],
  ];
  for (const [ms, days, hours, minutes, seconds] of cases) {
    assert.deepEqual(splitDuration(ms), { days, hours, minutes, seconds }, `${ms} ms`);
  }
});

test('describeRemaining changes unit cleanly', () => {
  const cases = [
    [-1, 'Done'], [0, 'Done'], [1, 'in 1 min'], [59 * MIN, 'in 59 min'], [HOUR - 1, 'in 1 h'],
    [HOUR, 'in 1 h'], [DAY, 'in 24 h'], [2 * DAY - 1, 'in 48 h'], [2 * DAY, 'in 2 days'],
    [30 * DAY, 'in 30 days'],
  ];
  for (const [ms, text] of cases) assert.equal(describeRemaining(ms), text, `${ms} ms`);
});

test('describeElapsed changes unit cleanly', () => {
  const cases = [
    [-1, 'just now'], [0, 'just now'], [MIN - 1, 'just now'], [MIN, '1 min ago'],
    [HOUR - 1, '59 min ago'], [HOUR, '1 h ago'], [DAY, '24 h ago'], [2 * DAY - 1, '47 h ago'],
    [2 * DAY, '2 days ago'],
  ];
  for (const [ms, text] of cases) assert.equal(describeElapsed(ms), text, `${ms} ms`);
});

test('day counts are never singular in relative descriptions', () => {
  for (let ms = 0; ms <= 5 * DAY; ms += 7 * MIN) {
    for (const text of [describeRemaining(ms), describeElapsed(ms)]) {
      assert.doesNotMatch(text, /\b1 days\b|\b0 (min|h|days)\b|\b60 min\b/);
    }
  }
});

test('milestoneStates marks one next milestone', () => {
  const ratios = [0.25, 0.5, 0.75, 1];
  assert.deepEqual(milestoneStates(ratios, 0), ['next', 'later', 'later', 'later']);
  assert.deepEqual(milestoneStates(ratios, 0.25), ['done', 'next', 'later', 'later']);
  assert.deepEqual(milestoneStates(ratios, 0.6), ['done', 'done', 'next', 'later']);
  assert.deepEqual(milestoneStates(ratios, 1), ['done', 'done', 'done', 'done']);
  assert.deepEqual(milestoneStates(ratios, 0.5 - 1e-12), ['done', 'done', 'next', 'later']);
});

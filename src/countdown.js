'use strict';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Sample countdowns, placed around the moment the page loads. */
function createPresets(now) {
  return [
    {
      name: 'Lunar orbit insertion',
      start: now - 54 * HOUR,
      target: now + 38.5 * HOUR,
      milestones: [
        ['Propellant loaded', 0.2],
        ['Trans-lunar injection', 0.48],
        ['Navigation lock', 0.75],
        ['Insertion burn', 1],
      ],
    },
    {
      name: 'Spring release freeze',
      start: now - 11 * DAY,
      target: now + 9 * DAY + 4 * HOUR,
      milestones: [
        ['Feature complete', 0.3],
        ['Beta to customers', 0.52],
        ['Final regression pass', 0.8],
        ['Code freeze', 1],
      ],
    },
    {
      name: 'Chamonix ultra start',
      start: now - 40 * DAY,
      target: now + 23 * DAY + 7 * HOUR,
      milestones: [
        ['Longest training run', 0.45],
        ['Taper begins', 0.7],
        ['Travel to Chamonix', 0.95],
        ['Start line', 1],
      ],
    },
  ];
}

function createCustom({ name, start, target }) {
  return {
    name,
    start,
    target,
    milestones: [['A quarter of the way', 0.25], ['Halfway', 0.5], ['Three quarters', 0.75], [name, 1]],
  };
}

/** Validates saved data, which may have been edited or corrupted. Returns null if unusable. */
function parseCustom(value) {
  const { name, start, target } = value ?? {};
  const isTime = (time) => typeof time === 'number' && !Number.isNaN(new Date(time).getTime());
  if (typeof name !== 'string' || !name.trim() || !isTime(start) || !isTime(target) || target <= start) {
    return null;
  }
  return { name: name.trim().slice(0, 40), start, target };
}

/** Whole days, hours, minutes and seconds left, never negative. */
function splitDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

/** "in 3 days", "in 5 h", "in 12 min" or "Done". */
function describeRemaining(ms) {
  if (ms <= 0) return 'Done';
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `in ${minutes} min`;
  if (ms < 2 * DAY) return `in ${Math.round(ms / HOUR)} h`;
  return `in ${Math.round(ms / DAY)} days`;
}

/** "just now", "12 min ago", "5 h ago" or "3 days ago". */
function describeElapsed(ms) {
  if (ms < 60_000) return 'just now';
  if (ms < HOUR) return `${Math.floor(ms / 60_000)} min ago`;
  if (ms < 2 * DAY) return `${Math.floor(ms / HOUR)} h ago`;
  return `${Math.floor(ms / DAY)} days ago`;
}

/** State of each milestone, given ratios in ascending order. */
function milestoneStates(ratios, progress) {
  // The tolerance absorbs rounding when progress is rebuilt from timestamps.
  const next = ratios.findIndex((ratio) => progress < ratio - 1e-9);
  return ratios.map((_, i) => {
    if (next === -1 || i < next) return 'done';
    return i === next ? 'next' : 'later';
  });
}

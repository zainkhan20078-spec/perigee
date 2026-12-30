'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load');

const { ORBIT, solveKepler, orbitPoint, orbitNormal, sweptPath, orbitProgressAt } = load('orbit.js', [
  'ORBIT', 'solveKepler', 'orbitPoint', 'orbitNormal', 'sweptPath', 'orbitProgressAt',
]);

const samples = Array.from({ length: 1001 }, (_, i) => i / 1000);
const lean = (ORBIT.tilt * Math.PI) / 180;
const perigee = [ORBIT.cx - ORBIT.a * Math.sin(lean), ORBIT.cy + ORBIT.a * Math.cos(lean)];
const apogee = [ORBIT.cx + ORBIT.a * Math.sin(lean), ORBIT.cy - ORBIT.a * Math.cos(lean)];

function near(actual, expected, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
}

function nearPoint(actual, expected, tolerance) {
  near(actual[0], expected[0], tolerance);
  near(actual[1], expected[1], tolerance);
}

test('orbit constants are consistent and frozen', () => {
  assert.ok(Object.isFrozen(ORBIT) && Object.isFrozen(ORBIT.focus));
  near(ORBIT.b, ORBIT.a * Math.sqrt(1 - ORBIT.e ** 2));
  near(ORBIT.c, ORBIT.a * ORBIT.e);
  near(Math.hypot(ORBIT.focus[0] - ORBIT.cx, ORBIT.focus[1] - ORBIT.cy), ORBIT.c);
});

test('Kepler residual stays under 1e-9 for every mean anomaly and eccentricity', () => {
  for (const e of [0, 0.3, ORBIT.e, 0.9, 0.99]) {
    for (let i = 0; i <= 5000; i++) {
      const M = (2 * Math.PI * i) / 5000;
      const E = solveKepler(M, e);
      near(E - e * Math.sin(E), M, 1e-9);
    }
  }
});

test('the orbit starts and ends at perigee and is at apogee halfway', () => {
  nearPoint(orbitPoint(0), perigee);
  nearPoint(orbitPoint(1), perigee);
  nearPoint(orbitPoint(0.5), apogee);
});

test('every point satisfies the ellipse equation', () => {
  for (const p of samples) {
    const [x, y] = orbitPoint(p);
    const dx = x - ORBIT.cx;
    const dy = y - ORBIT.cy;
    const along = -dx * Math.sin(lean) + dy * Math.cos(lean);
    const across = dx * Math.cos(lean) + dy * Math.sin(lean);
    near((along / ORBIT.a) ** 2 + (across / ORBIT.b) ** 2, 1, 1e-9);
  }
});

test('the craft travels counter-clockwise on screen', () => {
  const [fx, fy] = ORBIT.focus;
  for (let i = 0; i < 200; i++) {
    const [x1, y1] = orbitPoint(i / 200);
    const [x2, y2] = orbitPoint((i + 1) / 200);
    // With SVG y pointing down, a negative cross product is counter-clockwise to the eye.
    assert.ok((x1 - fx) * (y2 - fy) - (y1 - fy) * (x2 - fx) < 0);
  }
});

test('the area swept from the focus is proportional to time within 0.1%', () => {
  const [fx, fy] = ORBIT.focus;
  const total = Math.PI * ORBIT.a * ORBIT.b;
  for (const p of [0.01, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 1]) {
    const steps = 4000;
    let area = 0;
    let [x1, y1] = orbitPoint(0);
    for (let i = 1; i <= steps; i++) {
      const [x2, y2] = orbitPoint((p * i) / steps);
      area += Math.abs((x1 - fx) * (y2 - fy) - (y1 - fy) * (x2 - fx)) / 2;
      [x1, y1] = [x2, y2];
    }
    near(area / (total * p), 1, 0.001);
  }
});

test('orbitProgressAt inverts orbitPoint', () => {
  for (const p of samples.slice(0, -1)) {
    const found = orbitProgressAt(...orbitPoint(p));
    assert.ok(found >= 0 && found < 1);
    const gap = Math.abs(found - p);
    near(Math.min(gap, 1 - gap), 0, 1e-9);
  }
});

test('normals have unit length, are perpendicular to travel and point outward', () => {
  for (const p of samples) {
    const [nx, ny] = orbitNormal(p);
    const [x, y] = orbitPoint(p);
    near(Math.hypot(nx, ny), 1, 1e-9);
    assert.ok(nx * (x - ORBIT.cx) + ny * (y - ORBIT.cy) > 0);
    const [x1, y1] = orbitPoint(Math.max(0, p - 1e-6));
    const [x2, y2] = orbitPoint(Math.min(1, p + 1e-6));
    near((nx * (x2 - x1) + ny * (y2 - y1)) / Math.hypot(x2 - x1, y2 - y1), 0, 1e-4);
  }
});

function arcs(d) {
  return [...d.matchAll(/A ([\d.]+) ([\d.]+) ([\d.]+) ([01]) ([01]) (-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({
    rx: Number(m[1]),
    ry: Number(m[2]),
    rotation: Number(m[3]),
    large: Number(m[4]),
    sweep: Number(m[5]),
    end: [Number(m[6]), Number(m[7])],
  }));
}

test('sweptPath is empty before the start', () => {
  assert.equal(sweptPath(0), '');
  assert.equal(sweptPath(-1), '');
});

test('sweptPath uses one arc with the right flags on both sides of halfway', () => {
  for (const [p, large] of [[1e-6, 0], [0.25, 0], [0.499, 0], [0.501, 1], [0.75, 1], [0.999999, 1]]) {
    const d = sweptPath(p);
    assert.match(d, /^M [\d.]+ [\d.]+ L [\d.]+ [\d.]+ A .* Z$/);
    const [arc, ...rest] = arcs(d);
    assert.equal(rest.length, 0);
    assert.deepEqual([arc.rx, arc.ry, arc.rotation], [ORBIT.a, ORBIT.b, 90 + ORBIT.tilt]);
    assert.deepEqual([arc.large, arc.sweep], [large, 0], `flags at p=${p}`);
    nearPoint(arc.end, orbitPoint(p), 1e-5);
  }
});

test('sweptPath draws the whole ellipse at and beyond 1', () => {
  for (const p of [1, 1.5, 1 - 1e-12]) {
    const [first, second, ...rest] = arcs(sweptPath(p));
    assert.equal(rest.length, 0);
    assert.deepEqual([first.sweep, second.sweep], [0, 0]);
    nearPoint(first.end, apogee, 1e-5);
    nearPoint(second.end, perigee, 1e-5);
  }
});

'use strict';

/**
 * Orbit geometry in the SVG viewBox "0 0 400 480". The planet sits at one focus,
 * the deadline is perigee, and progress is time, so swept area equals time used.
 */
const ORBIT = (() => {
  const cx = 200;
  const cy = 240;
  const a = 220;
  const e = 0.6;
  const b = a * Math.sqrt(1 - e * e);
  const c = a * e;
  const tilt = 20; // degrees the perigee axis leans left of straight down
  const lean = (tilt * Math.PI) / 180;
  const focus = Object.freeze([cx - c * Math.sin(lean), cy + c * Math.cos(lean)]);
  return Object.freeze({ cx, cy, a, b, e, c, tilt, focus });
})();

/** Solves Kepler's equation E - e sin E = M for M in [0, 2 pi] by Newton's method. */
function solveKepler(M, e) {
  let E = Math.PI; // converges from here for every M in range and every e < 1
  for (let i = 0; i < 50; i++) {
    const step = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= step;
    if (Math.abs(step) < 1e-12) break;
  }
  return E;
}

/** Unit vectors toward perigee (u) and along the direction of travel there (v). */
function orbitAxes() {
  const lean = (ORBIT.tilt * Math.PI) / 180;
  const u = [-Math.sin(lean), Math.cos(lean)];
  return { u, v: [u[1], -u[0]] }; // this v makes the craft run counter-clockwise on screen
}

function eccentricAnomaly(p) {
  return solveKepler(2 * Math.PI * p, ORBIT.e);
}

/** Point reached after the fraction p (0 to 1) of the orbital period. */
function orbitPoint(p) {
  const { u, v } = orbitAxes();
  const E = eccentricAnomaly(p);
  const along = ORBIT.a * Math.cos(E);
  const across = ORBIT.b * Math.sin(E);
  return [ORBIT.cx + u[0] * along + v[0] * across, ORBIT.cy + u[1] * along + v[1] * across];
}

/** Outward unit normal of the ellipse at progress p. */
function orbitNormal(p) {
  const { u, v } = orbitAxes();
  const E = eccentricAnomaly(p);
  const along = Math.cos(E) / ORBIT.a;
  const across = Math.sin(E) / ORBIT.b;
  const length = Math.hypot(along, across);
  return [(u[0] * along + v[0] * across) / length, (u[1] * along + v[1] * across) / length];
}

/** SVG path of the sector swept from the focus between perigee and progress p. */
function sweptPath(p) {
  if (!(p > 0)) return '';
  const xy = ([x, y]) => `${x.toFixed(6)} ${y.toFixed(6)}`;
  const rotation = 90 + ORBIT.tilt;
  const arc = (large, to) => `A ${ORBIT.a} ${ORBIT.b} ${rotation} ${large} 0 ${to}`;
  const start = xy(orbitPoint(0));
  const end = xy(orbitPoint(Math.min(p, 1)));
  const open = `M ${xy(ORBIT.focus)} L ${start}`;
  // An arc that ends where it starts draws nothing, so a full orbit takes two halves.
  if (p >= 1 || (end === start && p > 0.5)) {
    return `${open} ${arc(0, xy(orbitPoint(0.5)))} ${arc(0, start)} Z`;
  }
  return `${open} ${arc(p > 0.5 ? 1 : 0, end)} Z`;
}

/** Inverse of orbitPoint: the progress, in [0, 1), of the orbit point nearest in angle to (x, y). */
function orbitProgressAt(x, y) {
  const { u, v } = orbitAxes();
  const dx = x - ORBIT.cx;
  const dy = y - ORBIT.cy;
  const E = Math.atan2((dx * v[0] + dy * v[1]) / ORBIT.b, (dx * u[0] + dy * u[1]) / ORBIT.a);
  return ((E - ORBIT.e * Math.sin(E)) / (2 * Math.PI) + 1) % 1;
}

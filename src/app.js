'use strict';

const STORAGE_KEY = 'perigee';
const THEMES = ['night', 'dawn', 'eclipse'];
const SWEEP_MS = 1400;
const GLIDE_MS = 600;
const MAX_DAYS_AHEAD = 9999;

const $ = (id) => document.getElementById(id);

function loadSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function save(changes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...loadSaved(), ...changes }));
  } catch {
    // Storage can be blocked. The countdown still works for this visit.
  }
}

function svg(name, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

/** Broad corona streamers, as [degrees, reach, half-width in degrees]. */
const STREAMERS = [[-32, 90, 34], [6, 62, 20], [96, 50, 20], [146, 86, 36], [190, 62, 18], [272, 56, 24]];

function polar(degrees, radius) {
  const radians = degrees * Math.PI / 180;
  return `${radius * Math.cos(radians)} ${radius * Math.sin(radians)}`;
}

function streamerPath([angle, reach, spread]) {
  const middle = (33 + reach) / 2;
  return `M ${polar(angle - spread, 33)} Q ${polar(angle - spread / 3, middle)} ${polar(angle, reach)} `
    + `Q ${polar(angle + spread / 3, middle)} ${polar(angle + spread, 33)} Z`;
}

/** Curved rays of uneven length that sweep in toward the streamer axis. */
function rayPath(step, offset) {
  let path = '';
  for (let base = offset; base < 360; base += step) {
    const angle = base + 2.5 * Math.sin(base * 1.7);
    const fromAxis = (angle + 32) * Math.PI / 180;
    const uneven = Math.abs(Math.sin(angle * 2.1) * Math.cos(angle * 0.73));
    const reach = 40 + 14 * uneven + 14 * Math.cos(fromAxis) ** 6;
    const bend = 5 * Math.sin(2 * fromAxis);
    path += `M ${polar(angle, 34)} Q ${polar(angle, (34 + reach) / 2)} ${polar(angle - bend, reach)} `;
  }
  return path;
}

/** Elliptical arc along the orbit from start (progress 0) to progress p. */
function arcPath(p) {
  const [x0, y0] = orbitPoint(0);
  const rotation = Math.atan2(y0 - ORBIT.cy, x0 - ORBIT.cx) * 180 / Math.PI;
  // Split at apogee so that no single arc exceeds half the ellipse.
  const stops = p > 0.5 ? [0.5, p] : [p];
  const arcs = stops.map((stop) => `A ${ORBIT.a} ${ORBIT.b} ${rotation} 0 0 ${orbitPoint(stop).join(' ')}`);
  return `M ${x0} ${y0} ${arcs.join(' ')}`;
}

function drawOrbit() {
  const whole = arcPath(1);
  $('track').setAttribute('d', whole);
  $('hit').setAttribute('d', whole);
  $('planet').setAttribute('transform', `translate(${ORBIT.focus.join(' ')})`);

  for (const streamer of STREAMERS) $('streamers').append(svg('path', { d: streamerPath(streamer) }));
  $('strands').setAttribute('d', rayPath(7.5, 0));
  $('filaments').setAttribute('d', rayPath(2.3, 1));

  // Equal steps of time, so the ticks crowd at apogee and spread at perigee.
  for (let i = 0; i < 60; i++) {
    const [x, y] = orbitPoint(i / 60);
    const [nx, ny] = orbitNormal(i / 60);
    const long = i % 5 === 0;
    const start = i === 0 ? 10 : 7;
    const end = start + (long ? 8 : 4);
    $('ticks').append(svg('line', {
      x1: x + nx * start, y1: y + ny * start, x2: x + nx * end, y2: y + ny * end,
      class: long ? 'long' : 'short',
    }));
  }
}

const formatTarget = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
});
const formatFarTarget = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
});
const formatDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const formatTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const pad = (value) => String(value).padStart(2, '0');
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const saved = loadSaved();
const presets = createPresets(Date.now());
const customIndex = presets.length;
const savedCustom = parseCustom(saved.custom);
if (savedCustom) presets.push(createCustom(savedCustom));

let mission;
let rows = [];
let preview = null; // null follows the real clock, 0 to 1 previews that point.
let glide = null; // {from, start, duration} while the craft travels to its goal.
let shown = 0; // progress currently drawn.
let drawn = null;
let lastTick = null; // countdown second and wall-clock second last written as text.

function travel(duration) {
  glide = reducedMotion.matches ? null : { from: shown, start: performance.now(), duration };
}

function setPreview(ratio, duration = 0) {
  preview = ratio;
  if (duration) travel(duration);
  else glide = null;
  if (ratio === null && document.activeElement === $('live')) $('scrubber').focus();
  $('live').disabled = ratio === null;
  lastTick = null;
}

function milestoneRow([title, ratio]) {
  const [cx, cy] = orbitPoint(ratio);
  const marker = svg('circle', { cx, cy, r: ratio === 1 ? 7 : 5 });
  $('markers').append(marker);

  const button = document.createElement('button');
  const label = document.createElement('span');
  const when = document.createElement('span');
  button.type = 'button';
  label.textContent = title;
  button.append(label, when);
  button.addEventListener('click', () => setPreview(ratio, GLIDE_MS));

  const item = document.createElement('li');
  item.append(button);
  $('milestones').append(item);
  return { ratio, marker, button, when };
}

function select(index) {
  mission = presets[index];
  const soon = mission.target - Date.now() < 300 * DAY;
  $('mission-title').textContent = mission.name;
  $('mission-target').textContent = (soon ? formatTarget : formatFarTarget).format(mission.target);
  $('preset').value = String(index);
  $('markers').replaceChildren();
  $('milestones').replaceChildren();
  rows = mission.milestones.map(milestoneRow);
  drawn = null;
  setPreview(null);
}

function drawProgress(progress) {
  const [x, y] = orbitPoint(progress);
  $('craft').setAttribute('cx', x);
  $('craft').setAttribute('cy', y);
  $('sweep').setAttribute('d', sweptPath(progress));
  $('travelled').setAttribute('d', progress > 0 ? arcPath(progress) : '');
}

/** Progress to draw this frame: the goal, or a point on the eased way to it. */
function animated(goal, time) {
  if (!glide) return goal;
  const t = Math.min(1, Math.max(0, (time - glide.start) / glide.duration));
  if (t === 1) glide = null;
  return glide ? glide.from + (goal - glide.from) * (1 - (1 - t) ** 3) : goal;
}

function render(time) {
  const span = mission.target - mission.start;
  const now = preview === null ? Date.now() : mission.start + span * preview;
  const progress = Math.min(1, Math.max(0, (now - mission.start) / span));

  const gliding = glide !== null;
  shown = animated(progress, time);
  // Live movement is far below a pixel per frame, but the end of a glide or orbit must be exact.
  const exact = shown === 1 || (gliding && !glide);
  if (drawn === null || Math.abs(shown - drawn) > 1e-5 || (exact && shown !== drawn)) {
    drawn = shown;
    drawProgress(shown);
  }

  const tick = [mission.target - now, Date.now()].map((ms) => Math.floor(Math.max(0, ms) / 1000)).join();
  if (tick !== lastTick) {
    lastTick = tick;
    renderText(now, progress);
  }
  $('scrubber').value = Math.round(progress * 1000);
  $('scrubber').style.setProperty('--position', $('scrubber').value / 1000);
  requestAnimationFrame(render);
}

function renderReadout(now) {
  const remaining = mission.target - now;
  const arrived = remaining <= 0;
  const { days, hours, minutes, seconds } = splitDuration(remaining);
  const readout = document.querySelector('.readout');

  const digits = String(days).length;
  readout.dataset.size = arrived ? 'arrived' : digits > 4 ? 'long' : String(Math.max(2, digits));
  readout.style.setProperty('--digits', digits);
  $('days').textContent = arrived ? 'Arrived' : days;
  $('days-unit').textContent = days === 1 ? 'day' : 'days';
  $('days-unit').hidden = arrived;
  $('hms').textContent = arrived ? describeElapsed(-remaining) : [hours, minutes, seconds].map(pad).join(':');

  const left = days ? `${plural(days, 'day')} ${plural(hours, 'hour')}` : `${plural(hours, 'hour')} ${plural(minutes, 'minute')}`;
  return arrived ? 'arrived' : `${left} left`;
}

function renderText(now, progress) {
  const left = renderReadout(now);
  $('scrubber').setAttribute('aria-valuetext', `${Math.floor(progress * 100)}% of the way, ${left}`);

  const states = milestoneStates(rows.map((row) => row.ratio), progress);
  rows.forEach(({ ratio, marker, button, when }, i) => {
    marker.dataset.state = states[i];
    button.dataset.state = states[i];
    when.textContent = describeRemaining(mission.start + (mission.target - mission.start) * ratio - now);
  });

  const clock = new Date();
  $('clock-date').textContent = formatDate.format(clock);
  $('clock-time').textContent = formatTime.format(clock);
}

function setTheme(name) {
  document.documentElement.dataset.theme = name;
  document.querySelector(`#themes [value="${name}"]`).checked = true;
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(document.documentElement).getPropertyValue('--sky').trim();
}

function fillPresetMenu() {
  $('preset').replaceChildren(...presets.map(({ name }, index) => new Option(name, index)));
}

const latestTarget = () => Date.now() + MAX_DAYS_AHEAD * DAY;

/** datetime-local takes local time without a zone. */
const toFieldValue = (time) => new Date(time - new Date(time).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

/** Sets the date field's validation message and returns whether the date can be used. */
function checkTarget() {
  const field = $('field-target');
  const target = new Date(field.value).getTime();
  let message = '';
  if (target <= Date.now()) message = 'Choose a time in the future.';
  else if (target > latestTarget()) message = `Choose a date no later than ${formatFarTarget.format(latestTarget())}.`;
  field.setCustomValidity(message);
  return target > Date.now() && message === '';
}

/** Preview the point under the pointer, never jumping across perigee mid-drag. */
function dragTo(event) {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform($('orbit').getScreenCTM().inverse());
  let progress = orbitProgressAt(point.x, point.y);
  if (event.type === 'pointermove' && Math.abs(progress - preview) > 0.5) progress = preview > 0.5 ? 1 : 0;
  setPreview(progress);
}

$('hit').addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  $('hit').setPointerCapture(event.pointerId);
  dragTo(event);
});
$('hit').addEventListener('pointermove', (event) => {
  if ($('hit').hasPointerCapture(event.pointerId)) dragTo(event);
});
// Browsers ignore touch-action on shapes inside an SVG, so stop the scroll here.
$('hit').addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });

$('preset').addEventListener('change', (event) => {
  select(Number(event.target.value));
  save({ preset: Number(event.target.value) });
});
$('scrubber').addEventListener('input', (event) => setPreview(event.target.value / 1000));
$('live').addEventListener('click', () => setPreview(null, GLIDE_MS));
$('themes').addEventListener('change', (event) => {
  setTheme(event.target.value);
  save({ theme: event.target.value });
});

$('customize').addEventListener('click', () => {
  $('form').reset();
  $('field-target').value = toFieldValue(Date.now() + 7 * DAY);
  $('field-target').max = toFieldValue(latestTarget());
  $('field-target').setCustomValidity('');
  $('dialog').showModal();
});
$('cancel').addEventListener('click', () => $('dialog').close());
$('field-target').addEventListener('input', checkTarget);
$('form').addEventListener('submit', (event) => {
  if (!checkTarget()) {
    event.preventDefault();
    $('field-target').reportValidity();
    return;
  }
  const target = new Date($('field-target').value).getTime();
  const custom = { name: $('field-title').value.trim() || 'My deadline', start: Date.now(), target };
  presets.splice(customIndex, 1, createCustom(custom));
  fillPresetMenu();
  select(customIndex);
  save({ custom, preset: customIndex });
});

drawOrbit();
fillPresetMenu();
setTheme(THEMES.includes(saved.theme) ? saved.theme : 'night');
select(Number.isInteger(saved.preset) && presets[saved.preset] ? saved.preset : 0);
travel(SWEEP_MS);
requestAnimationFrame(render);

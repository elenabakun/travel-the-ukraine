// Visual test shots: serves the built game (dist/), opens it in Chrome and saves screenshots to shots/.
// Fails when the game logs a console error or a page error, so it doubles as the boot smoke test.
// Chrome: CHROME_PATH, or /usr/bin/google-chrome. See docs/visual-acceptance.md §3.
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
import puppeteer from 'puppeteer-core';

const chrome = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
// Start screen (welcome-screen T11): desktop 1600x900 and phone 844x390 CSS px at 2x, in three states each.
// `?layout=` and `?route=broken` are the visual test mode seeds; English is seeded through the saved settings.
const sizes = {
  desktop: { width: 1600, height: 900, deviceScaleFactor: 1 },
  phone: { width: 844, height: 390, deviceScaleFactor: 2 },
};
const states = {
  default: { query: '', settings: { lang: 'uk' } },
  failed: { query: '&route=broken', settings: { lang: 'uk' }, expectedErrors: 1 },
  english: { query: '', settings: { lang: 'en' } },
};
const shots = Object.entries(sizes).flatMap(([layout, size]) =>
  Object.entries(states).map(([state, s]) => ({ name: `start-${layout}-${state}`, layout, ...size, ...s })),
);

// The large navigator alone (navigator T13): `?navigator=<metres>` is the visual test mode seed; it is not reachable by the player.
for (const [layout, size] of Object.entries(sizes)) {
  for (const lang of ['uk', 'en']) shots.push({ name: `navigator-${layout}-${lang}`, layout, ...size, query: '&navigator=1800', settings: { lang } });
}

const server = await preview({ preview: { port: 4173, strictPort: false }, logLevel: 'warn' });
const url = server.resolvedUrls.local[0];
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', ...(process.env.CHROME_FLAGS?.split(' ').filter(Boolean) ?? [])] });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const probe = (page) => page.evaluate(() => window.__travel?.());
async function waitPhase(page, phase, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if ((await probe(page))?.phase === phase) return true;
    await sleep(50);
  }
  return false;
}

async function driveRun(layout, size, seconds) {
  const name = `drive-${layout}`;
  const problems = [];
  const page = await browser.newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  await page.setViewport({ ...size, hasTouch: layout === 'phone' });
  await page.goto(`${url}?layout=${layout}&probe=1`, { waitUntil: 'load' });
  await page.waitForSelector('canvas', { timeout: 10_000 });
  await sleep(1500);
  const phone = layout === 'phone';
  // start button: Enter on the desktop, a tap on the phone (canvas scale 0.5)
  if (phone) await page.touchscreen.tap(200, 335);
  else await page.keyboard.press('Enter');
  if (!(await waitPhase(page, 'driving'))) problems.push(`${name}: the run did not begin`);
  // phone: [steer right pad, gas pedal] in CSS px; desktop: key codes
  const moves = phone
    ? [[[165, 345], [798, 305]], [[798, 305]], [[60, 345], [798, 305]], [[715, 340]], []]
    : [['KeyW', 'KeyD'], ['KeyW'], ['KeyW', 'KeyA'], ['KeyS'], []];
  const end = Date.now() + seconds * 1000;
  let i = 0;
  while (Date.now() < end) {
    const held = moves[i++ % moves.length];
    const handles = [];
    if (phone) for (const [x, y] of held) handles.push(await page.touchscreen.touchStart(x, y));
    else for (const k of held) await page.keyboard.down(k);
    await sleep(Math.min(2000, Math.max(0, end - Date.now())));
    if (i === 3) await page.screenshot({ path: `shots/${name}.png` });
    if (phone) for (const h of handles) await h.end();
    else for (const k of held) await page.keyboard.up(k);
  }
  const last = await probe(page);
  if (!last || last.runSeconds <= 0) problems.push(`${name}: the run clock did not advance`);
  console.log(`shots/${name}.png (${seconds} s of driving, ${problems.length} problem(s))`);
  await page.close();
  return problems;
}

// The compact map with the warning line at 300 m before the first terrible stretch (V28, V29): `?distance=` seeds the run.
async function compactShot(layout, size, lang) {
  const name = `compact-${layout}-${lang}`;
  const problems = [];
  const page = await browser.newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  await page.setViewport({ ...size, hasTouch: layout === 'phone' });
  await page.evaluateOnNewDocument((v) => localStorage.setItem('travel.settings', JSON.stringify(v)), { lang });
  await page.goto(`${url}?layout=${layout}&probe=1&distance=1800`, { waitUntil: 'load' });
  await page.waitForSelector('canvas', { timeout: 10_000 });
  await sleep(1500);
  if (layout === 'phone') await page.touchscreen.tap(200, 335);
  else await page.keyboard.press('Enter');
  if (!(await waitPhase(page, 'driving'))) problems.push(`${name}: the run did not begin`);
  await sleep(600);
  await page.screenshot({ path: `shots/${name}.png` });
  console.log(`shots/${name}.png (${problems.length} problem(s))`);
  await page.close();
  return problems;
}

try {
  mkdirSync('shots', { recursive: true });
  for (const s of shots) {
    const page = await browser.newPage();
    // The failed-route shot must log exactly one console.error naming the file and the field (T10); anything else is a failure.
    const logged = [];
    page.on('console', (m) => m.type() === 'error' && logged.push(`${s.name}: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${s.name}: ${e.message}`));
    await page.setViewport({ width: s.width, height: s.height, deviceScaleFactor: s.deviceScaleFactor });
    if (s.settings) await page.evaluateOnNewDocument((v) => localStorage.setItem('travel.settings', JSON.stringify(v)), s.settings);
    await page.goto(`${url}?layout=${s.layout}${s.query}`, { waitUntil: 'load' });
    await page.waitForSelector('canvas', { timeout: 10_000 });
    await new Promise((r) => setTimeout(r, 1500)); // assets load and the first frames draw
    await page.screenshot({ path: `shots/${s.name}.png` });
    if (logged.length !== (s.expectedErrors ?? 0) || (s.expectedErrors && !/sosonka-hai\.json · lanes · /.test(logged[0]))) errors.push(...logged, `${s.name}: expected ${s.expectedErrors ?? 0} console error(s)`);
    console.log(`shots/${s.name}.png`);
    await page.close();
  }
  // Control panel: start, shrink, then driving with scripted input, on both layouts; any console or page error fails the run.
  // CHROME_FLAGS adds browser flags (for example `--use-gl=egl --ignore-gpu-blocklist` on a machine with a GPU). DRIVE_SECONDS (default 30).
  const seconds = Number(process.env.DRIVE_SECONDS ?? 30);
  for (const [layout, size] of Object.entries(sizes)) errors.push(...(await driveRun(layout, size, seconds)));
  for (const [layout, size] of Object.entries(sizes)) for (const lang of ['uk', 'en']) errors.push(...(await compactShot(layout, size, lang)));
} finally {
  await browser.close();
  await server.close();
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

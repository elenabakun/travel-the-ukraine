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

const server = await preview({ preview: { port: 4173, strictPort: false }, logLevel: 'warn' });
const url = server.resolvedUrls.local[0];
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const errors = [];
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
    if (logged.length !== (s.expectedErrors ?? 0) || (s.expectedErrors && !/sosonka-hai\.json.*names/.test(logged[0]))) errors.push(...logged, `${s.name}: expected ${s.expectedErrors ?? 0} console error(s)`);
    console.log(`shots/${s.name}.png`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

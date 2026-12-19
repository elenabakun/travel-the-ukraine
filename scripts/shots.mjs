// Visual test shots: serves the built game (dist/), opens it in Chrome and saves screenshots to shots/.
// Fails when the game logs a console error or a page error, so it doubles as the boot smoke test.
// Chrome: CHROME_PATH, or /usr/bin/google-chrome. See docs/visual-acceptance.md §3.
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
import puppeteer from 'puppeteer-core';

const chrome = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const shots = [{ name: 'boot-desktop', width: 1600, height: 900 }];

const server = await preview({ preview: { port: 4173, strictPort: false }, logLevel: 'warn' });
const url = server.resolvedUrls.local[0];
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const errors = [];
try {
  mkdirSync('shots', { recursive: true });
  for (const s of shots) {
    const page = await browser.newPage();
    page.on('console', (m) => m.type() === 'error' && errors.push(`${s.name}: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${s.name}: ${e.message}`));
    await page.setViewport({ width: s.width, height: s.height });
    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.waitForSelector('canvas', { timeout: 10_000 });
    await page.screenshot({ path: `shots/${s.name}.png` });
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

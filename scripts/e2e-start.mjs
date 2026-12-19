// End-to-end check of the start screen in a real Chrome (welcome-screen). Usage: node scripts/e2e-start.mjs <url-of-index.html>
// Chrome: CHROME_PATH, or /usr/bin/google-chrome. Exits 1 when any check fails. Screenshots go to shots/.
import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const URL0 = process.argv[2];
if (!URL0) {
  console.error('usage: node scripts/e2e-start.mjs <url>');
  process.exit(2);
}
mkdirSync('shots', { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
async function open(q, { w = 1600, h = 900, touch = false, blockStorage = false } = {}) {
  const p = await b.newPage();
  p.errs = [];
  p.on('console', (m) => (m.type() === 'error' || m.type() === 'info') && p.errs.push(m.type() + ': ' + m.text()));
  p.on('pageerror', (e) => p.errs.push('pageerror: ' + e.message));
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch });
  if (blockStorage) await p.evaluateOnNewDocument(() => Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('blocked'); } }));
  await p.goto(URL0 + q, { waitUntil: 'load' });
  await sleep(2500);
  return p;
}
const px = (p, x, y) => p.mouse.click(x, y);
// 1 keyboard start
let p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await sleep(3000);
ok(p.errs.some((e) => e.includes('run begins')), 'desktop: Enter starts the run after collapse');
ok(!p.errs.some((e) => e.startsWith('error') || e.startsWith('pageerror')), 'desktop: no console errors');
await p.close();
// 2 mouse start, language persistence
p = await open('?layout=desktop');
await px(p, 1030, 727); await sleep(300); // ENG segment
const s1 = await p.evaluate(() => localStorage.getItem('travel.settings'));
ok(s1 && JSON.parse(s1).lang === 'en', 'ENG click saves language en: ' + s1);
await p.reload({ waitUntil: 'load' }); await sleep(2500);
await p.screenshot({ path: 'shots/e2e-after-reload-en.png' });
await px(p, 1190, 727); await sleep(300);
ok(JSON.parse(await p.evaluate(() => localStorage.getItem('travel.settings'))).muted === true, 'sound click saves muted');
await px(p, 400, 727); await sleep(3500);
ok(p.errs.some((e) => e.includes('run begins')), 'mouse click on start begins run');
await p.close();
// 3 Esc/P no effect
p = await open('?layout=desktop');
await p.keyboard.press('Escape'); await p.keyboard.press('p'); await sleep(1500);
ok(!p.errs.some((e) => e.includes('run begins')), 'Esc/P do nothing');
await p.close();
// 4 storage blocked
p = await open('?layout=desktop', { blockStorage: true });
await px(p, 1030, 727); await sleep(500);
await p.screenshot({ path: 'shots/e2e-storage-blocked.png' });
await p.keyboard.press('Enter'); await sleep(200);
ok(!p.errs.some((e) => e.startsWith('error') || e.startsWith('pageerror')), 'storage blocked: switch works, no errors');
await p.close();
// 5 phone touch: tap start (viewport 844x390 -> canvas scale 0.5)
p = await open('?layout=phone', { w: 844, h: 390, touch: true });
await p.touchscreen.tap(200, 335); await sleep(3500);
ok(p.errs.some((e) => e.includes('run begins')), 'phone: tap on start begins run');
await p.close();
// 6 failed route: Enter does nothing
p = await open('?layout=desktop&route=broken');
await p.keyboard.press('Enter'); await sleep(1500);
ok(!p.errs.some((e) => e.includes('run begins')), 'failed route: Enter starts nothing');
ok(p.errs.filter((e) => e.startsWith('error')).length === 1, 'failed route: one console.error');
await p.close();
await b.close();
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
process.exit(fails ? 1 : 0);

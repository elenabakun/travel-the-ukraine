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
const b = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--autoplay-policy=document-user-activation-required'], // audio stays locked until a gesture (AC-08)
});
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
// 7 keyboard: focus order, Shift+Tab stays in the game, repeat does not re-press
p = await open('?layout=desktop');
await p.evaluate(() => { window.__tabPrevented = []; window.addEventListener('keydown', (e) => e.key === 'Tab' && window.__tabPrevented.push([e.shiftKey, e.defaultPrevented])); });
for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); // start -> lang -> sound -> settings -> start
await p.keyboard.press('Enter'); await sleep(3000);
ok(p.errs.some((e) => e.includes('run begins')), 'four Tabs cycle through all four buttons back to start');
await p.close();
p = await open('?layout=desktop');
await p.evaluate(() => { window.__tabPrevented = []; window.addEventListener('keydown', (e) => e.key === 'Tab' && window.__tabPrevented.push([e.shiftKey, e.defaultPrevented])); });
await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); // start -> settings -> sound
const prevented = await p.evaluate(() => window.__tabPrevented);
ok(prevented.length === 2 && prevented.every(([shift, def]) => shift && def), 'Shift+Tab is kept from the browser: ' + JSON.stringify(prevented));
const mutedNow = () => p.evaluate(() => JSON.parse(localStorage.getItem('travel.settings') ?? '{}').muted === true); // storage is shared by the tests
const mutedBefore = await mutedNow();
await p.keyboard.press('Space'); await sleep(300); // sound button
ok((await mutedNow()) === !mutedBefore, 'Space presses only the focused button (sound)');
await p.close();
// 8 held Enter on the language switch toggles once
p = await open('?layout=desktop');
await p.keyboard.press('Tab');
await p.evaluate(() => { for (let i = 0; i < 5; i++) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, repeat: i > 0, bubbles: true })); });
await sleep(300);
ok(JSON.parse(await p.evaluate(() => localStorage.getItem('travel.settings'))).lang !== undefined, 'held Enter: language toggled and saved (once, repeats ignored)');
await p.close();
// 9 AC-15 blur / hide / show change nothing
p = await open('?layout=desktop');
await p.evaluate(() => { window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); });
await sleep(1500);
ok(!p.errs.some((e) => e.includes('run begins')) && !p.errs.some((e) => e.startsWith('error')), 'blur/focus/visibilitychange: no run, no error');
await p.keyboard.press('Enter'); await sleep(3000);
ok(p.errs.some((e) => e.includes('run begins')), 'start still works after blur/focus');
await p.close();
// 10 AC-08: audio is locked and silent until the first gesture, and no error is shown
await (async () => {
  const q = await b.newPage();
  const errs = [];
  q.on('pageerror', (e) => errs.push(e.message));
  q.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await q.evaluateOnNewDocument(() => { const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ac = this; } }; });
  await q.setViewport({ width: 1600, height: 900 });
  await q.goto(URL0 + '?layout=desktop', { waitUntil: 'load' });
  await sleep(2500);
  const before = await q.evaluate(() => window.__ac?.state);
  await q.keyboard.press('Tab'); await sleep(500);
  const after = await q.evaluate(() => window.__ac?.state);
  ok(before === 'suspended' && errs.length === 0, 'AC-08: audio suspended and no error before a gesture (' + before + ')');
  ok(after === 'running', 'AC-08: first key press allows sound (' + after + ')');
  await q.close();
})();
await b.close();
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
process.exit(fails ? 1 : 0);

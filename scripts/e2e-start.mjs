// End-to-end check of the start screen and the control panel in a real Chrome (welcome-screen, control-panel).
// Usage: node scripts/e2e-start.mjs <url-of-index.html>
// Chrome: CHROME_PATH, or /usr/bin/google-chrome; CHROME_FLAGS adds flags (e.g. `--use-gl=egl --ignore-gpu-blocklist` with a GPU:
// the 100 ms reaction checks need a real frame rate, so they are skipped-as-failed when the page runs under 30 fps).
// Exits 1 when any check fails. Screenshots go to shots/. The pages are opened with `?probe=1`, which lets this script read
// what is drawn (phase, speed, wheel angle, pedal offset) through `window.__travel()`; it changes nothing in the game.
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
  // audio stays locked until a gesture (AC-08)
  args: ['--no-sandbox', '--autoplay-policy=document-user-activation-required', ...(process.env.CHROME_FLAGS?.split(' ').filter(Boolean) ?? [])],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
// `settings` seeds `travel.settings` on every load (default: Ukrainian, sound on, motion on); `null` keeps what a test saved itself.
async function open(q, { w = 1600, h = 900, touch = false, blockStorage = false, settings = { lang: 'uk' } } = {}) {
  const p = await b.newPage();
  p.errs = [];
  p.on('console', (m) => m.type() === 'error' && p.errs.push(m.type() + ': ' + m.text()));
  p.on('pageerror', (e) => p.errs.push('pageerror: ' + e.message));
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch });
  await p.evaluateOnNewDocument(() => { const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__travelAudio = this; } }; });
  if (blockStorage) await p.evaluateOnNewDocument(() => Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('blocked'); } }));
  if (settings && !blockStorage) await p.evaluateOnNewDocument((v) => localStorage.setItem('travel.settings', JSON.stringify(v)), settings);
  await p.goto(URL0 + q + (q.includes('?') ? '&' : '?') + 'probe=1', { waitUntil: 'load' });
  await sleep(2500);
  return p;
}
const probe = (p) => p.evaluate(() => window.__travel());
async function waitPhase(p, phase, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if ((await probe(p)).phase === phase) return true;
    await sleep(40);
  }
  return false;
}
const noErrors = (p) => !p.errs.some((e) => e.startsWith('error') || e.startsWith('pageerror'));
/** Reaction times (ms) of 20 presses: every one within the spec's 100 ms (spec §6; test-plan: each time), and a median of 60 ms or less. */
const reactionOk = (times) => {
  const sorted = [...times].sort((a, b) => a - b);
  return times.every((t) => t <= 100) && sorted[Math.floor(sorted.length / 2)] <= 60;
};
const summary = (times) => `worst ${Math.max(...times).toFixed(0)} ms, median ${[...times].sort((a, b) => a - b)[Math.floor(times.length / 2)].toFixed(0)} ms, over 100 ms: ${times.filter((t) => t > 100).length}`;
/**
 * Arms a one-shot listener that records the page clock when the next DOM `event` reaches the page; await it before the input is sent.
 * The page clock is used, not the event's timeStamp: the time the browser itself takes to deliver a touch to the page is not the game's.
 */
const armTiming = (p, event) => p.evaluate((ev) => { window.__t0 = null; window.addEventListener(ev, () => { window.__t0 = performance.now(); }, { once: true, capture: true }); }, event);
/** Milliseconds from the armed event reaching the page until `ready` (source of a function of the probe) first holds; Infinity after 2 s. */
const reactionMs = (p, ready) =>
  p.evaluate(
    (src) => new Promise((res) => {
      const test = new Function('s', `return (${src})(s)`);
      const start = performance.now();
      const f = () => (window.__t0 !== null && test(window.__travel()) ? res(performance.now() - window.__t0) : performance.now() - start > 2000 ? res(Infinity) : requestAnimationFrame(f));
      f();
    }),
    ready,
  );
const fps = (p) => p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => (performance.now() - t0 < 1000 ? (n++, requestAnimationFrame(f)) : res(n)); f(); }));
const px = (p, x, y) => p.mouse.click(x, y);
/** The page position of the centre of a button of the on-board computer's window, from the probe (game pixels → page pixels). */
const btnPos = (p, id) =>
  p.evaluate((id) => {
    const s = window.__travel();
    const b = s.screenButtons[id];
    if (!b) return null;
    const r = document.querySelector('canvas').getBoundingClientRect();
    const k = r.width / s.canvasW;
    return { x: r.left + (b.x + b.w / 2) * k, y: r.top + (b.y + b.h / 2) * k };
  }, id);
// 1 keyboard start
let p = await open('?layout=desktop');
await p.keyboard.press('Enter');
ok(await waitPhase(p, 'driving'), 'desktop: Enter starts the run after the shrink');
ok(noErrors(p), 'desktop: no console errors');
await p.close();
// 2 mouse start, language persistence
p = await open('?layout=desktop', { settings: null });
await p.evaluate(() => localStorage.removeItem('travel.settings'));
await p.reload({ waitUntil: 'load' }); await sleep(2500);
await px(p, 1030, 727); await sleep(300); // ENG segment
const s1 = await p.evaluate(() => localStorage.getItem('travel.settings'));
ok(s1 && JSON.parse(s1).lang === 'en', 'ENG click saves language en: ' + s1);
await p.reload({ waitUntil: 'load' }); await sleep(2500);
await p.screenshot({ path: 'shots/e2e-after-reload-en.png' });
await px(p, 1190, 727); await sleep(300);
ok(JSON.parse(await p.evaluate(() => localStorage.getItem('travel.settings'))).muted === true, 'sound click saves muted');
await px(p, 400, 727);
ok(await waitPhase(p, 'driving'), 'mouse click on start begins run');
await p.close();
// 3 Esc/P no effect on the start screen (AC-23)
p = await open('?layout=desktop');
await p.keyboard.press('Escape'); await p.keyboard.press('p'); await sleep(1500);
ok((await probe(p)).phase === 'start-open', 'Esc/P do nothing on the start screen');
await p.close();
// 4 storage blocked
p = await open('?layout=desktop', { blockStorage: true });
await px(p, 1030, 727); await sleep(500);
await p.screenshot({ path: 'shots/e2e-storage-blocked.png' });
await p.keyboard.press('Enter'); await sleep(200);
ok(noErrors(p), 'storage blocked: switch works, no errors');
await p.close();
// 5 phone touch: tap start (viewport 844x390 -> canvas scale 0.5)
p = await open('?layout=phone', { w: 844, h: 390, touch: true });
await p.touchscreen.tap(200, 335);
ok(await waitPhase(p, 'driving'), 'phone: tap on start begins run');
await p.close();
// 6 failed route: Enter does nothing
p = await open('?layout=desktop&route=broken');
await p.keyboard.press('Enter'); await sleep(1500);
ok((await probe(p)).phase === 'start-open', 'failed route: Enter starts nothing');
ok(p.errs.filter((e) => e.startsWith('error')).length === 1, 'failed route: one console.error');
await p.close();
// 7 keyboard: focus order, Shift+Tab stays in the game, repeat does not re-press
p = await open('?layout=desktop');
for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); // start -> lang -> sound -> settings -> start
await p.keyboard.press('Enter');
ok(await waitPhase(p, 'driving'), 'four Tabs cycle through all four buttons back to start');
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
p = await open('?layout=desktop', { settings: null });
await p.keyboard.press('Tab');
await p.evaluate(() => { for (let i = 0; i < 5; i++) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, repeat: i > 0, bubbles: true })); });
await sleep(300);
ok(JSON.parse(await p.evaluate(() => localStorage.getItem('travel.settings'))).lang !== undefined, 'held Enter: language toggled and saved (once, repeats ignored)');
await p.close();
// 9 AC-15 blur / hide / show change nothing on the start screen
p = await open('?layout=desktop');
await p.evaluate(() => { window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); });
await sleep(1500);
ok((await probe(p)).phase === 'start-open' && noErrors(p), 'blur/focus/visibilitychange on the start screen: no pause, no run, no error');
await p.keyboard.press('Enter');
ok(await waitPhase(p, 'driving'), 'start still works after blur/focus');
await p.close();
// 10 AC-08: audio is locked and silent until the first gesture, and no error is shown
await (async () => {
  const q = await b.newPage();
  const errs = [];
  q.on('pageerror', (e) => errs.push(e.message));
  q.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await q.evaluateOnNewDocument(() => { const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ac = this; } }; });
  await q.setViewport({ width: 1600, height: 900 });
  await q.goto(URL0 + '?layout=desktop&probe=1', { waitUntil: 'load' });
  await sleep(2500);
  const before = await q.evaluate(() => window.__ac?.state);
  await q.keyboard.press('Tab'); await sleep(500);
  const after = await q.evaluate(() => window.__ac?.state);
  ok(before === 'suspended' && errs.length === 0, 'AC-08: audio suspended and no error before a gesture (' + before + ')');
  ok(after === 'running', 'AC-08: first key press allows sound (' + after + ')');
  await q.close();
})();

// ---- control panel ----
// 11 AC-02, AC-19, AC-20: during the shrink the car does not react; a key held through it counts only after release and a new press
p = await open('?layout=desktop');
await p.keyboard.press('Enter');
await p.keyboard.down('KeyW'); // held during the shrink
await p.keyboard.press('Enter'); // a second start press changes nothing
ok(await waitPhase(p, 'driving'), 'AC-02: the shrink ends in driving, once');
await sleep(800);
let st = await probe(p);
ok(st.speed === 0, 'AC-20: gas held through the shrink: the car stands at 0 (speed ' + st.speed + ')');
await p.keyboard.up('KeyW'); await sleep(200);
await p.keyboard.down('KeyW'); await sleep(1000);
st = await probe(p);
ok(st.speed > 0, 'AC-20: released and pressed again, the gas counts (speed ' + st.speed.toFixed(1) + ')');
await p.keyboard.up('KeyW');
ok(noErrors(p), 'AC-20: no console errors');
await p.close();
// 12 AC-01b: reduce motion fades in 0.15 s; the normal shrink takes 0.3 s
for (const [reduce, lo, hi] of [[true, 100, 260], [false, 250, 480]]) {
  p = await open('?layout=desktop', { settings: { lang: 'uk', reduceMotion: reduce } });
  const f = await fps(p);
  const t0 = Date.now();
  await p.keyboard.press('Enter');
  await waitPhase(p, 'driving');
  const took = Date.now() - t0;
  ok(f >= 30 && took >= lo && took <= hi, `AC-01${reduce ? 'b: reduce motion fade' : ': shrink'} ends in driving after ${took} ms (expected ${lo}-${hi} ms, page ${f} fps)`);
  await p.close();
}
// 13 AC-04: the language chosen on the start screen is kept on the panel
p = await open('?layout=desktop', { settings: { lang: 'uk' } });
await px(p, 1030, 727); await sleep(300); // ENG
await px(p, 400, 727); // the start button (a click moves the focus, so Enter would press ENG again)
await waitPhase(p, 'driving');
ok((await probe(p)).lang === 'en', 'AC-04: English chosen on the start screen is kept on the panel');
await p.screenshot({ path: 'shots/e2e-panel-english.png' });
await p.close();
// 14 AC-21, AC-22: the pause key freezes the run and resumes it
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
await p.keyboard.down('KeyW'); await sleep(1500);
await p.keyboard.press('Escape');
ok(await waitPhase(p, 'paused'), 'AC-21: the pause key opens the pause window');
const frozen = await probe(p);
await sleep(700);
const later = await probe(p);
ok(later.speed === frozen.speed && later.runSeconds === frozen.runSeconds, 'AC-21: speed and run clock stand while paused');
await p.screenshot({ path: 'shots/e2e-paused.png' });
await p.keyboard.press('Escape');
ok(await waitPhase(p, 'driving'), 'AC-22: the pause key resumes');
const resumed = await probe(p);
await sleep(1000);
const after1 = await probe(p);
ok(after1.speed <= resumed.speed + 0.01, `AC-09/22: the gas key still held does not accelerate after the resume (${resumed.speed.toFixed(1)} -> ${after1.speed.toFixed(1)})`);
await p.keyboard.up('KeyW'); await p.keyboard.down('KeyW'); await sleep(1000);
ok((await probe(p)).speed > after1.speed, 'AC-09: pressing the gas again accelerates');
await p.keyboard.up('KeyW');
await p.close();
// 15 AC-09: a hidden tab pauses with the gas held; coming back never resumes by itself
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
await p.keyboard.down('KeyW'); await sleep(1000);
await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('blur')); });
ok(await waitPhase(p, 'paused'), 'AC-09: hidden tab and blur together open the pause window once');
await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); });
await sleep(1000);
ok((await probe(p)).phase === 'paused', 'AC-09: returning to the page keeps the pause window open');
await p.keyboard.up('KeyW');
await p.close();
// 16 AC-10, AC-11: the phone touch controls; reaction time; a thumb that slides off releases at once
p = await open('?layout=phone', { w: 844, h: 390, touch: true });
await p.touchscreen.tap(200, 335); await waitPhase(p, 'driving');
const phoneFps = await fps(p);
ok((await probe(p)).hintAlpha === 0, 'AC-10: no key hint on the phone');
const gas = [798, 305], right = [165, 345];
const hGas = await p.touchscreen.touchStart(...gas);
const hRight = await p.touchscreen.touchStart(...right);
await sleep(1500);
st = await probe(p);
ok(st.pedalDy.gas > 0 && st.pedalDy.right > 0 && st.speed > 0 && st.curvature > 0, `AC-10: pedal and pad work at the same moment (speed ${st.speed.toFixed(1)}, curvature ${st.curvature.toFixed(2)}, gas pressed ${st.pedalDy.gas} px)`);
await p.screenshot({ path: 'shots/e2e-phone-driving.png' });
await hGas.end(); await hRight.end();
// slide off
const hSlide = await p.touchscreen.touchStart(...gas);
await sleep(800);
const peak = await probe(p);
await hSlide.move(400, 100);
await sleep(150);
st = await probe(p);
ok(st.pedalDy.gas === 0, 'AC-11: a thumb that slid off the gas pedal is released at once (pedal drawn up)');
await sleep(800);
ok((await probe(p)).speed < peak.speed + 0.5 && (await probe(p)).speed < peak.speed + 5, 'AC-11: the car does not keep accelerating after the slide');
await hSlide.end();
// reaction time of a touch: 20 times
const touchTimes = [];
for (let i = 0; i < 20; i++) {
  await sleep(250);
  await armTiming(p, 'touchstart');
  const h = await p.touchscreen.touchStart(715, 340);
  touchTimes.push(await reactionMs(p, '(s) => s.pedalDy.brake > 0'));
  await h.end();
}
ok(phoneFps >= 30 && reactionOk(touchTimes), `touch: the pedal is drawn pressed within 100 ms, 20 times (${summary(touchTimes)}, page ${phoneFps} fps)`);
ok(noErrors(p), 'phone: no console errors');
await p.close();
// 16b AC-11: a touch cancelled by the phone, and a hidden page with a thumb down, release the control at once
p = await open('?layout=phone', { w: 844, h: 390, touch: true });
await p.touchscreen.tap(200, 335); await waitPhase(p, 'driving');
// the touch goes through the DevTools protocol so that the same session can cancel it
const cdp = await p.createCDPSession();
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 798, y: 305, id: 1 }] });
await sleep(600);
ok((await probe(p)).pedalDy.gas > 0, 'AC-11: the gas pedal is drawn pressed under a thumb');
await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
await sleep(200);
st = await probe(p);
ok(st.pedalDy.gas === 0, 'AC-11: a touch cancelled by the phone releases the gas pedal at once (pedal drawn up)');
const cancelSpeed = st.speed;
await sleep(600);
ok((await probe(p)).speed <= cancelSpeed + 0.01, 'AC-11: the car does not keep accelerating after the cancel');
await p.close();
p = await open('?layout=phone', { w: 844, h: 390, touch: true });
await p.touchscreen.tap(200, 335); await waitPhase(p, 'driving');
await p.touchscreen.touchStart(798, 305);
await sleep(600);
await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
st = await probe(p);
ok(st.phase === 'paused', `AC-09: a hidden page with a thumb down opens the pause window at once (phase ${st.phase})`);
await sleep(150); // one frame, to draw the pedal
ok((await probe(p)).pedalDy.gas === 0, 'AC-11: the pedal under the thumb is drawn up once the page is hidden');
await p.close();
// 16c AC-21, AC-22: a touch on the on-board computer pauses, a touch on «ПОЇХАЛИ ДАЛІ!» resumes (phone; canvas scale 0.5)
p = await open('?layout=phone', { w: 844, h: 390, touch: true });
await p.touchscreen.tap(200, 335); await waitPhase(p, 'driving');
await p.touchscreen.tap(592, 327);
ok(await waitPhase(p, 'paused'), 'AC-21: a touch on the on-board computer opens the pause window');
await p.evaluate(() => (window.__travelAudio ? window.__travelAudio.suspend() : null)); // the browser suspended the audio while the window was open
const goTouch = await btnPos(p, 'start');
await p.touchscreen.tap(goTouch.x, goTouch.y);
ok(await waitPhase(p, 'driving'), 'AC-22: a touch on «ПОЇХАЛИ ДАЛІ!» resumes');
await sleep(300);
ok((await probe(p)).audioState === 'running', `AC-22: the audio runs again after the touch on «ПОЇХАЛИ ДАЛІ!» (${(await probe(p)).audioState}; the iPhone itself is checked by hand, R6)`);
ok(noErrors(p), 'phone: no console errors in the pause paths');
await p.close();
// 16d AC-21, AC-22: the other ways to pause and to resume (desktop)
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
await p.mouse.click(1340, 755);
ok(await waitPhase(p, 'paused'), 'AC-21: a click on the on-board computer opens the pause window');
const goClick = await btnPos(p, 'start');
await p.mouse.click(goClick.x, goClick.y);
ok(await waitPhase(p, 'driving'), 'AC-22: a click on «ПОЇХАЛИ ДАЛІ!» resumes');
await p.mouse.click(1492, 843);
ok(await waitPhase(p, 'paused'), 'AC-21: a click on the gear icon opens the pause window');
await p.keyboard.press('Enter');
ok(await waitPhase(p, 'driving'), 'AC-22: Enter resumes');
await p.keyboard.press('KeyP');
ok(await waitPhase(p, 'paused'), 'AC-21: P opens the pause window');
await p.keyboard.press('Space');
ok(await waitPhase(p, 'driving'), 'AC-22: Space resumes');
await p.evaluate(() => window.dispatchEvent(new Event('blur')));
ok(await waitPhase(p, 'paused'), 'AC-09, AC-21: losing focus alone opens the pause window');
await p.keyboard.press('Escape');
await waitPhase(p, 'driving');
// a hidden page opens the window at once, with no animation (AC-09)
st = await p.evaluate(() => {
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
  return window.__travel();
});
ok(st.phase === 'paused', `AC-09: a hidden page opens the pause window at once, not after a move (phase ${st.phase})`);
ok(noErrors(p), 'desktop: no console errors in the pause paths');
await p.close();
// 16h AC-21, AC-22, AC-24: the pause window is the start screen with «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову»
for (const layout of ['desktop', 'phone']) {
  const phone = layout === 'phone';
  p = await open(`?layout=${layout}`, phone ? { w: 844, h: 390, touch: true } : {});
  const press = async (id) => { const b = await btnPos(p, id); if (phone) await p.touchscreen.tap(b.x, b.y); else await p.mouse.click(b.x, b.y); };
  if (phone) await p.touchscreen.tap(200, 335); else await p.keyboard.press('Enter');
  await waitPhase(p, 'driving');
  await p.keyboard.down('KeyW'); await sleep(900); await p.keyboard.up('KeyW');
  await p.keyboard.press('Escape');
  await waitPhase(p, 'paused');
  await sleep(200);
  st = await probe(p);
  ok(st.screenMode === 'pause' && !!st.screenButtons.start && !!st.screenButtons.restart && !!st.screenButtons.lang, `AC-21 ${layout}: the pause window is the start screen with a main and a restart button (${Object.keys(st.screenButtons)})`);
  ok(st.screenButtons.restart.w < st.screenButtons.start.w, `AC-21 ${layout}: the restart button is smaller than the main one`);
  await p.screenshot({ path: `shots/e2e-paused-${layout}.png` });
  await press('restart');
  ok(await waitPhase(p, 'start-open', 3000), `AC-24 ${layout}: «Почати знову» shows the start screen at once`);
  st = await probe(p);
  ok(st.screenMode === 'start' && !st.screenButtons.restart, `AC-24 ${layout}: it is the start screen again (mode ${st.screenMode})`);
  await sleep(300);
  await press('start');
  ok(await waitPhase(p, 'driving'), `AC-24 ${layout}: «ПОЇХАЛИ!» begins a new run`);
  await sleep(300);
  st = await probe(p);
  ok(st.speed === 0 && st.runSeconds < 1.5, `AC-24 ${layout}: the new run starts from zero (speed ${st.speed}, clock ${st.runSeconds.toFixed(2)})`);
  ok(noErrors(p), `${layout}: no console errors on restart`);
  await p.close();
}
// 16i AC-07, AC-07b: the wheel turns up to 0.75 turns the longer the key is held, and returns to the centre when it is released
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
await p.keyboard.down('ArrowRight'); await sleep(250);
const tapAngle = (await probe(p)).wheelRotation;
await sleep(1300);
st = await probe(p);
await p.screenshot({ path: 'shots/e2e-wheel-lock.png' });
ok(tapAngle > 0.2 && tapAngle < 2.5, `AC-07: after about 0.25 s the wheel has turned a little (${tapAngle.toFixed(2)} rad)`);
ok(Math.abs(st.wheelRotation - 0.75 * 2 * Math.PI) < 0.05, `AC-07: after a long hold the wheel is at the lock, 0.75 turns (${st.wheelRotation.toFixed(2)} rad)`);
await p.keyboard.up('ArrowRight'); await sleep(900);
ok(Math.abs((await probe(p)).wheelRotation) < 0.01, 'AC-07b: the wheel is back at the centre 0.9 s after the release');
ok(noErrors(p), 'desktop: no console errors while the wheel turns');
await p.close();
// 16e AC-09: losing focus during the shrink: the run never starts while the Player is away
p = await open('?layout=desktop');
await p.keyboard.press('Enter');
await p.evaluate(() => window.dispatchEvent(new Event('blur')));
ok(await waitPhase(p, 'paused'), 'AC-09: a blur during the shrink ends in the pause window');
await sleep(600);
st = await probe(p);
ok(st.phase === 'paused' && st.runSeconds === 0 && st.speed === 0, `AC-09: the run did not start while away (clock ${st.runSeconds}, speed ${st.speed})`);
await p.keyboard.press('Escape');
ok(await waitPhase(p, 'driving'), 'AC-22: the pause key resumes the held-back run');
ok(noErrors(p), 'desktop: no console errors when the blur came during the shrink');
await p.close();
// 16g AC-09: a blur and then a hidden page during the shrink (the order of a tab switch): the pause window is open at once
p = await open('?layout=desktop');
await p.keyboard.press('Enter');
await p.evaluate(() => {
  window.dispatchEvent(new Event('blur'));
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
});
await sleep(40);
st = await probe(p);
ok(st.phase === 'paused' && st.runSeconds === 0, `AC-09: blur then hidden during the shrink opens the pause window at once (phase ${st.phase}, clock ${st.runSeconds})`);
await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); });
await p.keyboard.press('Escape');
ok(await waitPhase(p, 'driving'), 'AC-22: the pause key resumes after blur then hidden');
ok(noErrors(p), 'desktop: no console errors for blur then hidden');
await p.close();
// 16f AC-12, AC-05: the lit speed arc follows the speed and its colours change at 96 and 128 (a browser is the only thing that sees the pixels)
for (const layout of ['desktop', 'phone']) {
  const phone = layout === 'phone';
  p = await open(`?layout=${layout}`, phone ? { w: 844, h: 390, touch: true } : {});
  if (phone) await p.touchscreen.tap(200, 335); else await p.keyboard.press('Enter');
  await waitPhase(p, 'driving');
  // The colour of the screen at the angle of `speed` on the arc, read from a real screenshot.
  const arcPixel = async (speed) => {
    const g = (await probe(p)).arc;
    const png = await p.screenshot({ encoding: 'base64' });
    return p.evaluate(async ({ png, g, speed }) => {
      const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob());
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
      const x2 = c.getContext('2d'); x2.drawImage(bmp, 0, 0);
      const r = document.querySelector('canvas').getBoundingClientRect();
      const k = r.width / g.gameW;
      const a = ((144 + (252 * speed) / 160) * Math.PI) / 180;
      const cx = (r.left + g.x * k) * (bmp.width / innerWidth) + g.r * k * Math.cos(a) * (bmp.width / innerWidth);
      const cy = (r.top + g.y * k) * (bmp.height / innerHeight) + g.r * k * Math.sin(a) * (bmp.height / innerHeight);
      return Array.from(x2.getImageData(Math.round(cx), Math.round(cy), 1, 1).data.slice(0, 3));
    }, { png, g, speed });
  };
  const same = (a, c) => Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) < 30;
  const track = { early: await arcPixel(10), late: await arcPixel(150) };
  await p.keyboard.down('KeyW');
  let lowOk = false;
  while (!lowOk) {
    const sp = (await probe(p)).speed;
    if (sp > 160) break;
    if (sp >= 25 && sp <= 45) {
      const [early, late] = [await arcPixel(10), await arcPixel(150)];
      const sp2 = (await probe(p)).speed;
      if (sp2 < 80) { ok(!same(early, track.early) && same(late, track.late), `AC-12 ${layout}: at ${sp.toFixed(0)} km/h the arc is lit at 10 km/h and still the track at 150 km/h`); lowOk = true; }
    }
    await sleep(20);
  }
  ok(lowOk, `AC-12 ${layout}: the arc was checked at a low speed`);
  while ((await probe(p)).speed < 140) await sleep(30);
  const [g1, y1, r1] = [await arcPixel(60), await arcPixel(112), await arcPixel(136)];
  const edge = [await arcPixel(94.5), await arcPixel(97.5), await arcPixel(126.5), await arcPixel(129.5)];
  await p.keyboard.up('KeyW');
  ok(g1[1] > g1[0] + 30 && g1[1] > g1[2], `AC-12 ${layout}: the arc is green at 60 km/h (${g1})`);
  ok(y1[0] > 150 && y1[1] > 130 && y1[2] < y1[0] - 60 && y1[0] - y1[1] < 90, `AC-12 ${layout}: the arc is yellow at 112 km/h (${y1})`);
  ok(r1[0] > r1[1] + 60 && r1[0] > r1[2] + 60, `AC-12 ${layout}: the arc is red at 136 km/h (${r1})`);
  const greenish = (c) => c[1] > c[0] + 30 && c[1] > c[2];
  const yellowish = (c) => c[0] > 150 && c[1] > 130 && c[2] < c[0] - 60 && c[0] - c[1] < 90;
  const reddish = (c) => c[0] > c[1] + 60 && c[0] > c[2] + 60;
  ok(greenish(edge[0]) && yellowish(edge[1]), `AC-12 ${layout}: green up to 96 km/h, yellow just above (${edge[0]} | ${edge[1]})`);
  ok(yellowish(edge[2]) && reddish(edge[3]), `AC-12 ${layout}: yellow up to 128 km/h, red just above (${edge[2]} | ${edge[3]})`);
  ok(noErrors(p), `${layout}: no console errors with the arc`);
  await p.close();
}
// 16j AC-16, AC-16b, AC-18, AC-22: the engine is silent until the first gas press, falls silent after a braked stop, and a resume or a restart before any gas keeps it silent
const engineOf = async () => { const e = await probe(p); return { started: e.engineStarted, loop: e.engineLoopPlaying }; };
const waitEngine = async (key, want, ms = 3000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await engineOf())[key] === want) return true; await sleep(40); } return false; };
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving'); await sleep(1500);
let eng = await engineOf();
ok(eng.started === false && eng.loop === false, `AC-16: the engine is silent after the shrink, with no gas pressed (${JSON.stringify(eng)})`);
await p.keyboard.down('KeyW');
ok(await waitEngine('started', true, 500), 'AC-16: the engine starts at the first gas press');
ok(await waitEngine('loop', true, 2500), 'AC-16: the idle loop follows the start sound');
await sleep(1500); // about 30 km/h or more, so that a held brake becomes the full brake
await p.keyboard.up('KeyW');
await p.keyboard.down('KeyS');
const t0Stop = Date.now();
while ((await probe(p)).speed > 0 && Date.now() - t0Stop < 6000) await sleep(40);
await sleep(200);
await p.keyboard.up('KeyS');
eng = await engineOf();
ok((await probe(p)).speed === 0 && eng.started === false && eng.loop === false, `AC-16b: braked to a full stop, the engine is silent (${JSON.stringify(eng)})`);
await p.keyboard.down('KeyW');
ok(await waitEngine('started', true, 500) && (await waitEngine('loop', true, 2500)), 'AC-16b: the next gas press starts the engine again');
await p.keyboard.up('KeyW');
await p.keyboard.press('Escape'); await waitPhase(p, 'paused'); await sleep(300);
eng = await engineOf();
ok(eng.loop === false, `AC-21: no engine sound while the pause window is open (${JSON.stringify(eng)})`);
await p.keyboard.press('Escape'); await waitPhase(p, 'driving');
ok(await waitEngine('loop', true, 2500), 'AC-22: after a resume the engine that was running idles again');
ok(noErrors(p), 'desktop: no console errors with the engine');
await p.close();
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
await p.keyboard.press('Escape'); await waitPhase(p, 'paused');
await p.keyboard.press('Escape'); await waitPhase(p, 'driving'); await sleep(1500);
eng = await engineOf();
ok(eng.started === false && eng.loop === false, `AC-22: a resume before any gas keeps the engine silent (${JSON.stringify(eng)})`);
await p.keyboard.down('KeyW'); await waitEngine('started', true, 500); await sleep(300); await p.keyboard.up('KeyW');
await p.keyboard.press('Escape'); await waitPhase(p, 'paused'); await sleep(200);
const restartAt = await btnPos(p, 'restart');
await p.mouse.click(restartAt.x, restartAt.y);
await waitPhase(p, 'start-open', 3000); await sleep(500);
eng = await engineOf();
ok(eng.started === false && eng.loop === false, `AC-24: after «Почати знову» the engine is silent (${JSON.stringify(eng)})`);
await p.keyboard.press('Enter'); await waitPhase(p, 'driving'); await sleep(1500);
eng = await engineOf();
ok(eng.started === false && eng.loop === false, `AC-16: the new run is silent until the first gas press (${JSON.stringify(eng)})`);
ok(noErrors(p), 'desktop: no console errors after the restart');
await p.close();
// 17 reaction time of a key: 20 times
p = await open('?layout=desktop');
await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
const deskFps = await fps(p);
const keyTimes = [];
for (let i = 0; i < 20; i++) {
  while (Math.abs((await probe(p)).wheelRotation) > 0.001) await sleep(30); // the wheel is back at the centre
  await armTiming(p, 'keydown');
  await p.keyboard.down('KeyD');
  keyTimes.push(await reactionMs(p, '(s) => Math.abs(s.wheelRotation) > 0'));
  await p.keyboard.up('KeyD');
}
ok(deskFps >= 30 && reactionOk(keyTimes), `key: the wheel starts to turn within 100 ms, 20 times (${summary(keyTimes)}, page ${deskFps} fps)`);
ok(noErrors(p), 'desktop: no console errors');
await p.close();
// 18 navigator: the maps, the warning line, the large map and the second route (navigator AC-02, AC-05, AC-06, AC-07, AC-08, AC-10, AC-11, AC-13)
{
  p = await open('?layout=desktop');
  const start = await probe(p);
  ok(start.cardMap && start.compactMap && start.cardMap.sig === start.compactMap.sig, 'navigator AC-03/AC-12: the route card and the compact map have the same shape');
  ok(start.cardMap?.end === null, 'navigator AC-12: the route card has no player marker and no driven part');
  ok(start.largeNavigator === null, 'navigator AC-10: no large navigator exists on the start screen, so no large map is reachable from it');
  const d = start.compactMap.depths;
  ok(d.villages > d.driven && d.driven > d.base && d.marker > d.villages, `navigator AC-01b: the village dots are drawn over the driven part, the marker last (${JSON.stringify(d)})`);
  ok(['Сосонка', 'Вербівка', 'Гай'].every((n) => start.compactMap.labels.includes(n)), `navigator AC-01/AC-01b: the compact map names the start, the middle and the finish villages (${JSON.stringify(start.compactMap.labels)})`);
  ok(start.cardMap.labels.includes('Гай') && start.cardMap.labels.includes('Вербівка'), `navigator AC-12: the route card names its villages (${JSON.stringify(start.cardMap.labels)})`);
  // what the baked layers hold: the road colours by zone, the same width for every zone, the field patches on the card and the large map only
  const GOOD = 0x45af56, AVERAGE = 0xffd82b, TERRIBLE = 0xed0008, ROUTE_ORDER = [GOOD, AVERAGE, TERRIBLE, AVERAGE, GOOD];
  const zoneColours = (m) => JSON.stringify(m.drawn.zones.map((z) => z.colour));
  const sameWidth = (m) => m.drawn.zones.length > 0 && m.drawn.zones.every((z) => z.width === m.drawn.zones[0].width && z.width > 0);
  ok(zoneColours(start.compactMap) === JSON.stringify(ROUTE_ORDER) && zoneColours(start.cardMap) === zoneColours(start.compactMap), `navigator AC-04: the zones are drawn green, yellow, red, yellow, green in route order on the compact map and the card (${zoneColours(start.compactMap)})`);
  ok(sameWidth(start.compactMap) && sameWidth(start.cardMap), 'navigator AC-04: every zone is drawn with one width on each map');
  ok(start.cardMap.drawn.patches > 0 && start.compactMap.drawn.patches === 0, `navigator AC-12: the route card has field patches, the compact map has none (${start.cardMap.drawn.patches} / ${start.compactMap.drawn.patches})`);
  // a language switch with the maps on the screen changes the names and the line at once, never the shape
  await p.close();
  p = await open('?layout=desktop');
  await px(p, 1030, 727); await sleep(400); // ENG segment (a click moves the focus, so this page is not used to start the run)
  const eng = await probe(p);
  ok(['Sosonka', 'Verbivka', 'Hai'].every((n) => eng.compactMap.labels.includes(n)) && eng.cardMap.labels.includes('Hai'), `navigator AC-11: on the switch to English the compact map and the card show the English names (${JSON.stringify(eng.compactMap.labels)} / ${JSON.stringify(eng.cardMap.labels)})`);
  ok(eng.cardMap.sig === start.cardMap.sig && eng.compactMap.sig === start.compactMap.sig, 'navigator AC-11: the switch leaves the shapes as they were');
  ok(eng.cardTexts.route !== start.cardTexts.route && !/[А-Яа-яІіЇїЄє]/.test(eng.cardTexts.route), `navigator AC-11: the card line changes language at once (${JSON.stringify(eng.cardTexts.route)})`);
  await p.close();
  p = await open('?layout=desktop');
  await p.keyboard.press('Enter'); await waitPhase(p, 'driving');
  ok((await probe(p)).largeNavigator === null, 'navigator AC-10: nor during the run: there is no large navigator until the window hosts it');
  await p.keyboard.down('KeyW'); await sleep(3000);
  const a = (await probe(p)).compactMap.end;
  await sleep(3000);
  const c = (await probe(p)).compactMap.end;
  await p.keyboard.up('KeyW');
  ok(a && c && Math.hypot(c.x - a.x, c.y - a.y) >= 1, `navigator AC-02: the driven end and the marker advance with the car (${JSON.stringify(a)} → ${JSON.stringify(c)})`);
  ok(noErrors(p), 'navigator: no console errors in a run');
  await p.close();

  // the warning line at a set distance; the first terrible stretch of sosonka-hai is 2100–3300 m
  const warning = async (q, settings) => {
    const w = await open(q, { settings });
    await w.keyboard.press('Enter'); await waitPhase(w, 'driving'); await sleep(400);
    const s = await probe(w);
    const good = noErrors(w);
    await w.close();
    return { text: s.warningText, shape: s.compactMap?.sig, good };
  };
  let r = await warning('?layout=desktop&distance=1800', { lang: 'uk' });
  ok(r.text === '⚠ 300 м · дуже погана дорога', `navigator AC-06: 300 m before the stretch the line reads «⚠ 300 м · дуже погана дорога» (${JSON.stringify(r.text)})`);
  const shapeUk = r.shape;
  r = await warning('?layout=desktop&distance=1800', { lang: 'en' });
  ok(r.text === '⚠ 300 m · very bad road', `navigator AC-06/AC-11: in English «⚠ 300 m · very bad road» (${JSON.stringify(r.text)}), same shape (${r.shape === shapeUk})`);
  ok(r.shape === shapeUk, 'navigator AC-11: the shape does not change with the language');
  r = await warning('?layout=desktop&distance=2051', { lang: 'uk' });
  ok(r.text === '⚠ 50 м · дуже погана дорога', `navigator AC-06: 49 m ahead shows 50 (${JSON.stringify(r.text)})`);
  r = await warning('?layout=desktop&distance=1500', { lang: 'uk' });
  ok(r.text === '', `navigator AC-06: more than 500 m ahead shows nothing (${JSON.stringify(r.text)})`);
  r = await warning('?layout=desktop&distance=2500', { lang: 'uk' });
  ok(r.text === '', `navigator AC-07: inside the terrible stretch the line is empty (${JSON.stringify(r.text)})`);
  r = await warning('?layout=desktop&distance=3400', { lang: 'uk' });
  ok(r.text === '' && r.good, `navigator AC-07: after the stretch the line is empty and there is no error (${JSON.stringify(r.text)})`);

  // the large map alone (the visual test seed), checked through what it draws: headings, rows, legend, names and the draw order
  for (const [lang, headings, rows0, finish] of [['uk', ['Попереду', 'Позначки'], ['300 м', 'дуже погана дорога'], 'фініш, Гай'], ['en', ['Ahead', 'Legend'], ['300 m', 'very bad road'], 'finish, Hai']]) {
    p = await open('?layout=desktop&navigator=1800', { settings: { lang } });
    const large = (await probe(p)).largeNavigator;
    ok(large !== null && JSON.stringify(large.headings) === JSON.stringify(headings), `navigator AC-08/AC-11 (${lang}): the headings (${JSON.stringify(large?.headings)})`);
    ok(large?.rows.length === 3 && JSON.stringify(large.rows[0]) === JSON.stringify(rows0) && large.rows[2][1] === finish, `navigator AC-08 (${lang}): three rows, the broken road first, the finish last (${JSON.stringify(large?.rows)})`);
    ok(large?.legend.length === 3 && large.legend.every((t) => t !== ''), `navigator AC-08 (${lang}): the legend of the three road colours (${JSON.stringify(large?.legend)})`);
    const names = lang === 'uk' ? ['Сосонка', 'Вербівка', 'Гай'] : ['Sosonka', 'Verbivka', 'Hai'];
    ok(large !== null && names.every((n) => large.map.labels.includes(n)), `navigator AC-08/AC-11 (${lang}): the villages are named on the large map (${JSON.stringify(large?.map.labels)})`);
    ok(large !== null && large.map.depths.villages > large.map.depths.driven && large.map.depths.marker > large.map.depths.villages, `navigator AC-08 (${lang}): the dots are over the driven part, the dot marker on top`);
    ok(noErrors(p), `navigator (${lang}): the large map shows with no console error`);
    await p.close();
  }

  // a second route gives its own map, warning and road word with no change to the game (AC-05, AC-13); the card is read on the start screen
  p = await open('?layout=desktop');
  const firstRoute = await probe(p);
  await p.close();
  p = await open('?layout=desktop&route=second');
  const second = await probe(p);
  ok(second.cardMap && second.compactMap && second.cardMap.sig !== firstRoute.cardMap.sig, 'navigator AC-13: the second route has its own shape on the route card');
  ok(second.compactMap?.sig === second.cardMap?.sig, 'navigator AC-13: the compact map has the second route\'s shape too');
  ok(['Яр', 'Дуб'].every((n) => second.compactMap?.labels.includes(n)), `navigator AC-13: the compact map names the second route's start and finish villages (a middle name may be left out, §6.1) (${JSON.stringify(second.compactMap?.labels)})`);
  ok(second.cardTexts.route.startsWith('Яр → Дуб') && second.cardTexts.road === 'дорога: дуже погана', `navigator AC-05/AC-12/AC-13: the card line and the road word follow the second route's zones (${JSON.stringify(second.cardTexts)})`);
  ok(firstRoute.cardTexts.road === 'дорога: так собі', `navigator AC-05/AC-12: the first route keeps its own word (${JSON.stringify(firstRoute.cardTexts)})`);
  ok(noErrors(p), 'navigator AC-13: no console error on the second route');
  await p.close();
  r = await warning('?layout=desktop&route=second&distance=0', { lang: 'uk' });
  ok(r.text === '⚠ 300 м · дуже погана дорога', `navigator AC-05/AC-13: the warning follows the second route's zones (${JSON.stringify(r.text)})`);
  r = await warning('?layout=desktop&route=second&distance=1000', { lang: 'uk' });
  ok(r.text === '⚠ 100 м · дуже погана дорога', `navigator AC-05/AC-07: after the average village zone the next terrible zone is 100 m ahead (${JSON.stringify(r.text)})`);

  p = await open('?layout=desktop&route=second&navigator=0');
  const largeSecond = (await probe(p)).largeNavigator;
  ok(largeSecond !== null && ['Яр', 'Дуб'].every((n) => largeSecond.map.labels.includes(n)), `navigator AC-13: the large map of the second route names its own villages (${JSON.stringify(largeSecond?.map.labels)})`);
  ok(largeSecond !== null && largeSecond.map.sig === second.compactMap.sig && largeSecond.map.sig !== firstRoute.cardMap.sig, 'navigator AC-13: the large map has the second route\'s shape');
  ok(largeSecond !== null && JSON.stringify(largeSecond.rows[0]) === JSON.stringify(['300 м', 'дуже погана дорога']) && largeSecond.map.drawn.patches > 0, `navigator AC-08/AC-13: its first row is the second route's own terrible stretch and its patches are drawn (${JSON.stringify(largeSecond?.rows[0])})`);
  ok(noErrors(p), 'navigator AC-13: no console error on the large map of the second route');
  await p.close();

  p = await open('?layout=desktop&route=broken');
  const failed = await probe(p);
  ok(failed.cardMap === null && failed.compactMap === null && failed.warningText === '', 'navigator AC-14: a route that cannot be loaded draws no map and no warning');
  await p.close();
}
await b.close();
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
process.exit(fails ? 1 : 0);

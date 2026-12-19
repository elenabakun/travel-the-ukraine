const puppeteer = require(process.env.PUP); const fs = require('fs');
const towns = [[0.25, 'Сосонка'], [0.55, 'Вишневе'], [0.8, 'Гай']];
const D = {w: 1600, h: 900, k: 1, dashY: 610, wheelX: 800, wheelY: 1000, wheelR: 360, dialY: 800, clusterW: 420, clusterH: 170, screenY: 650, screenW: 380, screenH: 210, radioX: 1150, keys: {x: 60, y: 680}, crack: true,
  speed: 54, condition: 62, steer: -0.12, time: '02:41', best: '02:35', progress: 0.42, lang: 'uk', towns, win: {x: 130, y: 80, w: 1340, h: 740}};
const Ph = {w: 1688, h: 780, k: 0.82, dashY: 520, wheelX: 844, wheelY: 860, wheelR: 300, dialY: 690, clusterW: 380, clusterH: 160, screenY: 560, screenW: 320, screenH: 190, radioX: 1025, bgY: 70, crack: true,
  speed: 54, condition: 62, steer: -0.12, time: '02:41', best: '02:35', progress: 0.42, lang: 'uk', towns,
  touch: {lx: 120, gap: 210, y: 690, r: 78, bx: 1355, by: 610, bw: 150, bh: 140, gx: 1530, gy: 470, gw: 135, gh: 280}, win: {x: 50, y: 25, w: 1588, h: 730}};
const atStart = {speed: 0, steer: 0, time: '00:00', progress: 0, condition: 100, crack: false};
const SHOTS = {
  'd-start': {...D, ...atStart, mode: 'start', keys: null}, 'd-settings': {...D, mode: 'settings'}, 'd-drive': {...D, compactPlus: true},
  'd-nav': {...D, mode: 'nav'}, 'd-music': {...D, mode: 'music'}, 'd-result': {...D, mode: 'result', result: 'win', progress: 1, speed: 0, time: '02:31', condition: 23},
  'd-anim-0': {...D, compactPlus: true}, 'd-anim-1': {...D, mode: 'settings', anim: 0.3}, 'd-anim-2': {...D, mode: 'settings', anim: 0.6}, 'd-anim-3': {...D, mode: 'settings', anim: 1},
  'p-start': {...Ph, ...atStart, mode: 'start'}, 'p-settings': {...Ph, mode: 'settings'}, 'p-drive': {...Ph, compactPlus: true},
};
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); await p.setViewport({width:1700,height:900});
  p.on('pageerror', e => console.log('PAGEERROR:', e.message)); p.on('console', m => m.type() === 'error' && console.log('console:', m.text()));
  await p.goto('http://localhost:8770/bk.html', {waitUntil:'networkidle0'}); await p.waitForFunction('window.bkReady && window.paintBK');
  for (const name of (process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SHOTS))) {
    const url = await p.evaluate((l) => window.paintBK(l), SHOTS[name]);
    fs.writeFileSync(`out/${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(name, 'ok');
  }
  await b.close();
})();

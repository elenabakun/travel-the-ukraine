const puppeteer = require(process.env.PUP);
const fs = require('fs');
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); await p.setViewport({width:1600,height:900});
  p.on('pageerror', e => console.log('PAGEERROR:', e.message));
  await p.goto('http://localhost:8766/scene.html', {waitUntil:'networkidle0'});
  await p.evaluate(() => window.renderScene('village'));
  const fn = process.argv[3] || "editedSprites"; const out = await p.evaluate((f) => window[f](), fn);
  fs.mkdirSync(process.argv[2], {recursive: true});
  for (const [n, u] of Object.entries(out)) fs.writeFileSync(`${process.argv[2]}/${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
  console.log(Object.keys(out).join(' '));
  await b.close();
})();

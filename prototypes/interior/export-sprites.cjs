const puppeteer = require(process.env.PUP);
const fs = require('fs');
const dir = process.argv[2];
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); p.on('pageerror', e => console.log('PAGEERROR:', e.message));
  await p.goto('http://localhost:8767/interior.html', {waitUntil:'networkidle0'});
  const out = await p.evaluate(() => window.exportSprites());
  fs.mkdirSync(dir, {recursive: true});
  for (const [n, url] of Object.entries(out)) fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(url.split(',')[1], 'base64'));
  console.log(Object.keys(out).length, 'sprites'); await b.close();
})();

const puppeteer = require(process.env.PUP);
const fs = require('fs');
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); await p.setViewport({width:1600,height:900});
  p.on('pageerror', e => console.log('PAGEERROR:', e.message));
  await p.goto('http://localhost:8766/scene.html', {waitUntil:'networkidle0'});
  await p.evaluate(() => window.renderScene('village'));
  const out = await p.evaluate(() => {
    const names = Object.keys(TEX), c = document.createElement('canvas'); c.width = 256 * names.length; c.height = 256 + 40;
    const g = c.getContext('2d'); names.forEach((n, i) => { g.drawImage(TEX[n].canvas, i * 256, 0); g.fillStyle = TEX[n].base; g.fillRect(i * 256, 256, 256, 40); });
    return {url: c.toDataURL(), names, pal: PAL};
  });
  fs.writeFileSync('tex.png', Buffer.from(out.url.split(',')[1], 'base64'));
  console.log(out.names.join(' ')); console.log(JSON.stringify(out.pal));
  await b.close();
})();

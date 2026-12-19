const puppeteer = require(process.env.PUP);
const fs = require('fs');
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); await p.setViewport({width:1600,height:900});
  p.on('pageerror', e => console.log('PAGEERROR:', e.message));
  p.on('console', m => console.log('console:', m.text()));
  await p.goto('http://localhost:8766/scene.html', {waitUntil:'networkidle0'});
  for (const name of process.argv.slice(2)) {
    const t = Date.now();
    const url = await p.evaluate(n => window.renderScene(n), name);
    fs.writeFileSync(`out-${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log(name, Date.now() - t, 'ms');
  }
  await b.close();
})();

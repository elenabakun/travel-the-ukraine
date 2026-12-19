const puppeteer = require(process.env.PUP);
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); await p.setViewport({width:1600,height:900});
  const times = {};
  p.on('console', m => { const t = m.text().match(/draw ms (\d+)/); if (t) (times[p._cur] = times[p._cur] || []).push(+t[1]); });
  await p.goto('http://localhost:8766/scene.html', {waitUntil:'networkidle0'});
  for (const name of ['broken', 'village']) for (const plain of [true, false]) for (let i = 0; i < 4; i++) {
    p._cur = name + (plain ? ' plain' : ' textured'); await p.evaluate((n, pl) => window.renderScene(n, pl), name, plain);
  }
  for (const [k, v] of Object.entries(times)) { v.shift(); console.log(k, 'median ms', v.sort((a, b) => a - b)[1]); }
  await b.close();
})();

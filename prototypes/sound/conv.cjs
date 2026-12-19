const puppeteer = require(process.env.PUP); const fs = require('fs');
(async () => {
  const picks = JSON.parse(fs.readFileSync('picks.json'));
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8768/conv.html');
  const meta = [];
  for (const [group, id, file, source, author, licence, loop] of picks) {
    const r = await p.evaluate((u) => window.conv(u), '/' + file);
    fs.writeFileSync(`page/a/${id}.wav`, Buffer.from(r.b64, 'base64'));
    meta.push({group, id, source, author, licence, loop: !!loop, dur: +r.dur.toFixed(2), peak: +r.peak.toFixed(2), orig: file});
    console.log(id, r.dur.toFixed(2), r.peak.toFixed(2));
  }
  fs.writeFileSync('page/meta.json', JSON.stringify(meta, null, 1)); await b.close();
})();

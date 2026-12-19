// Exports the prepared art: edited road sprites, enhanced object sprites, texture tiles, palette.
const puppeteer = require(process.env.PUP);
const fs = require('fs');
const out = process.argv[2];
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p = await b.newPage(); await p.setViewport({width:1600,height:900});
  p.on('pageerror', e => console.log('PAGEERROR:', e.message));
  await p.goto('http://localhost:8766/scene.html', {waitUntil:'networkidle0'});
  await p.evaluate(() => window.renderScene('village'));
  const save = (dir, n, url) => { fs.mkdirSync(`${out}/${dir}`, {recursive: true}); fs.writeFileSync(`${out}/${dir}/${n}.png`, Buffer.from(url.split(',')[1], 'base64')); };
  const road = await p.evaluate(() => window.editedSprites());
  for (const [n, u] of Object.entries(road)) save('sprites/road', n, u);
  const obj = await p.evaluate(() => window.enhancedSprites());
  for (const [n, u] of Object.entries(obj)) save('sprites/objects', n, u);
  const tex = await p.evaluate(() => window.textureTiles());
  const bases = {};
  for (const [n, t] of Object.entries(tex)) { save('textures', n, t.png); bases[n] = t.base; }
  const info = await p.evaluate(() => ({size: SIZE, flat: FLAT, pal: window.palette(), groundTex: GROUND_TEX, texCm: TEX_CM, texFar: TEX_FAR, tint: ROAD_TINT}));
  fs.writeFileSync(`${out}/prepared.json`, JSON.stringify({...info, textureBase: bases}, null, 1));
  console.log(Object.keys(road).length, 'road', Object.keys(obj).length, 'objects', Object.keys(tex).length, 'textures');
  await b.close();
})();

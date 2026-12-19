// npm run art — turns the prepared art into web assets in public/assets/ (docs/architecture-map.md §Stack).
//
// Source: the prepared art folder, a clone of the private repo elenabakun/travel-art-prepared.
//   Path: TRAVEL_ART_DIR, else "artDir" in art.config.local.json (untracked), else ../travel-art-prepared.
// Output (committed): public/assets/
//   images/<group>/<name>.webp downscaled sprites and textures, WebP with alpha (PNG of the paintings is ~6× larger)
//   sprites.json               sprite manifest: sizes in metres, anchors, texture scale (from the prepared manifest)
//   sounds/<SET>/<id>.mp3|wav  one-shots as MP3, loops as 22.05 kHz mono WAV (no MP3 padding at the loop seam)
//   sounds.json                sound manifest: sets, loop flag, duration
//   sounds/CREDITS.md          sound authors and licences
// Idempotent: a file is rebuilt only when its source is newer; manifests are written with stable content.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '..');
const OUT = join(ROOT, 'public/assets');

// Sprites from the owner's paintings (road, objects) share one density in pixels per metre, so all elements keep
// a balanced size relative to each other; the density is set so that the largest object (the church, 16.25 m)
// fits MAX_TEXTURE_PX. Every output is then smaller than the original painting: full-size art is never published.
const MAX_TEXTURE_PX = 2048; // default value: a texture size every WebGL device supports
// Screen-space images: background at most the reference screen width; interior sprites are drawn for the game
// (not paintings) at reference size; textures are 256 px tiles.
const MAX_SIDE = { background: 1600, interior: Infinity, textures: Infinity };
const MP3_QUALITY = '4'; // LAME VBR quality, about 165 kbit/s
const WEBP_QUALITY = 85; // default value; checked against the reference images

function artDir() {
  if (process.env.TRAVEL_ART_DIR) return resolve(process.env.TRAVEL_ART_DIR);
  const local = join(ROOT, 'art.config.local.json');
  if (existsSync(local)) return resolve(ROOT, JSON.parse(readFileSync(local, 'utf8')).artDir);
  return resolve(ROOT, '../travel-art-prepared');
}

const fresh = (src, dst) => existsSync(dst) && statSync(dst).mtimeMs >= statSync(src).mtimeMs;
const ensureDir = (file) => mkdirSync(dirname(file), { recursive: true });
const writeIfChanged = (file, text) => {
  ensureDir(file);
  if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text);
};

async function image(src, dst, maxSide) {
  if (fresh(src, dst)) return false;
  ensureDir(dst);
  const img = sharp(src);
  const { width, height } = await img.metadata();
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const pipeline = scale < 1 ? img.resize(Math.round(width * scale), Math.round(height * scale)) : img;
  await pipeline.webp({ quality: WEBP_QUALITY, alphaQuality: 100, effort: 6 }).toFile(dst);
  return true;
}

function sound(src, dst, loop) {
  if (fresh(src, dst)) return false;
  ensureDir(dst);
  const codec = loop ? ['-ac', '1', '-ar', '22050', '-c:a', 'pcm_s16le'] : ['-c:a', 'libmp3lame', '-q:a', MP3_QUALITY];
  execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', src, ...codec, dst]);
  return true;
}

async function main() {
  const art = artDir();
  const manifestPath = join(art, 'manifest.json');
  if (!existsSync(manifestPath)) {
    console.error(`Prepared art not found at ${art}. Clone elenabakun/travel-art-prepared there or set TRAVEL_ART_DIR.`);
    process.exit(1);
  }
  const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
  let built = 0;

  // images
  const group = (file) => file.split('/').at(-2); // sprites/<group>/x.png or textures/x.png
  const outImage = (file) => `images/${group(file)}/${file.split('/').at(-1).replace(/\.png$/, '.webp')}`;
  const longest = (e) => Math.max(e.width_m, e.height_m);
  const pxPerMetre = MAX_TEXTURE_PX / Math.max(...m.sprites.map(longest));
  for (const e of m.sprites) {
    const px = Math.round(longest(e) * pxPerMetre);
    if (px >= Math.max(...e.pixels) + 1) throw new Error(`${e.name}: prepared file is smaller than ${px} px; it would be upscaled`);
    built += (await image(join(art, e.file), join(OUT, outImage(e.file)), px)) ? 1 : 0;
  }
  for (const e of [...m.background, ...m.textures]) built += (await image(join(art, e.file), join(OUT, outImage(e.file)), MAX_SIDE[group(e.file)])) ? 1 : 0;
  const interior = Object.keys(m.interior.files).map((name) => `${m.interior.folder}${name}.png`);
  for (const f of interior) built += (await image(join(art, f), join(OUT, outImage(f)), MAX_SIDE.interior)) ? 1 : 0;

  // the pixel size of the prepared file does not apply to the output
  const withOut = (e) => Object.fromEntries(Object.entries({ ...e, file: outImage(e.file) }).filter(([k]) => k !== 'pixels'));
  const sprites = {
    sprites: m.sprites.map(withOut),
    background: m.background.map(withOut),
    textures: m.textures.map(withOut),
    ground_texture_by_zone: m.ground_texture_by_zone,
    texture_far_distance_m: m.texture_far_distance_m,
    sprite_px_per_metre: Math.round(pxPerMetre * 100) / 100,
    interior: Object.fromEntries(Object.entries(m.interior.files).map(([name, size]) => [name, { file: outImage(`${m.interior.folder}${name}.png`), reference_px: size }])),
  };
  writeIfChanged(join(OUT, 'sprites.json'), JSON.stringify(sprites, null, 2) + '\n');

  // sounds
  const soundDir = join(art, 'sounds/final');
  const sm = JSON.parse(readFileSync(join(soundDir, 'manifest.json'), 'utf8'));
  const sets = {};
  for (const [set, files] of Object.entries(sm)) {
    sets[set] = files.map((f) => {
      const file = `sounds/${set}/${f.id}.${f.loop ? 'wav' : 'mp3'}`;
      built += sound(join(soundDir, f.file), join(OUT, file), f.loop) ? 1 : 0;
      return { id: f.id, file, loop: f.loop, duration_s: f.duration_s };
    });
  }
  writeIfChanged(join(OUT, 'sounds.json'), JSON.stringify(sets, null, 2) + '\n');
  const credits = join(OUT, 'sounds/CREDITS.md');
  if (!fresh(join(soundDir, 'CREDITS.md'), credits)) copyFileSync(join(soundDir, 'CREDITS.md'), credits);

  console.log(`art: ${built} file(s) built from ${art}`);
}

await main();

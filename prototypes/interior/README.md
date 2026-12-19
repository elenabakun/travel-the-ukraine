# Interior and dashboard sketch (proposal, 2026-12-18)

Paints the driver's-seat interior and the in-car UI over an approved reference scene (`broken.png`), in the naive gouache style: wobbly hand-drawn outlines, brush-dab fill, painted lines, grain in soft-light. Every colour is from `docs/palette/`.

Run: link the prepared art as `art` (`ln -s ../../../travel-art-prepared art`), serve this folder on port 8767, set `PUP` to a puppeteer install, then `node shoot.cjs desktop phone`. Layout values (wheel, gauges, radio, map, touch controls) are in `shoot.cjs`.

## Sprites for the game

`node export-sprites.cjs <folder>` writes every interior element as its own transparent PNG (22 files), the same painting code as the sketches. The prepared copies live in `travel-art-prepared/sprites/interior/`; what each one is and how the game uses it: `docs/interior-ui.md`.

# Official game palette — specification

**Status:** approved. The colours of the game — textures, sprite edits, interface — come from this palette; the only exceptions are those settled under the open questions below.

**Files:** [`palette.json`](palette.json) (machine-readable, loaded by the game's `content`) and [`palette.png`](palette.png) (swatch sheet).
**Source:** the reference images, processed sprites and textures in `travel-art-prepared/` (not the raw scans). Sky and hills are taken from the reference images as they appear on screen.
**Method:** `prototypes/palette/extract.py` groups the pixels of each set into its main colours (k-means in Lab colour space, so groups follow how colours look to the eye) and takes the median colour of each group. The script prints each colour's share.

![palette](palette.png)

## Groups

| Group | What it covers | Main colours |
|---|---|---|
| sky and distance | sky, distance haze, background hills | sky `#04a5cc`, haze `#cde6ea`, hills `#5ac27b` |
| road | asphalt, repair patches and their tints, markings, broken-edge lip, sand shoulder, stones | asphalt `#858584`, patch `#727272`, marking `#e3dfcf`, sand `#b29c7b` |
| hazards | holes and humps (brown road style) | hole `#605040`, hump `#7a6955` |
| ground | soil, soil under straw, grass, forest floor | soil `#6b4b40`, grass `#2a7b42`, forest floor `#1d562e` |
| plants | tree foliage and trunks, bushes, tufts, sunflowers, wheat, straw | foliage `#63b567`, trunk `#aa5443`, sunflower petal `#ffdd27`, wheat `#ffd82b` |
| buildings | walls, thatch, brick, windows, roofs, church | wall `#d2d0cf`, roof `#bf0000`, dome `#e3a206` |
| vehicles | body colours, glass, tyres | red `#ed0008`, blue `#008dd5`, yellow `#fbe608` |
| ui | dashboard and screens ([`../interior-ui.md`](../interior-ui.md) §2) | ink `#2b2a28`, paper `#fbe8b6`, accent `#ffd82b`, ok `#45af56`, danger `#ed0008` |

## Requirements

- Textures and objects share this one palette. The colours of textures and of sprite edits may be adjusted to fit it ([`../scene-rules.md`](../scene-rules.md) Part 2).
- Holes and humps use the brown road colours (`hole`, `hump`), never pink.
- The game's colours match the palette; this is part of visual acceptance ([`../visual-acceptance.md`](../visual-acceptance.md) V15).
- Far objects and ground blend towards `haze`. Ground takes 55% of the haze, so distant fields keep their colour ([`../texture-guide.md`](../texture-guide.md) §3).
- The palette changes only with the product owner's approval. After any approved change to the art, `extract.py` is re-run and `palette.json` and this file are updated together.

## Open questions

- P1. May a new texture, sprite edit or UI colour use a colour that is not in the palette, and if so, how close to an existing colour of the same group must it be (for example, ΔE below 10)?
- P2. Is the screen colour `#24323a` ([`../interior-ui.md`](../interior-ui.md) §2) added to the ui group?

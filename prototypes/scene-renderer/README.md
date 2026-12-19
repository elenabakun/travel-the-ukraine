# Scene renderer (prototype)

Throwaway prototype that drew the driver's-view scenes on the canvas
https://claude.ai/artifact/HmLifQpQZPR71F9eBR8yB4 (private to the owner).
Not game code. Kept as a reference for the real renderer.

- `scene.html` is a pseudo-3D road projection with the owner's paintings at real sizes in centimetres, and six scenes.
- `shoot.cjs` renders scenes to PNG with headless Chrome (puppeteer).

Run it from a folder that also contains `dist/`, a link to the legacy repo's built sprite sheets
(`travel-the-ukraine-legacy/dist`). Then serve that folder on port 8766:

    python3 -m http.server 8766
    PUP=<path to puppeteer> node shoot.cjs sunflowers crest village forest broken steppe

The art is not in this repo: the originals stay outside it.

## Preparing the art (approved 2026-12-18)
`node prepare.cjs <folder>` (with the local server on port 8766 and `PUP` set, as for `shoot.cjs`) exports the prepared sprites, texture tiles and settings that the approved sketches use. The prepared set lives in `../travel-art-prepared/`, outside this repo, because the owner's paintings stay out of the public repo. Method and values: `docs/texture-guide.md`.

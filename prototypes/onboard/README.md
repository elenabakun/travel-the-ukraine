# On-board computer sketches (proposal)

Paints the on-board computer screens (start, pause/settings, navigator, music placeholder, result) over the approved interior. `bk.html` loads `../interior/interior.html`'s painter unchanged and adds `bk.js`.

Run: copy `../interior/interior.html` next to these files, link the prepared art as `art`, serve this folder on port 8770, set `PUP` to a puppeteer install, then `node shoot-bk.cjs [names]`; output goes to `out/`.

---
id: T40
title: "Replace the four menu sounds with generated soft ones"
layer: "infra"
deps: ["T37"]
blocks: []
acs: ["AC-22", "AC-24"]
files_hint: ["prototypes/sound/synth_ui.py", "public/assets/sounds/UI/", "public/assets/sounds.json", "public/assets/sounds/CREDITS.md"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T40 — Replace the four menu sounds with generated soft ones

Change from the owner's first play (2026-12-20): the press sounds of «Почати знову», the language switch and the other buttons sound cut off or just bad. The files were not cut (they decay to zero) but began at full level in the first sample (a pop) and were 40–100 ms long; they are replaced.

## Definition of Done

- [x] the menu sounds start from silence, are 110–450 ms long and end at exact zero (checked by numbers; the owner decides by ear)
- [x] the Kenney interface-sounds credit is gone; the art build output is committed
- [x] lint clean, unit tests green

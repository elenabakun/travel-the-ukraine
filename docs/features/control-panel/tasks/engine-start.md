---
id: T39
title: "Start the engine at the first gas press and silence it after a braked stop"
layer: "shell"
deps: ["T35", "T37"]
blocks: []
acs: ["AC-16", "AC-16b", "AC-18b", "AC-22"]
files_hint: ["src/game/audio/model/engine-start.ts", "src/game/scenes/Race.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T39 — Start the engine at the first gas press and silence it after a braked stop

Owner's remarks (2026-12-20): the engine must not start when the window closes (first silence, the engine starts on a key press); braking to zero silences the engine, and it starts again.

## Definition of Done

- [x] a run begins in silence; the first gas press starts the engine (start sound, then idle)
- [x] braking to a full stop silences the engine; the next gas press starts it again
- [x] unit tests for the model; lint clean

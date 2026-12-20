# Changelog — control-panel

## control-panel — the player sits in the car and drives it, with sound, on a plain dark background

**What:** after the start button the on-board computer collapses into its place on the dashboard, and the player is in the car: the approved interior (dashboard, instrument screen, centre screen, two-spoke wheel, key hint on desktop, touch pads and pedals on a phone) over a plain dark background. Every control works. The gas and brake change the speed, the steering turns the wheel up to a 270° lock, and the panel and the sound follow. The car is silent until the first gas press, which starts the engine. A braked stop silences it again. A full brake grows into a squeal above 100 km/h and stops the car when the brake sound ends. Losing focus or hiding the page opens the pause window (the start screen itself) with «ПОЇХАЛИ ДАЛІ!» and «Почати знову». The speed and the curvature are calculated from the controls by one rule on every device, in pure `core`, for the road scene to read in a later step. The curvature is not shown anywhere yet.

**Why:** the `control-panel` feature. The owner wanted the whole car panel and its controls before the road, so the later road, holes and traffic steps get working inputs. See [spec](spec.md) §1–§2. Decisions:
- [ADR-0001](adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md): the driving model runs in `core` at a fixed step.
- [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md): one window-phase machine in the shell gates the car.
- [ADR-0003](adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md): car sounds go through engine and effects buses and a limiter inside Phaser.

**How to use:** open the game, press the start button, then drive.

| | Desktop | Phone (landscape) |
|---|---|---|
| Gas / brake | W or ↑ / S or ↓ (a long brake hold becomes a full brake) | the two pedals |
| Steer | A / D or ← / → | the left and right pads |
| Pause | Esc or P, or leave the page | leave the page |

**Operational notes:**
- Migration: <!-- none -->
- Feature flag / config: <!-- none -->. The URL parameter `?probe=1` adds a read-only `window.__travel()` that the scripted browser run (`scripts/e2e-start.mjs`) reads. It changes nothing in the game.
- Art and sound: new committed outputs of `npm run art` in `public/assets/` (wheel, interior sprites, menu and car sounds). Their sources are in `travel-art-prepared` (`12b25d8`, local only and not pushed at review time, so push it before the next `npm run art` on another machine).
- Rollback: revert the merge. No stored data changes (`travel.settings` and `travel.best.<routeId>` keep their shape).

**Acceptance criteria delivered:** AC-01 – AC-24 including AC-01b, AC-06b, AC-07b, AC-16b and AC-18b. The player arrives in the car without a jump, every control moves the car and sounds, and the engine, pause and resume rules hold.

**Known limits (not verified here):** the frame rate on a real phone (R3, D3), the audio unlock on a real iPhone (R6), the owner's side-by-side marking against the reference images, and the 270° lock where a spoke crosses the condition gauge (see `shots/e2e-wheel-lock.png`). Findings 1, 4 and 5 of review 2026-12-20-2 were accepted by the owner as they are.

# Changelog — welcome-screen

## welcome-screen — the game opens on a start screen that says what it is, where the car goes and how to steer

**What:** Every visit now begins on one window: the game title, a greeting with the route («Привіт! Сьогодні їдемо з Сосонки до Гаю.»), a route card (length, best time, road quality word), the goal, the controls (key table on a desktop, two thumb lines on a phone), one large «ПОЇХАЛИ!» button, the УКР / ENG switch, a sound button and a settings button. «ПОЇХАЛИ!» or `Enter` collapses the window in 0.3 s (0.15 s fade with reduced motion) and begins the run. Everything works by keyboard, mouse and touch, in Ukrainian and English, and when the route, the browser storage or the sound is unavailable.

**Why:** the player must never land in a moving car without context ([spec](spec.md) §1, §2). Decisions that shaped it: the layout follows the primary pointer, chosen once at load ([ADR-0001](adr/0001-pick-layout-from-primary-pointer-at-load.md)); the screen is driven by a Phaser-free model so its rules are unit-tested ([ADR-0002](adr/0002-drive-start-screen-from-a-phaser-free-model.md)); the road word follows the share of terrible road ([ADR-0003](adr/0003-compute-road-word-from-terrible-zone-length-share.md)); the greeting uses the Ukrainian genitive of the place names, stored in the route data ([ADR-0004](adr/0004-store-ukrainian-genitive-place-names-in-route-data.md)).

**How to use:** open the game; `Tab` / `Shift+Tab` / arrows move the focus, `Enter` or `Space` presses; `?layout=phone|desktop` forces a layout, `?route=broken` shows the route-error state (visual test mode). Try it from a private link built by `docs/review-handoff.md`.

**Operational notes:**
- Migration: <!-- none -->
- Config: <!-- none -->
- Saved data (browser only): `travel.settings` (language, muted) and `travel.best.<routeId>` as `{ time, routeVersion, positions[] }` (`time` in seconds), per `docs/onboard-computer.md` §7.4. Nothing leaves the device.
- Route data: every route must now carry `ukGenitive` for both place names; a route without it is rejected and the screen shows «Не вдалося завантажити маршрут».
- Rollback: revert the merge commit; saved settings stay valid for the previous build (extra keys are ignored).

**Known stand-ins (not part of this change's claims):** the route map is a plain green rectangle until the navigator renderer exists; the route is a fixture (`src/content/routes/sosonka-hai.json`) with a stand-in validator until route-schema lands; the run start is a console message until the race scene exists; the settings button is drawn inactive until the settings content exists.

**Acceptance criteria delivered:** AC-01 … AC-12, AC-14, AC-15. Model-level only, pending the screens they depend on: AC-13 (return from settings), AC-16 (return after a result or pause).

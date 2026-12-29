# Changelog — navigator

## navigator — the route is drawn as a map: a compact map while driving, the same shape on the route card, and a large map ready for the on-board computer's window

**What:** The route file is turned into a map once, when the route loads, and every view draws from that one map. The shape follows the bends of the road only (no climbs), so the same route always gives the same shape.
- **Compact map** on the dashboard: the whole route as one line, the part driven in accent yellow, the part ahead coloured by the damage-level zone (green good, yellow average, red terrible), the villages as red dots with names, the `map-car` marker at the car's distance. Under it, one warning line: «⚠ 300 м · дуже погана дорога» when a terrible stretch starts within 500 m (distance rounded down to 50 m, 50 m at the smallest); the line is empty inside a stretch and when none lies ahead.
- **Route card** on the start screen: the same shape with the field patches, no marker and no driven part, the names of the villages, the line «<from> → <to> · <length> км» and the road word (good below 15% of terrible road, so-so below 40%, very bad otherwise). It replaces the green rectangle of the welcome-screen.
- **Large map** (drawn, not yet reachable): the map at 62% of the width with the field patches, and on the right the «Попереду» rows (the next broken road, the next village, the finish) and the «Позначки» legend. It is a piece the on-board computer's window will host.
- A second route file gives its own map in all three views with no code change; an invalid route is rejected and the start screen says it cannot be loaded. Everything switches between Ukrainian and English at once.

**Why:** the player needs to see where the road is bad before reaching it ([spec](spec.md) §1, §2). Decisions that shaped it: the map is built once at load and passed down, so nothing is recomputed while driving ([ADR-0001](adr/0001-build-the-route-map-once-at-load-and-pass-it-down.md)); the path is simplified with Ramer–Douglas–Peucker at 2% of its box ([ADR-0002](adr/0002-simplify-the-path-with-ramer-douglas-peucker-at-two-percent-of-its-box.md)); the fixed layers are baked into a texture and only the moving part is redrawn ([ADR-0003](adr/0003-bake-the-fixed-map-layers-and-redraw-only-the-moving-part.md)). Road quality now follows the damage-level zone instead of the count of holes per 100 m; this supersedes the segment rule in the welcome-screen AC-02 and in `docs/onboard-computer.md` (corrected in the same branch, spec §1).

**How to use:** drive; the compact map and the warning line are on the dashboard. `?navigator=<metres>` shows the large map alone at that distance (visual test mode, not reachable by the player); `?route=<id>&navigator=0` opens another route. `?probe=1` is read by `scripts/e2e-start.mjs`.

**Operational notes:**
- Migration: <!-- none -->
- Config: <!-- none -->
- Saved data: nothing new in `localStorage`.
- Assets: uses the existing `map-car` picture; no new art.
- Rollback: revert the merge commit; no stored data depends on it.

**Known limits (not part of this change's claims):**
- AC-08, AC-10 and AC-11 are checked in full only when the on-board computer's window and tabs ship (spec §3, §7); today the large map is checked through the test seed.
- On the 556×189 desktop card the name of the start village may be left out when it finds no clear place (owner's decision, AC-12).
- Open in spec §8, due before the window ships: the scripted browser run does not sample the pixels it claims to check (review F22), the Recomputation spy does not see a build inside `navigator.ts` (F23), stale texture-count descriptions (F25).

**Acceptance criteria delivered:** AC-01, AC-01b, AC-02 … AC-07, AC-09, AC-12, AC-13, AC-14. Partly, pending the window: AC-08, AC-10, AC-11.

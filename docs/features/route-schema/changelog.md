# Changelog — route-schema

## route-schema — a route is one hand-written, checked file, and the first route is delivered

**What:** the game now reads the road from a real route file, `src/content/routes/sosonka-hai.json`, instead of a stand-in. One file holds the road as stretches (left and right bends of different sharpness, straights, climbs and drops), damage-level zones, landscape zones on each side, and the start, finish and middle settlements, whose ranges become the village zones. The file is parsed once in `core` into one normalised route, with lookups by distance and a route version that is a fingerprint of what changes how the road drives and its quality. The first route, «Сосонка → Гай» (4.6 km, three settlements), is delivered. The start screen reads its names (with the genitive forms), length and road quality from it.

**Why:** the bends, hills and zones existed only as prototype code, and the navigator, the first scene and the later object layout would each have invented their own distances. See [spec](spec.md) §1–§2. Decisions:
- [ADR-0001](adr/0001-compute-the-route-version-as-a-hash-of-a-canonical-form-of-the-driving-fields.md): the route version is a hash of a canonical form of the driving fields.
- [ADR-0002](adr/0002-parse-each-route-file-once-into-one-normalised-route-in-core.md): each file is parsed once, in `core`, into one normalised route.
- [ADR-0003](adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md): strict JSON, every file checked in one test.

**How to use:** a Route author adds a file `<name>.json` (lower-case letters, digits, single hyphens) to `src/content/routes/` and changes no code. `npm test` checks every file in the folder and fails with a message naming the file, the field and the problem; unknown fields, a stated id, length or version, hand-written village zones, gaps or overlaps in zones, and a too-long run of straight and flat stretches are all rejected. Choosing among several routes is not part of this feature.

**Operational notes:**
- Migration: <!-- none -->
- Feature flag / config: <!-- none -->
- Stored data: the best-time key `travel.best.<routeId>` is unchanged. The route version is the new `r1-…` fingerprint; a best run saved under another version is dropped by the start screen.
- Rollback: revert the merge; nothing outside the repo changes.

**Acceptance criteria delivered:** AC-01 – AC-23 including AC-02b, AC-06b, AC-20b (26 criteria).

**Known limits:** the navigator half and the best-run-ring half of AC-18 and AC-22 have no code yet. They belong to the `navigator` feature and the on-board computer's window ([spec](spec.md) §8). The start-screen halves are done and were checked in screenshots, not by browser assertions. The scene-rules sentence about every stretch climbing and bending is for the owner to update (spec §8).

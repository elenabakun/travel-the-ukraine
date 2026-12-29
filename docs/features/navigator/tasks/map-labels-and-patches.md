---
id: T6
title: "Add the label places and the field-patch shapes as Phaser-free models"
layer: "domain"
deps: ["T3", "T5"]
blocks: ["T9"]
acs: ["AC-01b", "AC-08", "AC-09"]
files_hint: ["src/game/map/model/map-labels.ts", "src/game/map/model/field-patches.ts", "src/game/map/model/*.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T6 — Add the label places and the field-patch shapes as Phaser-free models

## Place in the sequence

- **Blocked by:** T3 — Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions, T5 — Add the map models: frame fit with insets, the three view modes and the overlay redraw rule · **Blocks:** T9 — Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once · **Wave:** 3 (starts when its dependencies are done).
- **Lane:** shares `src/game/map/model/*.test.ts` with T5 — serialized.

## Why (user story)

> **As a** Player
> **I want** a large map with village names, the start and finish, the next things ahead and a legend
> **So that** I can plan the drive while the game is paused
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task delivers where the А and Б labels and the village names go (cut with an ellipsis, never over the line, a later overlapping label dropped) and the shape of every field patch beside the line.

## Inlined context

>     │   ├── model/map-labels.ts        new  places of А, Б and village names; ellipsis cut; later overlapping label dropped
>     │   ├── model/field-patches.ts     new  patch shapes beside the path, by side, along the zone's fractions, never over the line
>
> — `sad.md §5, Internal decomposition, model/map-labels.ts / model/field-patches.ts, verbatim` · full text: [sad.md](../sad.md)

> - A village name that does not fit: the name is cut with an ellipsis («…») inside the room of its label, the label never covers the line, and when two labels would overlap, the label of the village that comes later along the route is left out while its red dot stays (checked by V29).
>
> — `spec.md §6.1, abuse case, verbatim` · full text: [spec.md](../spec.md)

> | R3. The painted `map-fields` sprite listed in `onboard-computer.md` §11 is not in `public/assets/` | Low | field patches are vector shapes in palette colours as in the prototype; the sprite can replace them later inside `field-patches.ts` and the baked layer | Product owner |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

> | Text fit | every text of the navigator fits its place in both languages, desktop and phone | visual check V29 |
>
> — `spec.md §6, NFR, Text fit, verbatim` · full text: [spec.md](../spec.md)

> | Distances | metres along the route from the start; a place at distance `d` on a route of length `L` is drawn at the fraction `d / L` of the simplified path's own length — the player, the end of the driven part, every zone boundary and the start and end of every village use this one rule | spec §1; here |
>
> — `sad.md §8, Crosscutting, Distances, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01b (US-01) — happy path

> **Given** a run is going on on a route that has villages
> **When** the Player looks at the compact map
> **Then** besides the lines of AC-01, AC-02 and AC-04 the Player sees the villages as red dots with their names, the labels А and Б («A» and «B» in English) at the start and the finish, and the player's marker, which is the `map-car` picture; the compact map shows no field patches, no rows of «Попереду» («Ahead») and no legend
>
> — `spec.md §5, AC-01b, verbatim` · full text: [spec.md](../spec.md)

### AC-08 (US-04) — happy path

> **Given** the Player opens the Navigator tab during a run
> **When** the window shows the large map
> **Then** the Player sees on the left, 62% of the width, the route with the colours of AC-04, the field patches where the route description has landscape zones of the field kind (each patch beside the line, on the left of the direction of travel for a zone on the left side of the road and on the right for a zone on the right side, along the part of the line between the zone's start and end by the rule of §1, and never covering the line), the villages with their names, the labels А and Б («A» and «B» in English), the driven part, the player's dot; on the right, headed «Попереду» («Ahead»), up to three rows nearest first, each with an icon, the distance and a caption: the next broken road («дуже погана дорога»), the next village (its name) and the finish («фініш, <to>»), where each distance is measured along the route from the car to the start of the village's distance range, to the start of the next separate terrible stretch (zones that follow each other are one stretch, as in AC-07) and to the end of the route for the finish, in metres rounded down to a multiple of 50 metres and 50 metres at the smallest, and where a village or a terrible stretch the car is inside is skipped, the row showing the next one of its kind or being left out if there is none; and below, headed «Позначки» («Legend»), the legend of the three road colours
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-04) — domain invariant

> **Given** a route that has no villages, or no terrible zone, or no field zone
> **When** the compact map and the Navigator tab are shown
> **Then** the map is drawn without the missing parts, the rows of «Попереду» for the missing kinds are left out without empty rows, no error is shown, and the warning line stays empty
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `map-labels.ts`: places for А, Б and each village name from the fitted points; a name that does not fit its room is cut with «…»; a label never covers the line; of two overlapping labels the one of the later village is dropped and its red dot stays; the А/Б texts come from the strings (`hud.routeFrom`, `hud.routeTo`) passed in, never literals — `src/game/map/model/map-labels.ts`
- [ ] `field-patches.ts`: for each field zone `{side, f0, f1}` a vector shape beside the sliced path (`slice` of T1), on the left of the direction of travel for a left zone and on the right for a right zone, never covering the line; palette colours as in the prototype (the `map-fields` sprite is absent, risk R3) — `src/game/map/model/field-patches.ts`
- [ ] Tests: left and right sides, a patch never intersects the line, ellipsis, later label dropped, no villages or no field zones gives empty results — `src/game/map/model/*.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| no villages | only А and Б labels; no error |
| no field zone | no patches; no error |
| two village labels overlap | the later one along the route is left out, its red dot stays |
| name too long for its room | cut with «…» inside the room |
| field zone along a sharp bend | patch stays beside the line and never covers it |

## Definition of Done

- [ ] model tests pass for sides, ellipsis, overlap and the empty cases
- [ ] no file under `src/game/map/model/` imports `phaser`
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean

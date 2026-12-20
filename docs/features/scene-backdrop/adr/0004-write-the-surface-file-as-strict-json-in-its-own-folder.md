---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "M"
ticket: "roadmap step 15"
---

# 0004 — Write the surface file as strict JSON in its own folder

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Tech Lead and the Product owner, in the design walk

## Context

Every route has a second hand-written file, the surface file: a seed, optional densities by damage level, marks written by hand, and the ground blocks of every field zone with their crops (owner decision of 2026-12-20: a separate JSON, kept apart from the route schema and the layout of objects). The route-schema feature already checks every `.json` file in `src/content/routes/` as a route, with the id equal to the file name (route-schema ADR-0003).

## Decision drivers

- Spec AC-12: a route with no surface file, or a surface file with no route of the same name, is rejected; the pairing key is the file name only.
- Spec AC-13 and AC-14: unknown values and fields are refused, with the file, the field and what is wrong; nothing is repaired.
- Spec AC-15: a bad committed file fails the automated checks before a deploy.
- Spec KPI: a second route needs no code change; file size at most 20 kilobytes.

## Considered options

1. **A separate folder `src/content/surfaces/<routeId>.json`** — same strict-JSON rules as the routes; one test reads both folders and pairs the names.
2. **The same folder with a suffix `<routeId>.surface.json`** — keeps the two files together, but route-schema's folder check would have to learn to skip or pair them, which changes a shipped feature.

## Decision outcome

**Chosen:** Option 1. The route checker stays untouched; the new check `checkSurfacesFolder(routesFolder, surfacesFolder)` in `src/core/surface/` reports a route with no surface file and a surface file with no route. Test scenes live in `src/content/test-routes/` and `src/content/test-surfaces/` and are checked by the same function.

## Consequences

**Positive**
- No change to the route-schema parser, its tests or the route version.
- The surface file is outside the route version (spec AC-17).

**Negative**
- Two files per route live in two folders; the author must keep the names equal (the check says when they are not).

**Neutral**
- Moving to a suffix later is a rename plus one function change.

## Links

- Spec: [[../spec.md]] (AC-10 to AC-15, §7)
- SAD: [[../sad.md]] §4, §5
- Related ADR: route-schema `adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test`

---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "XS"
ticket: "docs/features/navigator/spec.md §1, AC-01, AC-03, §8 question 1"
---

# 0002 — Simplify the path with Ramer–Douglas–Peucker at two percent of its box

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner, Claude (design session)

## Context

The stretches are chained into a path in which a bent stretch turns the path by its length divided by its radius (in radians), and the path is turned so that the straight line from A to B is horizontal with A on the left. A real route has dozens of stretches, so the chained path has many small wiggles that make a noisy map in a frame of a few hundred pixels. The spec asks that small wiggles disappear, once per route and in the path's own coordinates, and leaves open how much simplification is right (spec §8 question 1). Its default is: wiggles shorter than 2% of the longer side of the path's own bounding box are removed, and a folded route is drawn as it is.

## Decision drivers

- Spec §1: simplification happens once per route, in the path's own coordinates, never per frame and never in the frame's.
- Spec AC-03 and §6 Repeatability: the same route gives the same path, with 0 differences.
- Spec §8 default: a tolerance of 2% of the longer side of the path's own bounding box.
- The start A and the finish B must stay where they are, because the path's A to B line is horizontal by construction and the names of the start and the finish villages are placed at them.
- Zone and village places use the fraction of the simplified path's own length, so the simplified path has to be a plain polyline with cumulative lengths.

## Considered options

1. **Ramer–Douglas–Peucker with a distance tolerance of 2% of the longer side of the path's bounding box** — keeps a point only if it lies farther than the tolerance from the line between the neighbouring kept points; always keeps the first and the last point.
2. **Visvalingam–Whyatt with an area limit** — repeatedly drops the point whose triangle with its two neighbours is smallest, until a limit is reached.

## Decision outcome

**Chosen:** Option 1. Its one parameter is a distance, which is what the spec's default («wiggles shorter than 2% of the longer side») measures, so the default maps onto it without a new definition, and it never moves the end points. The order is fixed so that the result is repeatable: chain the stretches (an arc is sampled every `ARC_SAMPLE_ANGLE`), turn the path so that A to B is horizontal (not turned if A and B lie at the same place), take the bounding box of the turned path, simplify with the tolerance `SIMPLIFY_SHARE` (0.02) times the longer side of that box. Option 2 is smoother on coastlines, but its limit is an area, so the spec's default would have to be redefined and re-tuned by eye, and the review would lose its one concrete number. A folded route is left as it comes out, as the spec says.

Sources, with their limits (the primary papers were not read; the facts come from secondary descriptions):
- Ramer, U. (1972), «An iterative procedure for the polygonal approximation of plane curves», Computer Graphics and Image Processing 1(3), 244–256, DOI 10.1016/S0146-664X(72)80017-0; Douglas, D. and Peucker, T. (1973), «Algorithms for the reduction of the number of points required to represent a digitized line or its caricature», Cartographica 10, 112–122, DOI 10.3138/FM57-6770-U75U-7727 — listed at [Wikipedia](https://en.wikipedia.org/wiki/Ramer%E2%80%93Douglas%E2%80%93Peucker_algorithm) and the [CRAN RDP manual](https://cran.r-project.org/web/packages/RDP/refman/RDP.html). The method takes the point farthest from the line between the ends and splits there if its distance is above the tolerance.
- Visvalingam, M. and Whyatt, J. (1993), «Line generalisation by repeated elimination of points», The Cartographic Journal 30(1), 46–51 — [record at Lancaster](https://eprints.lancs.ac.uk/id/eprint/135032): it measures the «effective area» of a point as the triangle with its two neighbours.
- A later discussion paper by the same group on road data found Douglas–Peucker performed better on man-made features such as roads ([Hull repository](https://hull-repository.worktribe.com/OutputFile/380465), secondary source for the comparison, not read in full). This supports the choice but does not prove it for this map; the Product owner's look at the first route (V28) is the real check.

## Consequences

**Positive**
- The spec's default value becomes one named constant, `SIMPLIFY_SHARE`, with a unit test.
- A short, plain algorithm that is easy to test against hand-made paths (a wiggle below the tolerance disappears, one above it stays, A and B stay).

**Negative**
- The algorithm is known to produce paths that cross themselves on some inputs; on a folded route the map may show a crossing, which the spec accepts (§6.1).
- One tolerance for every route; a route with a different character is tuned by changing the constant.

**Neutral**
- Switching to another simplifier later changes only `polyline.ts`; the fraction rule and the views do not change, but every route's map shape changes with it.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4, §5, §8
- Related ADR: [[0001-build-the-route-map-once-at-load-and-pass-it-down]]

---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: "docs/features/control-panel/spec.md AC-02, AC-09, AC-19 to AC-23"
---

# 0002 — Gate the car with one window-phase machine in the shell

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Product owner, Claude (design session)

## Context

Four situations must stop the car at one and the same moment: the start window shrinking (AC-02, AC-19), the pause window opening or open (AC-21), a hidden tab or lost focus (AC-09) and the window shrinking back on resume (AC-22). Controls held across such a moment must count only after the Player releases them and presses them again (AC-20). Today `src/game/onboard/model/collapse.ts` knows only open, collapsing and running, and the page-lifecycle listeners sit in `OnBoardComputer.ts` and do nothing on the start screen. The input adapter, the step loop and the sound mixer all need the answer, and the navigator, settings and result steps will reuse the machine.

## Decision drivers

- Spec AC-02, AC-09, AC-19 to AC-23: the car, the wheel and the sounds ignore everything while a window is open or moving; focus loss releases held controls; resume continues only after the window has finished moving.
- `docs/onboard-computer.md` §3, §4: input to the car is accepted only after the collapse ends; a run never continues by itself after a pause (B6).
- Repo ADR-0003 and welcome-screen ADR-0002: logic is Phaser-free and unit-tested; the shell draws.
- `docs/architecture-map.md` lists «pause» among `core`'s duties and says `core` time does not advance while paused.

## Considered options

1. **One phase machine in `src/game/onboard/model/window-phase.ts`.** Phases: start-open, collapsing, driving, expanding, paused, and collapsing again on resume. The step loop calls `core`'s `update` only in `driving`; the input adapter returns neutral controls otherwise and holds a latch per control; the mixer stops the engine on leaving `driving` and restarts it on entering. A pause request counts in `driving`, and during `collapsing` or `resuming` it is kept until the move ends, or ends the move at once when a hidden page follows (so the car never runs while the Player is away, AC-09); a start press counts only in start-open.
2. **A `paused` flag in `core`'s run state.** `update` ignores controls and time while it is true. It matches the map's wording, but the shrinking is not a pause, so the shell still needs its own machine to block input while the window moves, and the latch stays in the shell: two machines to keep in step.

## Decision outcome

**Chosen:** Option 1. One place holds the rule «the car may move now» and every reader asks it, which makes AC-02, AC-09 and AC-19 to AC-23 plain unit tests. Not calling `update` is the pause, so `core` stays unaware of windows. The latch lives in `src/game/input/model/resolve-controls.ts` and is released per control when that control has been seen at rest once while the phase is `driving`. The page-lifecycle listeners (`blur`, `focus`, `visibilitychange`) move from `OnBoardComputer.ts` into the shell's one registration, which feeds the machine; returning to the page never resumes the run (B6). The reduce-motion setting is read when each shrink starts. The line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended when this feature ships.

## Consequences

**Positive**
- A single Phaser-free state machine covers the start press, the pause triggers, the resume and the lifecycle events, with a fake clock in tests.
- The navigator, settings and result steps add pages to the same machine instead of new gates.
- `core` keeps no notion of windows, so the road steps do not inherit one.

**Negative**
- If a later step needs pause inside the simulation (a replay, for example), the flag moves into `core` then.
- `collapse.ts` and its tests are reshaped into `window-phase.ts`; the welcome-screen model that uses it must be updated in the same change.

**Neutral**
- Closing the pause window by the pause key or by «ПОЇХАЛИ ДАЛІ!» takes the same path.
- «Почати знову» takes `paused` to `start-open` at once, with no move: the pause window already is the start screen, so only its mode and buttons change and the run state is dropped (AC-24).

## Links

- Spec: [[../spec.md]] AC-02, AC-09, AC-19 to AC-23
- SAD: [[../sad.md]] §4, §5, §6, §8, §10 QG-2
- Related ADR: [[0001-run-the-driving-model-in-core-at-a-fixed-step]]; welcome-screen ADR-0002 (the Phaser-free model rule this extends)

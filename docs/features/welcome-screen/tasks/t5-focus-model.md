---
id: T5
title: "Add the generic focus and press model for on-board computer windows"
layer: "domain"
deps: ["T1"]
blocks: ["T9"]
acs: ["AC-09"]
files_hint: ["src/game/onboard/model/focus.ts", "src/game/onboard/model/focus.test.ts"]
owner: "<TBD lead>"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T5 — Add the generic focus and press model for on-board computer windows

## Place in the sequence

- **Blocked by:** T1 — Allow Phaser-free model tests under src/game/**/model/ · **Blocks:** T9 — Add the start-screen model: buttons, route state, intents and hit areas · **Wave:** 2.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to start the run with one large button or with `Enter`
> **So that** the drive begins immediately and with sound
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task gives the window one focus order and press rule, so every button is reachable and pressable without a pointer.

## Inlined context

> - **D7.** The focus and press rules are one generic model in `onboard/model/focus.ts`, not part of the start screen, because `docs/onboard-computer.md` §7.5 gives every window the same rules.
>
> — `sad.md §5, D7, verbatim` · full text: [sad.md](../sad.md)

> ```mermaid
> sequenceDiagram
>     autonumber
>     actor Player
>     participant Game as game (Phaser shell)
>
>     Note over Player,Game: Precondition: window just opened, audio locked, focus on the start button
>     Game-->>Player: start button shows the accent outline, no sound
>     Player->>Game: presses Tab, Shift+Tab or an arrow key
>     Note over Game: the key press also allows sound but the focus-move sound requested before that is dropped
>     Game-->>Player: focus moves through all buttons of the screen
>     Player->>Game: presses Tab again
>     Game-->>Player: item-switch sound plays, audio is now allowed
>     Player->>Game: presses Enter or Space on the focused button
>     Game-->>Player: button-press sound, then only what that button does
>     Note over Player,Game: Postcondition: every button was reachable and pressable by keyboard
> ```
>
> — `sad.md §6, Flow 4, abridged` · full text: [sad.md](../sad.md)

> | Keyboard | While a window is open, Phaser key capture (`addCapture`) stops `Tab`, the arrows, `Space` and `Enter` from reaching the browser; the capture is released when the collapse ends so the page can be left by keyboard. | here |
>
> — `sad.md §8, Keyboard, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** option 1. It keeps `core` as the game's rules (ADR-0003; the map and `docs/onboard-computer.md` §12 place focus and animation in the shell) while still giving the spec's automated criteria a Phaser-free home. The model holds the buttons with their focus order and inactive flags, the phase (open, collapsing, running), the collapse progress advanced by the scene's `update(dt)` and not by a Phaser tween (so a test steps a fake clock), and the intents a press produces (a menu sound to play, the run to start). Its inputs arrive as one plain object of functions (route result, settings, best time, sound, run starter): a function argument, not a container, so tests pass fakes and the screen can be built before its neighbours exist.
>
> — `adr/0002-drive-start-screen-from-a-phaser-free-model.md, decision outcome, abridged` · full text: [adr/0002-drive-start-screen-from-a-phaser-free-model.md](../adr/0002-drive-start-screen-from-a-phaser-free-model.md)

Item model: `{ id, enabled, rect }` in a fixed order; the model returns **intents** (`playSound: "itemSwitch" | "press" | "unavailable"`, `activate: id`), it never plays a sound or calls Phaser.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 (US-03) — happy path

> **Given** the window has just opened
> **When** the Player has not touched any control
> **Then** the keyboard focus is on «ПОЇХАЛИ!» with a visible accent-yellow outline, `Tab`, `Shift+Tab` and the arrow keys move the focus through all buttons of the screen, each move plays the item-switch menu sound, `Enter` or `Space` presses the focused button and plays the button-press menu sound, and pressing it does only what that button does
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `createFocus(items, initialId)` with `next()`, `prev()` (wrap around), arrow keys mapped to next/prev by the view, `activate()` — `src/game/onboard/model/focus.ts`
- [ ] Every move returns the intent `itemSwitch`; `activate()` on an enabled item returns `press` + `activate: id`; on an inactive item returns `unavailable` and no activation
- [ ] Expose `reachable()` (ids in order) so a test proves 100% of enabled items are reachable; inactive items stay in the order and are focusable (the player can press them to hear the unavailable sound)
- [ ] Unit tests: initial focus on the given id, Tab/Shift+Tab wrap, press rules, reachability of all items

## Edge cases

| Case | Behaviour |
|---|---|
| Press on the inactive start button | Intent `unavailable`, no activation |
| `Space` and `Enter` | Both activate the focused item and play the press intent |
| Only one item | Focus moves stay on it; the intent is still `itemSwitch` |

## Definition of Done

- [ ] Unit tests pass for focus order, wrap, press and unavailable intents
- [ ] Model has no `phaser` import (ESLint); lint clean
- [ ] Reusable by pause, settings and result windows (no start-screen names in the file)
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean

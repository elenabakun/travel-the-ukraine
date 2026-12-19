---
id: T6
title: "Add the preferences model: language, mute and the audio-unlock sound gate"
layer: "app"
deps: ["T1", "T5"]
blocks: ["T7"]
acs: ["AC-08", "AC-10", "AC-11", "AC-12"]
files_hint: ["src/game/onboard/model/preferences.ts", "src/game/onboard/model/preferences.test.ts"]
owner: "<TBD lead>"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T6 — Add the preferences model: language, mute and the audio-unlock sound gate

## Place in the sequence

- **Blocked by:** T1 — Allow Phaser-free model tests under src/game/**/model/, T5 — Add start.* strings to uk.json and en.json with a parity test · **Blocks:** T7 — Add the start-screen model: buttons, route state, intents and hit areas · **Wave:** 2.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to switch the whole screen between Ukrainian and English
> **So that** I read it in the language I prefer, and the game remembers my choice
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task holds language and mute state, falls back softly when storage fails, and drops or delays menu sounds until audio is unlocked.

## Inlined context

> | Storage | Only `src/game/storage/`: an in-memory copy written through to `localStorage` inside `try/catch`, validated on read, notifying subscribers on change. The screen never touches `localStorage`. | `docs/onboard-computer.md` §7.4, here |
> | Sound | A focus-move sound requested while audio is locked is dropped (AC-08). The sound of a press waits for that same press to unlock audio, then plays. Mute sets the master gain to 0 and leaves the saved volumes unchanged. Phaser unlocks on the first touch, mouse press or key press (`WebAudioSoundManager.js` in phaser 4.3.0). | `docs/sound-design.md` §10, §11, here |
> | Error handling | Route invalid or missing becomes a `RouteLoad` value `failed`: plain message `start.routeError`, start button inactive, no place names. Refused or failing storage falls back to defaults with no message. Invalid saved values are ignored and the defaults used (spec §6.1). Locked audio is silent with no error. | `docs/architecture-map.md` §Conventions (error handling), here |
>
> — `sad.md §8, Storage, Sound, Error handling, verbatim` · full text: [sad.md](../sad.md)

> - **D8.** The screen reads language, mute and best time through `src/game/storage/` and subscribes to changes there; it never touches `localStorage` itself.
>
> — `sad.md §5, D8, verbatim` · full text: [sad.md](../sad.md)

> ```mermaid
> sequenceDiagram
>     autonumber
>     actor Player
>     participant Game as game (Phaser shell)
>     participant Store as Browser storage
>
>     Note over Player,Game: Precondition: start screen open in Ukrainian
>     Player->>Game: presses ENG
>     Game-->>Player: button-press sound
>     Game-->>Player: title, greeting, place names and every text change to English at once
>     Game->>Store: saves the language
>     Note over Game,Store: persists settings language
>     alt storage accepts the write
>         Store-->>Game: ok
>         Note over Player,Game: the next visit opens in English
>     else storage refused or missing
>         Store-->>Game: failure
>         Note over Game: no error is shown, the switch still works for this visit
>         Note over Player,Game: the next visit starts in the browser language, Ukrainian if it starts with uk, else English
>     end
> ```
>
> ```mermaid
> sequenceDiagram
>     autonumber
>     actor Player
>     participant Game as game (Phaser shell)
>     participant Store as Browser storage
>
>     Note over Player,Game: Precondition: start screen open with sound on
>     Player->>Game: presses the sound button
>     Game-->>Player: button shows the muted speaker, all sound is silent
>     Note over Game: master gain is 0 and the saved volumes are unchanged
>     Game->>Store: saves the muted state
>     Note over Game,Store: persists settings muted
>     Player->>Game: presses the sound button again
>     Game-->>Player: sound returns at the saved volumes
>     Note over Player,Game: Postcondition: the muted state is shown again on the next visit
> ```
>
> — `sad.md §6, Flows 5 and 6, abridged` · full text: [sad.md](../sad.md)

> **Chosen:** option 1. It keeps `core` as the game's rules (ADR-0003; the map and `docs/onboard-computer.md` §12 place focus and animation in the shell) while still giving the spec's automated criteria a Phaser-free home. The model holds the buttons with their focus order and inactive flags, the phase (open, collapsing, running), the collapse progress advanced by the scene's `update(dt)` and not by a Phaser tween (so a test steps a fake clock), and the intents a press produces (a menu sound to play, the run to start). Its inputs arrive as one plain object of functions (route result, settings, best time, sound, run starter): a function argument, not a container, so tests pass fakes and the screen can be built before its neighbours exist.
>
> — `adr/0002-drive-start-screen-from-a-phaser-free-model.md, decision outcome, abridged` · full text: [adr/0002-drive-start-screen-from-a-phaser-free-model.md](../adr/0002-drive-start-screen-from-a-phaser-free-model.md)

Inputs arrive as one plain object of functions (ADR-0002): `{ readSettings(), saveSettings(s), browserLanguage(), audioUnlocked(), onceUnlocked(cb) }`. Tests pass fakes. `src/game/storage/` may not exist yet (roadmap step 8); the model never touches `localStorage`.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 (US-03) — authorization

> **Given** the browser has not yet allowed the game to play sound because the Player has not acted on the page
> **When** the page loads and the start screen is shown
> **Then** the screen stays silent and shows no error, and the first key press or touch on the page allows sound; menu sounds of focus moves before that gesture are not played, and the press of «ПОЇХАЛИ!» always leaves sound allowed, so that the confirm sound and the engine start are audible
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-10 (US-04) — happy path

> **Given** the start screen is open in Ukrainian
> **When** the Player presses «ENG» of the language switch «УКР / ENG»
> **Then** every text of the screen, including the title, the greeting and the place names, changes to English at once without leaving the screen, the button-press menu sound plays, and the same language is shown the next time the game is opened
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-11 (US-04) — error

> **Given** the browser does not let the game save or read anything, so saved settings are unavailable
> **When** the game is opened and the Player switches the language
> **Then** the game starts in Ukrainian when the browser's language is Ukrainian and in English otherwise, the switch still works for the visit, nothing is saved, the sound is on, and the Player sees no error message
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

### AC-12 (US-05) — happy path

> **Given** the start screen is open with the sound on
> **When** the Player presses the sound button
> **Then** all sound is muted, the button shows the muted speaker icon, the saved volumes are unchanged, and pressing the button again restores the sound at the saved volumes; the muted state is shown again the next time the game is opened
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `initialLanguage(saved, browserLanguage)` → `uk` if saved is `uk`; `en` if saved is `en`; else `uk` when the browser language starts with `uk`, otherwise `en`; invalid saved values ignored — `src/game/onboard/model/preferences.ts`
- [ ] `setLanguage(l)` applies at once and calls `saveSettings`; a throwing save is swallowed (no message), the visit keeps the language
- [ ] `toggleMute()` flips `muted`, leaves saved volumes unchanged, saves; muted state is read on the next open; storage failure → sound on, nothing saved
- [ ] `requestSound(name, {kind})`: while audio is locked a focus-move sound is dropped; a press sound waits for `onceUnlocked` and then plays; the press of any button leaves audio unlocked
- [ ] Unit tests with fakes: storage that throws on read and on write, locked then unlocked audio, `uk-UA` / `en-US` / `""` browser languages

## Edge cases

| Case | Behaviour |
|---|---|
| Browser language `uk-UA`, nothing saved | Ukrainian |
| Browser language `de`, nothing saved | English |
| Storage throws on read | Language from the browser, sound on, no error |
| Storage throws on write | Switch works for the visit; nothing saved; no error |
| Focus-move sound while audio is locked | Dropped |
| Press sound while audio is locked | Waits for the unlock caused by that same press, then plays |

## Definition of Done

- [ ] Unit tests pass for AC-08, AC-10, AC-11 and AC-12 on fakes
- [ ] No `localStorage` or `phaser` in the file; lint clean
- [ ] Every Hard Rule inlined above still holds
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean

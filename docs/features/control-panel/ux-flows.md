---
status: draft
feature_size: "M"
updated_at: "2026-12-19"
---

# UX flows — control-panel

> User flows for every UI-touching §4 user story of [`spec.md`](spec.md), produced by `ux-flows` and read by `design`, `sequences`, `screens` and `plan-tests`. Markdown and mermaid `flowchart` only; the movement between screens, not their content.

## Platform decisions

- **Posture:** responsive-both — desktop browser with keyboard and phone held in landscape with thumbs (deviation from nothing: `docs/design-system.md` does not exist; taken from `docs/game-design.md` §3 and `docs/interior-ui.md` §3). Phone in portrait is not drawn.
- The window of the on-board computer is a modal state of the same page: it grows out of and shrinks back into the centre-screen place; there is no page change and no menu scene.
- Every flow has a desktop branch (keys) and a phone branch (touch) only where the input differs; otherwise one path serves both.
- While the window is open or moving, the car takes no input (AC-19).

## Screen inventory

| ID | Screen | Purpose | Entry | Exit |
|---|---|---|---|---|
| SCR-01 | Start screen (window, expanded) | Greet, show the route, start the run | Game load | Start press → SCR-02 |
| SCR-02 | Control panel (driving) | Dashboard in the dark with the on-board computer in its place; the Player drives | The window of SCR-01 or SCR-03 has shrunk into place | Pause trigger → SCR-03 |
| SCR-03 | Pause window (window, expanded): the start screen with «ПОЇХАЛИ ДАЛІ!» and «Почати знову» | Freeze the run; offer to go on or to start over | Pause key, tap on the computer or its gear, hidden tab, lost focus | Resume → SCR-02; «Почати знову» → SCR-01 |

## Flows

### Flow: US-01 — Arrive in the car from the start screen

```mermaid
flowchart TD
    A["SCR-01 Start screen open"] -->|"press start or confirm key"| B{"Reduce motion on?"}
    B -->|"no"| C["Window shrinks 0.3 s into the centre-screen place"]
    B -->|"yes"| D["Window fades out in place 0.15 s"]
    C --> E["SCR-02 Control panel, computer in its place"]
    D --> E
    C -->|"any control or start pressed again"| F["Ignored, run still begins once"]
    D -->|"any control or start pressed again"| F
    F --> E
    E --> G["Controls accepted, the car stands in silence"]
```

The Player presses the start button or the confirm key on the start screen. With motion on, the window shrinks in 0.3 seconds onto the dashboard's centre-screen place while the whole control panel is already visible behind it. With «Reduce motion» it fades in place in 0.15 seconds and the computer is then in its place. Anything pressed during the move is ignored and the run begins once, at the end, in silence: the engine starts at the first gas press (docs/engine-and-braking.md E1, E2).

### Flow: US-02 — See the whole control panel

```mermaid
flowchart TD
    A["SCR-02 Run has begun"] --> B{"Layout"}
    B -->|"desktop"| C["Dark outside, dashboard, instruments, wheel, computer, key hint"]
    B -->|"phone landscape"| D["Dark outside, dashboard, instruments, wheel, computer, pads and pedals"]
    C --> E{"Language chosen on SCR-01"}
    D --> E
    E -->|"uk or en"| F["All labels in that language"]
```

Once the run has begun the Player sees the dark space, the dashboard, the instrument screen, the wheel and the on-board computer with run time, best-time placeholder, empty map panel, gear icon and music strip place. Desktop adds the key hint; the phone adds the steering pads and the brake and gas pedals instead. Every word follows the language picked on the start screen.

### Flow: US-03 — Drive with the keyboard

```mermaid
flowchart TD
    A["SCR-02 Car stands"] -->|"hold gas key"| B["Speed rises, arc follows, hint fades after gas and steering used"]
    B -->|"release gas"| C["Speed falls at a fixed rate to exactly 0"]
    B -->|"hold brake key"| D["Speed falls faster, never below 0"]
    B -->|"hold steering key"| E["Wheel turns faster the longer the key is held, curvature follows"]
    B -->|"gas and brake together"| F["Brake wins"]
    E -->|"left and right together"| G["Cancel, wheel returns to centre"]
    B -->|"tab hidden or focus lost"| H["Held keys count as released, SCR-03 opens"]
```

On desktop the Player holds the gas key and the speed rises; releasing it lets the car coast down to exactly zero; the brake key slows it faster and never below zero. Steering keys turn the wheel faster the longer they are held, up to the lock of 0.75 turns; on release it returns to the centre, and the opposite key turns it the other way from the centre. Gas with brake together means brake, and left with right together cancel out. Leaving the tab releases every held key and opens the pause window.

### Flow: US-04 — Drive with my thumbs

```mermaid
flowchart TD
    A["SCR-02 Phone landscape"] -->|"left thumb on a pad"| B["Wheel turns, pad drawn pressed"]
    A -->|"right thumb on a pedal"| C["Pedal drawn pressed, speed changes"]
    B -->|"second thumb on a pedal"| D["Steering and pedal work together"]
    C --> D
    D -->|"thumb slides off, touch cancelled or page hidden"| E["That control counts as released at once"]
```

On a phone the left thumb holds a steering pad and the right thumb the brake or the gas pedal; both work at the same moment and a pressed control is drawn pressed. If a thumb slides off, the phone cancels the touch or the page is hidden, that control is released at once.

### Flow: US-05 — Read my speed and my turn

```mermaid
flowchart TD
    A["SCR-02 Player drives"] --> B["Instrument screen: speed number and lit arc"]
    B -->|"holding gas"| D{"Speed at 160?"}
    D -->|"yes"| E["Stays at 160"]
    D -->|"no"| B
```

The speed shows as a rounded number with an arc coloured green, yellow and red and stops at 160. The curvature (zero while the car stands or the wheel is centred, growing toward the steered side as speed rises, never beyond the hardest turn) is worked out but not shown. The same controls give the same values on a slow or fast device.

### Flow: US-06 — Hear the car

```mermaid
flowchart TD
    A["SCR-02 Run begins"] --> B{"Sound muted on SCR-01?"}
    B -->|"yes"| C["No sound, everything else as usual"]
    B -->|"no"| D["Start press unlocked browser sound; the car stands in silence"]
    D -->|"first gas press"| D2["Engine start sound"]
    D2 --> E["Engine idles, pitch follows speed, louder with gas held"]
    E -->|"braked to a full stop"| D
    E -->|"brake held 0.5 s or more at 30 or more"| F{"Braking strength"}
    F -->|"light"| G["No sound"]
    F -->|"normal"| H["Scrub"]
    F -->|"extreme"| I["Quiet squeal"]
```

If the Player muted the sound on the start screen, nothing is played. Otherwise the start press unlocks sound and the car stands in silence until the first gas press, which plays the engine start sound; then the engine idles, rises in pitch with speed and is clearly louder while the gas is held. Hard braking adds a scrub or, when extreme, a quiet squeal; a light brake adds nothing. When braking brings the car to a full stop the engine falls silent and the next gas press starts it again.

### Flow: US-07 — Keep the car still while a window is open

```mermaid
flowchart TD
    A["SCR-01 or SCR-03 open, or window moving"] -->|"any key or touch on car controls"| B["Ignored, no movement, no sound"]
    B -->|"window finished moving into place"| C["SCR-02 controls start to work"]
    A -->|"control held across the end"| D["Must be released and pressed again"]
    D --> C
```

While the start screen or the pause window is open, or the window is still moving, gas, brake and steering do nothing and no car sound plays. When the move ends controls begin to work, but anything still held from before must be released and pressed again, so the run begins at zero speed with the wheel centred.

### Flow: US-08 — Stop the run when I leave

```mermaid
flowchart TD
    A["SCR-02 Player drives"] -->|"pause key, tap on computer or gear, hidden tab, lost focus"| B["Computer rolls out into SCR-03"]
    B --> C["Clock, speed, curvature and sounds frozen"]
    C -->|"press ПОЇХАЛИ ДАЛІ! or pause key"| D["Window rolls back into place"]
    D --> E["Run continues from the same values, controls released, a running engine idles again"]
    E --> A
    C -->|"press Почати знову"| R["SCR-01 start screen open at once, the run is gone"]
    R -->|"press ПОЇХАЛИ!"| N["New run from zero, silent car"]
    F["SCR-01 Start screen"] -->|"pause key or hidden tab"| G["Nothing happens"]
```

A pause key, a tap on the computer or its gear icon, a hidden tab or lost focus rolls the computer out into the pause window and freezes the clock, the speed, the curvature and every sound. The pause window is the start screen with the main button «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову». «ПОЇХАЛИ ДАЛІ!» or the pause key rolls it back; only then the run continues from the same values with controls released, a running engine idling again and a silent one staying silent until the first gas press. «Почати знову» drops the run and shows the start screen at once; «ПОЇХАЛИ!» there begins a new run from zero. On the start screen none of this does anything.

## AC coverage

| AC | Shown by | Notes |
|---|---|---|
| AC-01 | Flow US-01 → motion-on path | |
| AC-01b | Flow US-01 → Reduce motion branch | |
| AC-02 | Flow US-01 → ignored-input branch | |
| AC-03 | Flow US-02 → desktop path | |
| AC-04 | Flow US-02 → language node | |
| AC-05 | Flow US-03 → gas and release branches | |
| AC-06 | Flow US-03 → brake branch | |
| AC-06b | Flow US-03 → brake branch (long hold) | |
| AC-07 | Flow US-03 → steering branch | |
| AC-07b | Flow US-03 → steering branch (release and opposite key) | |
| AC-08 | Flow US-03 → gas-and-brake and left-and-right branches | |
| AC-09 | Flow US-03 → hidden tab branch; Flow US-08 → pause trigger | |
| AC-10 | Flow US-02 → phone path; Flow US-04 | |
| AC-11 | Flow US-04 → release branch | |
| AC-12 | Flow US-05 → speed node | |
| AC-13 | Flow US-05 → speed-at-160 decision | |
| AC-14 | Flow US-05 → curvature branches | |
| AC-15 | Flow US-05 → prose (same values on any device) | model rule, no screen branch |
| AC-16 | Flow US-06 → engine node | |
| AC-16b | Flow US-06 → braked-to-stop edge | |
| AC-17 | Flow US-06 → braking strength decision | |
| AC-18 | Flow US-06 → muted branch | |
| AC-18b | Flow US-06 → unlock node | |
| AC-19 | Flow US-07 → ignored branch | |
| AC-20 | Flow US-07 → held-control branch | |
| AC-21 | Flow US-08 → pause trigger and frozen node | |
| AC-22 | Flow US-08 → resume nodes | |
| AC-23 | Flow US-08 → start-screen branch | |
| AC-24 | Flow US-08 → restart branch | |

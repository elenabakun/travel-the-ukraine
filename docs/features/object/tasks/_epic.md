# Epic — object

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **ADRs:** [adr/](../adr/)

## Goal

Every object kind of the game is defined once: a checked list of 34 entries, an outline made from each shipped picture, and hard and light solid parts for a car height. Later features read this definition and add only what is special to them.

## Scope

- **In:** `src/core/object/`, `src/content/objects/`, `scripts/art.mjs`, the load in `Boot.ts`, two repo documents.
- **Out:** hits and damage (`collision`), hazard costs (`hazards`), roadside behaviour (`off-road`), movement (`vehicle`), placing and drawing (`scene-objects`), the wrecked car (`failure`).

## Task map

```mermaid
flowchart LR
    T1["T1 Make an outline from the opacity of a picture"]
    T2["T2 Check the object list and report every mistake"]
    T3["T3 Work out the hard and light solid parts for a car height"]
    T4["T4 Answer what an object kind is, with its parts in metres"]
    T5["T5 Write the object list for all 34 kinds"]
    T6["T6 Make the art step read sizes from the list and write outlines"]
    T7["T7 Test the shipped list, outlines and solid parts over all 34 objects"]
    T8["T8 Load and check the object list when the game starts"]
    T9["T9 Record the object list conventions in the repo documents"]
    T1 --> T2
    T1 --> T3
    T2 --> T4
    T3 --> T4
    T2 --> T5
    T1 --> T6
    T5 --> T6
    T4 --> T7
    T6 --> T7
    T4 --> T8
    T6 --> T8
    T6 --> T9
```

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Make an outline from the opacity of a picture](./outline-from-alpha.md) | domain | — | outline.test.ts passes: threshold 127/128, runs, empty picture, and a shipped tree picture decoded with sharp. |
| T2 | [Check the object list and report every mistake](./check-object-list.md) | domain | T1 | parse-object-list.test.ts passes: each AC-01/06/07/08/09 case, and several mistakes are all reported. |
| T3 | [Work out the hard and light solid parts for a car height](./hard-and-light-solid-parts.md) | domain | T1 | solid-part.test.ts passes: flat, building, standing and tree cases, three default constants tested. |
| T4 | [Answer what an object kind is, with its parts in metres](./ask-for-an-object-kind.md) | app | T2, T3 | object-kind.test.ts passes: listed and unknown kind, equal answers, parts in metres. |
| T5 | [Write the object list for all 34 kinds](./write-the-object-list.md) | infra | T2 | objects.json parses with 34 kinds, names in both languages, provisional values shown to the Product owner. |
| T6 | [Make the art step read sizes from the list and write outlines](./art-step-writes-outlines.md) | infra | T1, T5 | npm run art writes outlines.json with 34 kinds, a second run changes nothing, sprites.json has no sprites array. |
| T7 | [Test the shipped list, outlines and solid parts over all 34 objects](./test-the-shipped-objects.md) | tests | T4, T6 | shipped-objects.test.ts passes over all 34 kinds: recomputed outlines equal, purity at 1.5 and 3.2 m, four trees split. |
| T8 | [Load and check the object list when the game starts](./load-the-list-in-the-game.md) | wiring | T4, T6 | load-object-list.test.ts passes; npm run build and npm run shots pass with no console error. |
| T9 | [Record the object list conventions in the repo documents](./record-the-new-conventions.md) | docs | T6 | CLAUDE.md and architecture-map.md describe objects.json, generated outlines.json and Node 22.18. |

## Risks / Hard rules

- 0 differing pixels between 2 preparations; 0 solid pixels with opacity of 127 or less (spec §6).
- No outline or solid part is written by hand (AC-06).
- `src/core/` never imports `phaser`.
- `sharp` installing in CI is not verified yet; it shows on the first push after T1 (sad §11).

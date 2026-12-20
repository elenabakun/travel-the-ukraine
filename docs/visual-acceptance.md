# Visual acceptance — specification

**Status:** approved. **Requirement:** the game must look **no worse** than the reference images listed in §1: six road scenes and two driving screens. This document defines the reference images, what "no worse" means (§2) and how it is checked (§3).

The look is specified in [`scene-rules.md`](scene-rules.md) and [`interior-ui.md`](interior-ui.md); the method and exact values in [`texture-guide.md`](texture-guide.md).

## 1. Reference images

The images contain the game's source paintings at full size, which are not published, so they are kept next to the repository in `travel-art-prepared/reference-scenes/`. The SHA-256 checksum identifies the valid file.

Road scenes are 1600×900 px, rendered by `prototypes/scene-renderer/scene.html`; the scene name is the function in its `SCENES`.

| Scene | File | What it shows | SHA-256 |
|---|---|---|---|
| Sunflower road | `sunflowers.png` | tight crops at the road; patchwork with forest strips behind; roadside rows with gaps; lone tree | `cccb81db4f76da5a38efe28f5a5015ff96eb26aff65c7d4b5bdf4a7edaf4d95e` |
| Over the hill crest | `crest.png` | good road: many repairs, worn but visible markings and edge lines; solid wheat | `ca9490a128171d68c805345a83a841749dde648f6e7b469721bc0b5ed8174706` |
| Village street | `village.png` | dense houses close to the road, half-passed houses at the edges, grass and tufts around houses | `2beff8010c0d41b4110dea1f48388cdaf15b2fc86886c78fe0c69ddd91b841b6` |
| Forest curve | `forest.png` | dense trees at every depth, grass-covered floor, bushes at the road edge, sharp bends | `905481a931309984e608c7e9652b0f6bcf7f9d3f46dba0e51e7db795bad0a486` |
| Broken road, poplar alley | `broken.png` | terrible stretch: holes close to the car, humps standing on the road, edges broken into the sand, no markings | `6c0d05d3a014873c30b896a6304416aaff48d5e8b8eb7fbeae49c05185126bd5` |
| Rolling steppe | `steppe.png` | patchwork of crops cut by forest strips, out to the far hills; hilltop view | `c9d9a7afb26fd31df013b65c45e11b75af05c819e354824cfcdfdfbcb36aee9e` |

**Driving screens** ([`interior-ui.md`](interior-ui.md)): the broken-road scene with the dashboard over it, rendered by `prototypes/interior/shoot.cjs` with the test values in `interior-ui.md` §7.

| Screen | File | What it shows | SHA-256 |
|---|---|---|---|
| Desktop driving screen | `interior-desktop.png` (1600×900) | naive painted (not retro) dashboard, instrument screen, centre screen with the route, wheel, crack, key hint | `ec01f43bda92a74622f666eb82dd20b709d8311cbb846782483482d449edb543` |
| Phone driving screen | `interior-phone.png` (1688×780) | the same, plus steering pads and pedals with symbols | `16abaf9bbf1239eaffa5ddd029b1d5a73e7678680a0c8cb56aff75066a73089b` |

**On-board computer screens** ([`onboard-computer.md`](onboard-computer.md)): rendered by `prototypes/onboard/shoot-bk.cjs` with the test values in `onboard-computer.md` §12.

| Screen | File | What it shows | SHA-256 |
|---|---|---|---|
| Start screen (desktop) | `onboard-start.png` | title, greeting, route card, goal, key table, ПОЇХАЛИ! | `22560a9bee7ad3909680ec9854061e81003572d77f05865a2a828e47795502d5` |
| Pause and settings (desktop) | `onboard-settings.png` | top bar, three buttons, sliders, switch, language, tab bar | `0617e208a00e5ace3c84fc890ea97ba675dcb95856ad1931d97758928f8fa720` |
| Compact navigator (desktop) | `onboard-drive.png` | warning line, road quality colours, best-run ring, music strip, gear | `477ab4302bb4307eceda8d67731e0d08af11b75c73406078b758cef33f14df4c` |
| Navigator tab (desktop) | `onboard-nav.png` | large map, «Попереду», legend | `1be1d6d2d9dc9d0508c7dfa5fe2e23da82d5d6c66d24abf57c74f11108bdd69b` |
| Music tab (desktop) | `onboard-music.png` | reserved, faded, «скоро» | `d7f059344a03363b1040e0c17142a8e5fb2e6941944e8435fe1ef7396622e38a` |
| Result, finish (desktop) | `onboard-result.png` | title, three stats, Ще раз / Меню | `e2ac19ca3b0cdbf6d06f43947177d53acb1d7ac006693ad6cc3afa8a789d6ab0` |
| Start screen (phone) | `onboard-phone-start.png` | the same for the phone, touch hint in words | `4f2dc7be5988fd413463b4c28be5e2fdcdd4f1428a3c84c23c50919f9299f9d2` |
| Pause and settings (phone) | `onboard-phone-settings.png` | fewer settings, large buttons | `79f516eec5cf87a78a3c4e6926a8d2e29b3ae3979f93ccb85d5d742f411b8716` |
| Compact navigator (phone) | `onboard-phone-drive.png` | as desktop, with touch controls | `a0a0ad3274bd9e3d7f43d0b9f89c1af1a4c36362efe453a8c1a0b8712a774487` |

**Exception:** some reference images show oncoming cars. Oncoming traffic is not part of the first release ([`scene-rules.md`](scene-rules.md) §3.1), so their absence is not a regression.

## 2. What "no worse" means

The game renders with Phaser, so its pictures will not match the reference images pixel for pixel. "No worse" is judged on these points, scene by scene. Each one is a rule in `scene-rules.md` or `texture-guide.md`.

| # | Check | Pass when, compared with the reference |
|---|---|---|
| V1 | **Road shape** | the road climbs, drops and bends as much; no long straight, flat stretches |
| V2 | **Asphalt** | light grey, brush-dab texture, no visible seams or repeats, no stair-steps near the car |
| V3 | **Repairs** | as many repair rectangles, in mixed directions and tints, with an edge shadow, lying flat in perspective |
| V4 | **Road edges** | ragged edge broken into the sand, deeper on worse stretches; sand-and-stones shoulder about 1.3 m |
| V5 | **Markings** | broken, faded and bent dashes; none on terrible stretches |
| V6 | **Holes** | as many, as visible, close to the car too; brown road style; lying flat |
| V7 | **Humps** | solid mounds standing on the road, with asphalt under the arch; **never floating** |
| V8 | **Ground textures** | right texture under each crop and zone, as in `texture-guide.md` §3; no flat plain colour within 260 m |
| V9 | **Crop density** | fields read as solid: no ground visible between plants, no bands |
| V10 | **Landscape** | patchwork with forest strips, no endless one-kind fields; roadside rows with gaps; no rows of trees in fields; ordinary-size trees |
| V11 | **Forest** | as dense; floor covered with grass |
| V12 | **Village** | as many houses, as close, half-passed houses at the edges; no stacked look |
| V13 | **Objects** | standing on the ground, never floating; real-world sizes from `manifest.json` |
| V14 | **Foreground detail** | near objects show brushwork and grain, not a blurred or flat copy |
| V15 | **Palette** | same colours as the reference and the official palette ([`palette/README.md`](palette/README.md)); holes and humps brown, not pink; textures in the paintings' palette |
| V16 | **Distance** | haze and far colours as in the reference; no grey or empty band at the horizon worse than the reference |
| V17 | **Traffic** | vehicles on the road at readable distances, all going the player's direction |
| V18 | **Interior style** | painted naive look (wobbly outlines, brush texture, grain), modern car, no retro parts, palette colours (`interior-ui.md` R1, §2) |
| V19 | **Windscreen** | no roof, pillars or mirror; the scene shows as much as in the reference |
| V20 | **Indicators** | speed, condition %, time, best and the route map all on the dashboard, as readable as in the reference at the same size |
| V21 | **Gauges** | arcs and colours change at the values in `interior-ui.md` §5.1–5.2 |
| V22 | **Wheel** | turns with steering; the instrument screen shows through the rim |
| V23 | **Controls** | desktop key hint as in the reference; phone pads and pedals in place, pedals with chevrons and STOP, no words |
| V24 | **Crack** | the stage for each condition range as in `interior-ui.md` §5.5; never over the road ahead |
| V25 | **One device** | the window has the compact screen's bezel, colour, painting and lettering; the scene stays visible, dimmed (`onboard-computer.md` B1, §2) |
| V26 | **Expand and collapse** | the window grows from and shrinks to the compact screen's place (§3) |
| V27 | **Controls** | buttons, sliders, switches and tabs painted as in the references; the primary button is the largest and yellow; focus outline visible |
| V28 | **Navigator** | road quality colours, warning line, best-run ring and the music strip as in the references (§6, §8) |
| V29 | **Text** | every text in both languages fits its place; the title is «Подорож Україною» in Ukrainian |

**A regression is any check that is worse than the reference.** A regression blocks the feature, unless the product owner accepts it in writing; an accepted deviation is recorded as a requirement change in the relevant specification.

## 3. How to validate

1. **Test scenes in the game.** The game has a test mode that opens each of the six scenes: the same road plan, damage plan and object placement as `SCENES` in the reference implementation, with the camera at the start, at 1600×900, with no overlays (HUD off). It takes a screenshot of each. It also shoots the two interior screens (HUD on, desktop and phone) with the test values in `interior-ui.md` §7, and the on-board computer screens with the test values in `onboard-computer.md` §12.
2. **Side by side.** For each scene, put the game screenshot next to the reference image. Go through V1–V17 (V18–V24 for the two interior screens, V25–V29 for the on-board computer screens) and mark each check pass or fail.
3. **Product owner review.** The product owner reviews the side-by-side pictures. Any change to the reference look needs the product owner's approval.
   **Start screen (welcome-screen).** `npm run shots` writes `shots/start-<layout>-<state>.png` for layouts `desktop` (1600×900) and `phone` (844×390 CSS px at 2×) and states `default` (Ukrainian), `failed` (route cannot be loaded) and `english`. Pairing with the references of §1: `start-desktop-*` ↔ `onboard-start.png`, `start-phone-*` ↔ `onboard-phone-start.png`; V25 (one device) and V27 (controls, focus outline) are marked on the `default` pair, V29 (text fit) on all three states of each layout. The product owner marks each pair.
4. **Numbers in tests.** The values behind the look are unit-tested in `core`, for example:
   - hole, hump and repair spacing per damage level;
   - crop row spacing;
   - house spacing and distance from the road;
   - object sizes in metres;
   - tree density in forests;
   - texture scale (1.6 cm per pixel, tile 4.1 m).

   A test fails when a value leaves the range in `scene-rules.md` / `texture-guide.md`.
5. **Speed.** Frame time is not worse than the reference implementation's for the same scene at 1600×900: median 93 ms for the broken road and 21 ms for the village. The reference implementation redraws everything for a still picture, so the game is expected to be far faster. The phone target is not yet set (open question D3 in `docs/open-questions.md`).
6. **When to run it.** At the end of every feature that touches the picture: `scene-backdrop`, `hazards`, `off-road`, `vehicle`, `scene-objects`, `control-panel` and the first run on a real phone. Also before every release.

## 4. Re-making the references

`prototypes/scene-renderer/` re-renders the reference images (`shoot.cjs`) and the prepared art (`prepare.cjs`). The scene functions use a fixed random seed per scene, so a re-render gives the same picture as long as the code and paintings are unchanged.

The valid files are those whose checksums are listed in §1. A reference image is replaced only with the product owner's approval; the new file and checksum are added here, and the old row is kept with the date it was replaced.

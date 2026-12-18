---
status: Draft
owner: "elenabakun"
updated_at: "2026-12-18"
depth: "medium"
---

# Idea brief — travel-the-ukraine

## 1. Raw idea

> Моя ідея не нова. Декілька років тому, ще до появи аі помічників, я намагалася реалізувати її за якоюсь відомою інструкцією з мережі. 
> Це має бути гра автогонка з видом від водія. родзинка у тому, що головна мета гри - не втрапити у яму на дорозі, а також, гра має імітувати реальні пейзажі і дороги україни та їх убитий стан. Ще одна родзинка - графіка у наївному стилі. 
> Інструкція з мережі пропонувала реалізацію на джаваскрипті.
>  Мені частково це вдалося, і можна було трохи пограти, але було багато недоліків, акод виявився зовсім не підтримуваний. 
> Тоді я спробувала відрефакторити код на якусь кращу структуру, та незабаром перегоріла, і в мене вийшов незакінчений і неробочий проект. Пізніше я залила його на гітхаб, але історія змін нажаль не велася. https://github.com/elenabakun/travel-the-ukraine
> я би хотіла, щоб основні ідеї ти витягнув з цього репо, а надалі ми пропрацювали питання, що виникнуть.
>
> Зараз я хочу відновити цю гру і таки довести її до пуття вже на більш підходящих технологіях. План максимум - наприкінці задеплоїти її в гугл плей і апстор. Проте, я не хочу витрачати на розробку багато часу. 
> Я маю досвід у веб розробці, але ніколи не працювала з мобільними додатками чи з іграми.

## 2. Problem

The owner has an unfinished game idea that never reached a playable, maintainable state (owner-reported). It's a driver's-view road game where the goal is **not to hit potholes** on roads that look like Ukraine's real, badly worn roads, in **hand-painted naive-style graphics**.

The earlier attempt followed a public JS tutorial. It became partly playable, but then a refactor was abandoned, and the snapshot doesn't run and has no pothole mechanic at all (source-verified, §6). Its main reusable value is the owner's own hand-painted art and the proven pseudo-3D road technique.

**Desired observable outcome:** a web game, playable in desktop and phone browsers at a shareable link. The player drives one route from A to B, dodges potholes (hits cost lives/health, zero means game over), and wins by reaching the finish. It's built in one weekend, structured so a second route can be added as data, and kept portable to Google Play / App Store later.

## 3. Users

- **The owner**: author, developer and illustrator, with web-development experience and no game or mobile experience (owner-reported).
- **Players**: people the owner shares the link with, on desktop or phone browsers (assumption: the owner didn't specify an audience beyond "playable web game"; a wider store audience is deferred).

## 4. Why now

No external trigger or deadline was established. The owner wants to revive the project now "on more suitable technologies". That the owner's mention of the earlier attempt predating AI assistants means AI help makes a one-weekend attempt feasible now is an assumption (inferred, not stated).

## 5. Out of scope

- **More than one route in this round** — owner decision (2026-12-18): the first version is one A→B route. Pothole hits cost lives or health, reaching the finish is a win. Adding the next route must be easy (owner requirement for the following step).
- **Real road geometry from map data (OpenStreetMap / elevation)** — owner decision (2026-12-18): in the first version the route is "inspired by" a real road. It's a hand-written data description (name, curves/hills, potholes, roadside objects, finish), so a new route means new data, not new code. Later, real landmarks along actual roads can be added in the naive style (owner: "improving to option 3 later").
- **Endless mode with a score** — not chosen (owner, 2026-12-18).
- **Publishing to Google Play / App Store in this round** — owner decision (2026-12-18): the target is a playable web game. Store release is postponed, not dropped. Porting effort is still a concern for the owner (see §6, §8).

**Constraints (owner-required):**
- **Time budget: one weekend** (owner-reported 2026-12-18). This is the binding constraint. Anything that doesn't fit is out of this round.
- **A deliberately designed, maintainable architecture** (owner requirement, 2026-12-18: the old refactoring plan "real sucks", and the owner expects a better architecture to be created). It's produced at the design stage (`/sdd:design`), not in this brief. It must keep adding a route possible as data-only.
- "More suitable technologies" than the old hand-rolled webpack 4 code. The owner has web-development experience and no game or mobile experience (owner-reported).

## 6. Risks

1. **One weekend may not be enough** (weakest assumption; owner budget is owner-reported, the fit is an assumption). Mitigation: reuse the proven road technique and existing art, and cut scope to one route. Specify should rank must-haves so a cut is possible without losing the core loop. Reversible: yes. Owner: idea owner.
2. **Repeat burnout / abandonment** (owner-reported history: the previous refactor was abandoned). Mitigation: aim for something playable early in the weekend before any structural polish. Owner: idea owner.
3. **Feel of touch controls and performance on weak phones** (unknown). Large source art (47 MB, up to ~3000 px) must be downscaled. Pothole dodging must be playable with touch. Only observable by trying it on a real phone.
4. **Later store release**: Apple Guideline 4.2 rejection risk for web-wrapped apps (unknown for a game; see ledger). Not blocking this round, because store release is out of scope.
5. **Licence of reused tutorial code**: MIT (source-verified via the GitHub repo metadata). If code is copied, its copyright/licence notice must be kept.

Critique: inline only. No independent devil's-advocate pass was dispatched, because the change has no access/data/public-contract impact and everything is reversible (a personal web game).

**Evidence ledger**

| Claim / question | Class | Source / origin | Finding / limit |
|---|---|---|---|
| The old game descends from a public tutorial | source-verified | `elenabakun/travel-the-ukraine-legacy` (private; named `travel-the-ukraine` until 2026-12-18), snapshot `98c8306`, `src/world/Road.js`; compared with `jakesgordon/javascript-racer` `v4.final.html` L438–521, inspected 2026-12-18 | `addRoad`, `addLowRollingHills`, `addSCurves`, `addBumps` and `addDownhillToEnd` match the original's track builder. The original is "How to build an outrun-style racing game in javascript", MIT licence, a pseudo-3D road made of segments. |
| State of the old code | source-verified | same snapshot, `src/**` (~1071 JS lines, webpack 4) | It's a half-finished class/module refactor. `Game.js` calls `keys.listen()` and `Sound.init()`, which are never imported or defined. `Bump` and `Car` are stubs that only `console.log`. `Player` holds only `x`, `y` and `position`. No pothole collision or scoring logic exists. `World.update()` is empty. The track is one hard-coded sequence. Git history: none (one snapshot). |
| "Bumps" in the old track | source-verified | `src/world/Road.js` `addBumps` | Here "bumps" means vertical road undulation, not potholes the player must avoid. The pothole mechanic was never implemented in the snapshot. |
| Art assets exist and are hand-made by the owner | source-verified (look); owner-reported (authorship: "I painted them", 2026-12-18) | `assets/images/**`, 44 PNG, 47 MB | Painted on paper and photographed, with transparent cut-outs: 9 vehicles (incl. police, bus, truck), 10 potholes/humps, 15 roadside objects (church, houses, sunflowers, stubble, cereal, trees, bushes), hills and sky backgrounds. Very high resolution (e.g. 3022×2569), so they would need downscaling for mobile. |
| Why the old refactor structure failed | source-verified (structure); hypothesis (cause) | snapshot `98c8306`: `src.png` dependency diagram, `src/world/sprites/SpritesRepository.js`, `src/world/World.js`, `src/world/sprites/SpritesLoader.js` | Many enterprise-style layers (Builders, Repository, Command, Abstract* class hierarchies) for ~1,070 lines. `SpritesRepository.get/iterate` are empty. `World.update()` is empty, so there's no game loop or separation of state from rendering. The game-world loader depends on the DOM `ElementBuilder`. Hypothesis: the structure added indirection without the core game abstractions (game loop, update/render split, data-driven levels; cf. gameprogrammingpatterns.com/game-loop.html, inspected via search 2026-12-18). |
| A web game can later be shipped to the stores | source-verified (route exists); assumption (effort for this game) | capacitorjs.com/docs/v7/guides/games; phaser.io/tutorials/bring-your-phaser-game-to-ios-and-android-with-capacitor; developers.google.com/codelabs/pwa-in-play — searched 2026-12-18 | Capacitor wraps a web/canvas game in native iOS/Android shells. Bubblewrap/TWA puts a PWA on Google Play. The Phaser tutorial says the real porting work is touch controls and screen sizing, not the wrapper. |
| Apple may reject a "web wrapper" (Guideline 4.2) | source-verified that it happens; unknown for a game | Apple Developer Forums threads 806726, 108931, 126359 (secondary accounts; guideline text itself not inspected) | Rejections hit apps "not sufficiently different from a mobile browsing experience". Whether a self-contained offline game triggers this is unverified. Matters only once store release is attempted. |


## 7. Recommendation

**Owner-accepted (2026-12-18):**
- Rebuild from scratch rather than repair the old refactor.
- Reuse the owner's hand-painted art (downscaled) and the pseudo-3D road technique of `jakesgordon/javascript-racer` as a reference.
- Phone-ready from day one: touch controls and adapting to the screen, alongside keyboard on desktop, to keep a later Capacitor / TWA store port cheap.
- One A→B route, described as data so a second route is new data, not new code. Pothole hits cost lives/health, and reaching the finish wins.
- The specific technology (plain canvas vs a JS game engine, build tooling) is chosen in design, not here.

**Observable intended result:** at a shareable link, the owner and others can finish or fail one route on a desktop and on a phone browser, after one weekend of work.

**Major trade-off:** the weekend budget buys a single route with a minimal loop. Realism (real landmarks), more routes and store release come later.

**Rejected alternatives:**
- Finishing the old refactor: it doesn't run, has no history and no pothole logic, so it costs more than starting fresh.
- A real 3D engine (Godot/Unity/Three.js): the learning curve doesn't fit a weekend, and flat painted sprites suit pseudo-3D.
- Real geometry from map data: several extra days (owner rejected).
- Endless mode: owner chose A→B.

**Outcome: ready-for-specify**

**Next action:** `/sdd:specify travel-the-ukraine`. Rank must-haves against the weekend budget there.

## 8. Open questions

| Unknown | Consequence | Blocking? | Verification action | Owner |
|---|---|---|---|---|
| Which real road is the first route (A and B)? | Route name, roadside objects, signs | nonblocking | Decide during specify | idea owner |
| Pothole penalty details (lives vs health, count, slow-down) | Difficulty and feel | nonblocking | Decide in specify, tune by playtest | idea owner |
| Does the touch control scheme feel playable? | Phone-ready goal | nonblocking | Test a prototype on a real phone early in the weekend | idea owner |
| Performance on weak phones with downscaled art | Phone-ready goal | nonblocking | Measure frame rate on a low-end device after downscaling | idea owner |
| Does Apple Guideline 4.2 affect a wrapped web game? | Later store release only | nonblocking (stores out of scope) | Read the current App Review Guidelines §4.2 before porting | unassigned |
| Does one weekend actually suffice? | May need a second session or further scope cuts | nonblocking | Track progress against the must-have list from specify | idea owner |

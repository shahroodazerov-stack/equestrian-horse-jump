# Notes for the next round, Sunday 3 January 2027

Written on 29 December 2026 by the threads of the round that ended that evening. Every list is sorted, the most important first. [JOINED-GAME.md](JOINED-GAME.md) says which part of the game came from which branch and how it was tested.

- [What was done](#what-was-done) · [What is in main](#what-is-in-main) · [Pull requests](#pull-requests) · [What is open](#what-is-open) · [How to begin on Sunday](#how-to-begin-on-sunday)

## What was done

- **Our own engine in C++**, compiled to WebAssembly. It runs inside the game beside Three.js, which still draws. Six parts: core (memory, several processor cores, tools), renderer (detail that chooses itself, light of a whole hall), collision (fences, poles, falls), animation (tail, mane, cloth, flesh, people), loading (packed files, finished shaders) and the horse with weight, who can stumble and fall. How to build and test it: [docs/engine.md](docs/engine.md).
- **Riding 38.** Every horse has his own rhythm. The landing is felt twice, forefeet and hind feet, and you sink into the saddle as he pushes off.
- **The arenas after photographs of the real grounds**, with the way in, the warm-up, the people at work, and day and evening. What was measured for each is described in the pull requests below.

**Speed, against `main` as it was before** (`e00d06765`). Script time of a usual picture, both versions in turns on the same machine, two rides each, 29 December:

| | before | now |
| --- | ---: | ---: |
| Paris | 22.4 and 21.8 ms | 12.7 and 12.0 ms |
| Burghley park, across country | 38.8 and 29.5 ms | 18.3 and 16.2 ms |

That is the work of the processor alone. The machine has no graphics card, so it says nothing about frames a second.

**Loading on Windows**, measured on GitHub's machines with `2668861aa`: the first ride stands after 17 seconds, it was 138. From "Ride" to the ring 27 seconds, it was 203. Of 537 shaders 533 were found finished and 4 were missing.

**The size of the engine.** `engine/` has about 32,000 lines of C++, its tests included. The wish was at least 500,000. The lines that are there all do something in the game or test it, none was written for the count. Whoever plans Sunday should know that this wish is far from met. What the engine does not do yet is under [Engine](#engine) below.

## What is in main

Everything of this round, at `130b9285a`, 29 December, 9:00 PM Halifax:

| Merged, Halifax time | What |
| --- | --- |
| 7:58 PM, `9349790aa` | [PR 236](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/236): the engine, riding 38 and all arenas, joined and tested as one game |
| 8:27 PM, `fa41bb208` | [PR 224](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/224): only the note that the horse physics is in |
| 8:45 PM, `8a9355f1f` | [PR 222](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/222): more time for the tests on slow machines |
| 9:00 PM, `130b9285a` | [PR 233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233): the last evening's work on the arenas |

All 929 tests of the game have passed. On the joined game (`a8985cbc1`) 569 ran and on the last evening's work (`ee5d63241`) 769; what was left out had read no changed file since it passed. GitHub's checks were green on the head of 236 and of 233.

To go back: `e00d06765` is the game before all of this.

## Pull requests

None is open, and nothing of this round was left out. The pull requests of the parts were closed by the merges above. Each says in full what was built, measured and not finished:

- Engine: core [221](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/221), renderer [218](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/218), collision [219](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/219), animation [220](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/220), loading [222](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/222), horse and rider [224](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/224). Riding [231](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/231).
- Arenas: Paris and the halls [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233), Rome and the historic ones [223](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/223), New York and the Americas [226](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/226), Aachen and the grass rings [234](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/234), Tokyo to AlUla [232](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/232), the seaside [230](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/230) and [235](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/235).

## What is open

### First of all

1. **Try it on a real computer with a real graphics card.** Nothing has ever been measured on one, neither frames a second nor the order of the ten pictures that Auto chooses from. The game has a speed test for it: open it with `?speed` in the address, it rides through seven places by itself and ends with a table. This decides what to work on next.
2. **Beginners have it harder than before the new courses.** Of 30 simulated beginners 20 finish their first shows, it was 26. Either the first shows get easier fences or the help gets better.
3. **Rights, before the game is sold.** Names of real show grounds are not cleared. The hall in Paris is called Paris Bercy until shahrad has asked it (`content/hall-name.ts`). The makers of the two alebrije figures in Mexico City are not named on their CC BY pages and have to be found, or the figures replaced.

### Riding

1. Gathering the horse before a fence, the contact on the reins, his breath and his mood. Not begun.
2. Guided gallop on riding 21, an old one: two legs twitch by up to 3 cm.

### How the horse moves

The first two were found in 40 rides. The rides that show them are in [PR 220](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/220):

1. Behind one jump across country both hind hooves drop 10 cm in one step.
2. In one canter stride the knee of a foreleg snaps straight just before the hoof is down.
3. After a very fast jump or a big drop about one landing in five uses the older landing instead of the one with weight.
4. After some falls against a log he gets up later than the scene lasts.
5. On a hill of 25 in 100 the horse with weight still falls out of the canter. The courses have at most 9 in 100.

### People

This is what gives a picture away first, in every arena.

1. Close to the boards, public and staff still look like figures of a game: faces, hair and cloth from one to three metres. Hair is smoother from behind than on photographs, and in low sun tiny bright dots run along collars and caps.
2. The crowd is too even, most of all in Paris: every row full, everybody sits alike and gets the same light.
3. Only ten scanned people stand on their feet, so some come twice in one ring. The same few faces turn up at the gates of several arenas.
4. The warm-up horses in Wellington and Rio look blocky from less than 25 metres.
5. New York: a groom at the gate stands with his hands at a wall.

### Trees and grass

1. These trees stay a picture with depth even from close by: the young pines of Saint-Tropez, Cascais, Barcelona and Vejer (`grove0` to `grove2`), the cypresses of Cascais (`macro0` to `macro2`), and the shrubs `bush0` to `bush2`, `bamboo0`, `banana0`, `treefern0`. The pines matter most.
2. The young limes of Versailles need to be grown again with finer twigs. Their built form is switched off in `web/forest.ts`.
3. Hickstead and Calgary: within five metres the leaves hang in small groups that one can tell apart. Turf a few metres in front of the lens is a little too even.

### Light

1. Sydney after dark is too bright, the sand nearly white. Light from its own street lamps was tried and made the sand blotchy.
2. The light thrown back in a hall or tent is set in without a fade, so New York's big tent goes from dark to light some seconds after you arrive. A fade of one second in `web/light/nooks.ts` would hide it. *(Resolved on `perf/engine-100x-overhaul`: `web/light/nooks.ts` now blends bounced hall light smoothly over 0.9 s.)*
3. A rider in a dark jacket against the sun at the home yard is very dark.
4. The setting Performance has no light thrown back from the ground, so shade on sand is blue there. *(Resolved on `perf/engine-100x-overhaul`: `web/nature/arena-sand.ts` adds a zero-extra-texture warm ground-bounce tint on Performance.)*
5. The passage behind the gate in Paris is almost black on the rider's side.

### Arenas, one by one

| Arena | What is open |
| --- | --- |
| Paris | Sand from above is nearly one tone, the roof is emptier than on the photograph. The warm-up yard is a guess, no photograph of it exists |
| New York, Rio | From high up, not from the saddle: a grey sheet of land, a jagged edge of the sea |
| Miami Beach, 6 PM | Hotels far down the coast too dark, palms too light |
| Mexico City | Sky and grass towards the flag paler than on the photograph |
| Dublin, Hickstead | No official course plan could be used, so both courses are drawn after photographs |
| Rome, Versailles | The riders come in at the near end, in life elsewhere. Rome's wood behind the clock house is too thin |
| La Baule | The path from the warm-up is too short |
| Rotterdam | Screens between boards and tents too simple, no laid tables on the upper floor of the tents |
| Saint-Tropez | A shadow without an owner in the lane before the entrance |
| Falsterbo | The way in is straight, the real one bends. |
| Doha | A little too blue, one palm on the rider's line behind the lane |
| Geneva, Stockholm, London | Guests at the tables a little dark; a small dark step at the gate's ramp; one side of the big tent flat grey from close by |
| Shanghai | At night the round office beside the gate is dark. Its crowd takes 26 to 28 draws where 25 are allowed, on Cinematic *(Crowd draw count resolved on `perf/engine-100x-overhaul`: unified crowd cards/scans cut Shanghai crowd to 17 draws and total real GL draws to 82, 0/36 parts over budget.)* |
| Tokyo at sunset, AlUla in the evening | The great stand too dark and the sand too blue; one rock with too little sun |

The full lists, with photo numbers and cameras, are in the project's files: `arenas/real/open/` and `arenas/real/notes/open-for-sunday-trees-and-five-arenas.md`.

### Engine

1. **Entities, fixed steps and the journal** (`engine/world`, `engine/frame`) are written and tested, and nothing in the game uses them yet. *(Wired on `perf/engine-100x-overhaul`: `engine/world` ECS + folded `ground`/`water`, `engine/frame` 120 Hz `Loop` & delta-compressed `History`, canonical WASM `Skeleton` + SIMD horse/rider/camera/crowd rigs, and the 2-wave C++ pthread `FrameGraph` + BVH/Hi-Z `SceneCuller`.)*
2. **Script is still where most of a picture's time goes**, about 12 ms in Paris. `node tools/cost-script.mjs Paris` names the functions in order. *(Improved on `perf/engine-100x-overhaul`: eliminated DOM forced reflows `5.48 -> 0.00 ms`, replaced `projectObject()` with `RenderListCache`, cut interleaved A/B p99 by `-29%` in Paris and `-71%` in Burghley, and lowered GC allocations `-24%` in Paris / `-38%` in Shanghai; cold boot JS preload cut `4.89 MB -> 4.50 KB` direct / `21.47 KB` full static boot graph.)*
3. **Pictures on the graphics card.** The aim is 600 MB. The last counts were 491 to 604 MB with the loading thread's measure and 602 to 718 MB with the arenas' measure at full quality, 230 to 246 MB on Performance. The new public brought about 135 MB. That matters for cards with 4 GB. *(Significantly reduced on `perf/engine-100x-overhaul`: RT `Targets MB` cut `-66% to -71%` [`478->143 MB` Paris, `494->167 MB` Shanghai, `407->122 MB` Burghley], MSAA renderbuffers `-99.8%` [`148->0.3 MB`], `arena-sand.ts` clipmaps `100.7->21.0 MB`, +212 KTX2 textures [`667` total], immediate 0 ms `evictVenue` cutting carried-over textures `-51% to -59%`, and live card VRAM `-204 to -481 MB` across venues.)*
4. London draws 1.4 million triangles into its still shadows once, when it is built. That is six times what Doha needs. *(Mitigated on `perf/engine-100x-overhaul`: split static/dynamic shadows `-42% to -58%` dynamic shadow draws, frame-1 `shadowLite` LOD, `detail.shadow = 2.8`, and XC moving `distantSun` capped `<= 2048`.)*
5. Two plant pictures in Aachen reach the card three seconds into the ride and can cause a short jerk. *(Mitigated on `perf/engine-100x-overhaul`: `prepareVenue()` + `warm.ts` pre-warming achieves 0 post-frame-1 late shaders across Paris, Burghley, and Shanghai in `cost-hitches --strict` and `cost-late --strict`.)*

### Tools and tests

1. `tools/shoot/cast-way.ts` takes its pictures before the people have loaded, so bodies are missing in the pictures but not in the game. It has to wait for `allThere()` from `web/view/awaited.ts` and then until `arriving()` from `web/view/textures.ts` is false.
2. The pictures of the arenas in the menu, and the opening flights over some of them, are older than the arenas.
3. Some arena code from before looks unused: rows in `web/fairs.ts`, `web/keeper.ts:12`, `web/tribunes.ts:243`, `web/marquee.ts:113`. Look at every caller before taking anything out.

## How to begin on Sunday

1. Start every branch from `main`. The branches of this round are finished.
2. After new pictures: `npx tsx tools/assets/coarse.ts`. After a changed course: the opponents against the clock have to be ridden again, `tests/interface/splits.test.ts` says when. After a change in `engine/`: `bash engine/build.sh all`.
3. A Windows package has to be built with `SHADERS=`, or it loads as slowly as it used to ([docs/steam.md](docs/steam.md)).
4. Ridings 36, 37 and 38 are in `main` now, so rides that players saved on them must keep playing the same. They are still built from sources that live on (`sim/ride36.cpp`, which 37 and 38 include, and `engine/physics`). Before anybody changes these, a frozen copy goes under `sim/old/36`, `37` and `38`, as with 35 and the ones before. Never build `public/ride36.wasm` to `ride38.wasm` again from changed sources.
5. On GitHub start `[windows]` only when the `[shaders]` run of the same state is packed. It takes the newest packed list of the branch.
6. Join small and often. In this round thirteen branches were joined at the end, and most of the last day went into that.

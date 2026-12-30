# Showjumper · development handoff

**Newer than this page: [NEXT-ROUND.md](../NEXT-ROUND.md)**, the state of 29 December 2026 and what is open after it.

Written on 23 December 2026 for version 0.12.0, when development was wound down. It is meant to be enough for somebody who has never seen the project.

[Resume here](#resume-here) · [Run it](#run-it) · [State against the goal](#state-against-the-goal) · [Next steps](#next-steps-in-order) · [Known problems](#known-problems) · [What was checked](#verification-at-0120) · [Map of the code](#map-of-the-code) · [How to add things](#how-to-add-things) · [Release a version](#release-a-version) · [Traps](#traps)

## Resume here

**0.12.0 turns the demo into a game.** It has a career, 32 arenas after real show grounds, eight cross-country landscapes, a wardrobe for horse and rider, a new interface and a desktop program for Steam. The simulation and the scoring are those of 0.10.471. Replays from revisions 5 to 21 still run, and saves of 0.11.0 load.

It is a Three.js r180 game in TypeScript, built with Vite 7, that needs WebGL 2. The riding is a deterministic C++ simulation compiled to WebAssembly that runs at 120 steps a second. There is no server, no account and no network traffic.

**Three things to know before anything else:**

1. **No real graphics card has ever drawn this game during development.** Every picture was made and judged with a software renderer (SwiftShader). Frame rates are unknown. This is the first thing to measure, because it decides what comes next.
2. **It is not ready to be sold.** The names of real venues are not cleared, the Windows program has never been started, and nobody outside development has played it. [Steam](steam.md) has the full list.
3. **`main` is the state that is merged and checked.** The packaged game is not in Git. `npm run build` writes it to `dist/`, byte for byte the same on every machine.

| Document | For |
| --- | --- |
| [Goal](goal.md) | What the owner asked for |
| [Release notes](release.md) | What changed in each version |
| [Build and test](building.md) | Commands |
| [Arenas](arenas.md) | Each arena, the real place, what was changed and why |
| [Landscapes](landscapes.md) | The eight cross-country landscapes and how they are built |
| [Career](career.md) | Rules, money, ranking, other riders |
| [Stable](stable.md#wardrobe) | The wardrobe |
| [Controls](controls.md) | Keys, controllers, aids, how a jump works |
| [Assets](assets.md) | Source, author and licence of every model, picture and sound |
| [Steam](steam.md) | Desktop program, store page, rights, list before a release |
| [Art review](art-review.json) | Open findings about the picture, by group |
| [History](handoff-history.md) | Notes of older builds. Out of date in many places |

The other notes in this folder each describe one detail at the build they name. Most were written before 0.11.0, when every model and material was replaced.

## Run it

With Node 24:

```sh
npm ci
npm run dev        # http://localhost:5173, reloads while you edit
npm run build      # checks the types, writes dist/ and its list of hashes
npm run serve      # shows dist/ on http://localhost:3000
npm test           # 156 checks without a browser, 20 to 40 minutes on four cores
```

A good first tour: **Learn to ride**, then **Grand Prix** at Athens in the evening, then **Cross-country** and Burghley park, then **Career**. Esc pauses. Settings → Save data exports the save. A save belongs to one browser and one address.

## State against the goal

The [goal](goal.md) is a game that passes for a television broadcast and can be sold on Steam. This is where each part stands, as judged by the developer from still pictures.

| Goal | State | What is missing |
| --- | --- | --- |
| Hyperrealism in everything | Horses, riders, tack, footing, light and lens hold up in stills at the distance of a broadcast camera. | It is not at the level of a studio game with a large budget. Close up, faces, hands and the crowd read as computer pictures. Motion was hardly ever seen at full speed. Seven groups in the [art review](art-review.json) are open. |
| At least thirty arenas, true to the place | **32 arenas.** 30 stand on surveys of the real buildings, roads, water, relief and horizon. Paris and Geneva are halls and need none. | The ring is always 90 by 120 m. The later venues have standard stands. Sydney, Falsterbo and Wellington are the plainest in the middle distance. No venue was compared with its real one by somebody who has been there. |
| Athens without the year | Done. New bent white stand, real surroundings. No year in the game, in texts or in pictures. | – |
| Gorgeous cross-country | **Eight landscapes** at real venues or in the country around them. River, falls, surf, animals, own sound, own trees. | Leaves show a fine dot pattern at middle distance. Grass on Performance looks clumped. All eight share one system of a loop with two water crossings. |
| Official competition | Championships, tours, Nations Trophy, world ranking, jump-offs, 181 shows a season. | Names of federations and events are invented on purpose. |
| Deep personalization | 23 coats, markings, manes, tails, clips, saddlery, clothes, helmet, hair, skin. | One body for all horses. Three riders. |
| AAA interface and design | New broadcast look, seven settings pages, three controller layouts, touch, photo mode, director. | English only. Not tried with players. |
| Ready for Steam | Desktop program for Windows and Linux with saves, achievements and full screen. | See [Next steps](#next-steps-in-order). Income cannot be predicted from here. |

## Next steps, in order

1. **Measure on real machines.** One discrete card, one integrated chip, a Steam Deck. For each setting (Performance, Balanced, Cinematic) write down median, 95th and 99th percentile frame time, memory and loading time in: Athens by day, a floodlit night, Paris (hall), Burghley park at fence 4, the lake below the alpine falls, the start at Norfolk. The targets were 60 frames a second at 1080p on a discrete card and a steady 30 on an integrated one.
   - Where to save first if it is slow: distant blades of grass in the landscapes (765,000 triangles on Cinematic, `web/lawn.ts`), herbs (`plants` in `web/wild.ts`), four samples per pixel (`web/scene.ts`), then the crowd (`web/crowd.ts`).
   - Decide whether **Auto** should start lower on some machines. It now gives every hardware card the full picture and lowers only the resolution when frames run late (`web/budget.ts`).
2. **Watch it move.** Look for trails behind legs, tail and reins, softness after a cut, and leaves that shimmer. `settle` in `web/broadcast.ts` gathers frames. On software renderers it is off, so its behaviour in motion was only seen in frame-by-frame tests.
3. **Repeat the browser tests on that hardware**, `interruption` first ([list](#verification-at-0120)). Then `compatibility` in Firefox.
4. **Let people play it.** Five riders and five players who have never sat on a horse. Watch the first lesson, the first Grand Prix and the first three weeks of a career without helping.
5. **Clear the rights** or change the names. Real names of show grounds and recognisable buildings need a lawyer or invented names. They are in `content/circuit.ts`, `content/country.ts`, `content/season-plan.ts` and `content/grounds.ts`. Search the name Showjumper as a trade mark.
6. **Try the desktop program** on Windows 10 and 11 and on a Steam Deck, sign it, add the Steam library and go through [the list](steam.md#to-do-before-a-release).
7. **Then the picture again**, in this order: close views of faces and hands, the crowd in the front rows, leaves at middle distance, the plain middle distance at Sydney, Falsterbo and Wellington, more than one horse body, and stands drawn by hand for the later venues.

## Known problems

| Problem | Where | Note |
| --- | --- | --- |
| Frame rate unknown | everywhere | See step 1 |
| A stall of more than three seconds pauses the ride and says "Display interrupted" | `web/app/ride/ride.ts`, search for the text | Meant as a safety. It fires often on software renderers and may on very slow machines |
| "Grand Prix" on the first page opens with the Challenge class chosen, not the Grand Prix | `web/app/state.ts`, `track:3` | Tests may rely on it |
| Saudi Arabia shows as KSA without a flag | `web/flags.ts` or the sheet of flags | The flag carries writing that was not drawn |
| Several venues share a photograph of the sky | `sky` in `content/grounds.ts` | Turned differently for each |
| Evening classes: only Shanghai, New York, AlUla and Stockholm were looked at after the last change to sun and sky | `web/photo-sky.ts` | All four are good |
| Forest far up the mountains repeats a fine pattern in the Flathead Valley | `web/wild-peaks.ts` | Seen in stills from the track |
| Leaves dissolve in a dot pattern at middle distance | `web/near-trees.ts`, `web/forest.ts` | Frame gathering should hide it on real hardware |
| Grass on Performance forms clumps | `web/lawn.ts`, the low layers | Better than before. More, smaller cards cost more |
| `eaves`, `gallery`, `lab`, `phase-trial`, `rig`, `survey`, `balance` in `tests/*.ts` do not run by themselves | `tests/` | They are parts of browser pages. `npm test` does not call them |
| About 300 scripts in `tests/*.mjs` belong to builds before 0.11.0 | `tests/` | Only those named below are kept up to date |

These were never looked at on screen after they were written: the restored flags of eight nations in the career, the button "End the show", Esc directly from the result of a career round, the sentence that says where the rails fell, and the camera height of 1.1 m in open country.

## Verification at 0.12.0

All of this ran on four processor cores with a software renderer, partly several jobs at once. The packaged build is `d60026d27a54da81`.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Clean |
| The steps of `npm test`: the simulation compiled natively and 156 checks without a browser | All passed, on commit `94f8148`. Only `web/main.ts` (replays that wait for their venue) and `web/style.css` (type on wide screens) changed in the code after it |
| `node tools/audit.mjs` | Passed: 533 files, 1.49 million triangles in the models |
| `node tools/quality.mjs` | Every file of `dist/` matches its hash. Seven groups are open, so it ends with 1 |
| `hub`, `play`, `startup`, `lesson`, `circuit-ui` in the real picture | Passed on this build |
| `pages`: every page at four sizes, keyboard, controller, lesson, 40 rounds | Passed on this source |
| `home-layout`: the first page in wide and low windows | Passed on this source |
| `landscape-ui` (a minute through Burghley park with sound), `career-ui`, `stable-ui`, `delivery`, `live` | Passed on the build of `94f8148` |
| `tour-ui`, `freestyle`, `brief-ready`, `entrance`, `rise-game`, `country`, `programme`, `crossing`, `cadence`, `pack` (two broken downloads refused, then played offline) | Passed on `6610cb7`, the build before the type on wide screens changed |
| `interruption` | **Failed.** A change of tab held the clock, as it should. The test then wants that change between 3.27 and 4.06 seconds of the ride and got it at 4.50, because software drawing is slow. Repeat on a real card. It needs a screen or `xvfb-run` |

**Pictures looked at:** the menu pictures of all 32 arenas and all eight landscapes, the evening classes of Shanghai, New York, AlUla and Stockholm, the start and a gallop in the Flathead Valley, fence 4 of Burghley park, the start at Norfolk on Performance. The [contact sheets](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/game-012/arenas.jpg) show the [landscapes](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/game-012/landscapes.jpg) and the [evenings](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/game-012/evening.jpg) as well.

**Desktop:** a Linux package of an earlier commit (`9e8c1b2`, before the later arenas were merged) was built with Electron 45.8.2 and started twice under a virtual screen. It opened, saved a career, found it again after a restart, ran the first lesson and quit cleanly. The present build has not been packaged.

**Without a result:**

- Any graphics card. Any frame rate, memory or loading time on real hardware.
- Windows, macOS, Steam Deck, Steam library, overlay and cloud. A real controller. Sound through speakers in the desktop program.
- Firefox and Safari.

**Three faults were found by the last round of tests and mended.** The first page crashed after the arenas were merged, because its picture uses a course without a show ground. And "Three approaches" and the other studies on the Replays page lost their panel and their quarter speed when the venue had to be fetched first. On very wide, low screens such as 2560 × 1080 the first page lost its bottom line.

### Reproduce the checks

Use Node 24, npm, a C++17 compiler named g++ and Chromium. Set `CHROME` to the browser if it is not at `/usr/bin/chromium`.

```sh
npm ci
npm test
npm run build
node tools/audit.mjs
node tests/pack.mjs
node tools/quality.mjs      # ends with 1 while a finding of the art review is open
```

The browser checks need the packaged game on a server.

```sh
npx vite preview --port 4173 --strictPort &
export BASE=http://127.0.0.1:4173/
for t in delivery hub circuit-ui landscape-ui tour-ui career-ui stable-ui lesson startup live play freestyle; do node tests/$t.mjs || break; done
```

`landscape-ui` rides one minute through Burghley park by default. `LAND` chooses it by number (0 to 7), `RIDE` sets the time in milliseconds, `TIMEOUT` the patience for a slow machine. Without a graphics card these tests take hours, and a busy machine makes some of them fail: run one at a time.

`tests/still.config.mjs` builds the same game on a still picture. The page tests then run in ten minutes and say nothing about the picture.

```sh
node_modules/.bin/vite --port 5184 &
DEV=http://127.0.0.1:5184/ node tests/pages.mjs   # every page at four sizes, keyboard, controller, lesson, 40 rounds
GAME=dist node tests/shell.mjs                     # the packed game behind the files and saves of the desktop program
```

`tests/compatibility.mjs` needs Firefox and has not been run on this version.

## Map of the code

### From input to picture

1. `web/controls.ts` reads keys, controller and touch and makes eight numbers a step.
2. `web/run.ts` passes them to the simulation and records them. A replay is this list of inputs, played again.
3. `web/sim.ts` is the only border to the C++ code in `sim/ride.cpp`. It exposes a state of 128 numbers and a list of events (footfalls, take-off, rails, refusals). The most used: `s[1]`, `s[2]` place, `s[3]` heading, `s[4]` speed, `s[5]` the gait asked for, `s[6]` the gait the horse is in, `s[33]` height of the ground.
4. `web/scene.ts` draws one state. Nothing in the picture is ever written back to the simulation. That is what keeps replays and scores exact.
5. `web/app/` is the flow of pages and rides: `state.ts` holds what they share, `pages/` one file per page, `ride/` the live ride and its replay. `web/audio.ts` is the sound. [threads.md](threads.md) says how to add to any of it without touching the shared files.

**Coordinates.** Courses use metres (x, v). The world has +X right, +Y up and −Z ahead, so z = −v.

**Quality.** `cfg.quality` is 0 Auto, 1 Performance, 2 Balanced, 3 Cinematic. In the drawing code `low` means Performance.

### The interface

| Area | Where to look |
| --- | --- |
| Pages and flow | `web/app/pages/` builds every page as text and `web/style.css` lays it out. `web/focus.ts` moves the selection for arrow keys and controllers. |
| Aids | `web/controls.ts` holds keys, controller layouts, stick curve and touch. `web/glyph.ts` draws the key or button that the player is using. `web/haptics.ts` holds the vibration for each event. |
| Take-off | `web/stride.ts` works out the take-off point from the figures of the simulation. `web/spot.ts` draws the white mark, `web/marker.ts` the number over the next fence. `tests/stride.ts` compares them with real jumps. |
| Lesson | `content/lessons.ts` holds the four courses, `web/coach.ts` the sentences. |
| Career | `web/career.ts` holds the rules, `content/season-plan.ts` the calendar, `web/rivals.ts` the other riders, `web/contest.ts` classes and standings, `web/career-pages.ts` the pages. |
| Stable | `content/wardrobe.ts` lists everything that can be changed, with prices, and checks what a save holds. `web/wardrobe.ts` answers what a horse and rider wear now. `web/tackroom.ts` is the page, `web/stable-set.ts` the barn behind it. |
| Settings | `web/options.ts` is the list of every choice, its range and its one-sentence note. |
| After the ride | `web/director.ts` cuts the replay, `web/photo.ts` is the photo mode, `web/clip.ts` records the video. |
| Desktop | `desktop/` is the program for Steam, `web/disk.ts` mirrors the save to it, `web/awards.ts` names the achievements. |

`tests/still-view.ts` stands in for the 3D scene. With it `tests/pages.mjs` drives every page in seconds.

### The picture

| Area | Where to look |
| --- | --- |
| Horse | `public/horse/` holds one body of 128,000 triangles (18,274 on Performance), hair and tack, on 48 joints. `web/pair.ts` poses it from the simulation. `web/hide.ts` shades the coat from the colours in `content/coats.ts`, `web/eyes.ts` the eyes, `web/tail.ts` the tail. |
| Riders | `public/rider/` holds Elena, Marcus and Marta, about 222,000 triangles each, with simulated clothes. `web/rider.ts` shades skin, cloth and leather, `web/hair.ts` the hair and lashes. |
| Footing | `web/ground-scan.ts` blends scanned turf, sand and earth. `web/lawn.ts` and `web/sward.ts` place blades around the camera. `web/field-print.ts` presses the hoofprints. |
| Fences | `web/venue/fence.ts` (`obstacle`) builds the jumps of the ring, `web/wings.ts` their wings, `web/country-fence.ts` the fixed fences, `web/fence-dress.ts` what stands beside them in a landscape. |
| Arenas | `content/circuit.ts` lists the stops and their courses. `content/grounds.ts` describes the sides, footing and sky of each. `web/estate.ts` builds the town from the survey in `public/places/`. `web/tribunes.ts` and `web/perimeter.ts` build the stands, `web/monuments.ts` and `web/landmarks.ts` what is known about the place, `web/village.ts` and `web/fairs.ts` the show around the ring. |
| What a venue answers | `web/answer.ts`, `web/crowd.ts`, `web/celebrate.ts`, `web/jump-flags.ts`, `web/led-wall.ts` |
| Landscapes | `content/country.ts` lays the tracks and rivers. `web/wild.ts` puts everything together and `web/wild-lands.ts` holds the colours, sun and plants of each land (`biomes`). `web/wild-relief.ts` is the ground, `web/wild-ground.ts` its surface, `web/wild-water.ts` and `web/wild-falls.ts` the water, `web/forest.ts` and `web/near-trees.ts` the trees, `web/wild-life.ts` the animals, `web/wild-homes.ts` and `web/wild-houses.ts` the buildings, `web/wild-sound.ts` the sound. |
| Only what is seen | `web/cells.ts` draws walls, fences and houses in squares and hides those behind the lens or too far off. `web/flora.ts` does the same for each flower bed. This took Burghley park at fence 4 from 4.8 to 2.7 million triangles on Cinematic. |
| Sky and light | `web/photo-sky.ts` draws a photographed sky for each venue and measures its light. `web/daylit.ts` sets the sun, sky and exposure from it. `web/land.ts` raises the surveyed mountains. |
| Camera | `web/broadcast.ts`: contact shadow and bounced light, air, depth of field, frame gathering, shutter blur, lens glow, film response, grain. `web/crane.ts` is the opening shot. |

**Frame gathering.** Each frame shifts the camera by a fraction of a pixel. `settle` in `web/broadcast.ts` carries the last picture along and mixes in the new one. The horse and rider are drawn a second time at half size with their previous joints, which gives the exact motion of every limb. The history is dropped after a cut, a seek or a change of lens. It is off on software renderers, where the frames are too far apart.

**Short triangle lists.** The horse, tack, hair and riders carry a second list with a fifth of the triangles over the same vertices (`tools/assets/lite.mjs`, `web/lite.ts`). Shadows, reflections, frame gathering, distant shots and the Performance setting draw that one.

### Saves

| What | Where |
| --- | --- |
| Progress, career, last eight rides, wardrobe | IndexedDB `stride_athens`, store `progress` (`web/vault.ts`) |
| Settings | localStorage `athens-04` |
| Achievements | localStorage `last-stride-awards` |
| Desktop | the same three as `progress.json`, `settings.json` and `awards.json`, with three older copies each (`desktop/saves.mjs`) |

The names are old and stay, because players would lose their saves. `checked` in `web/vault.ts` refuses anything that does not fit. The career carries its own version inside `disk.career.state`.

## How to add things

**An arena.** Add the place with latitude, longitude and bearing to `tools/assets/places/sites.py`. Run `survey.py` there, `evening.ts` for the low sun, `resun.py` if the hour is to change, and `tools/assets/terrain/panorama.py` for the horizon. They write to `public/places/`, `public/land/` and `content/grounds.json`. The tops of the files name what each needs. Add the stop to `content/circuit.ts`, the sides and sky to `content/grounds.ts`, the show to `web/fairs.ts` and the shows of the season to `content/season-plan.ts`, **with its nation**. Then take the menu pictures. `tests/entries.ts`, `tests/career.ts` and `tests/venues.ts` say what is missing. An arena that needs its own stand gets a function in `web/tribunes.ts`.

**A landscape.** Add an entry to `lands` in `content/country.ts` with two hollows of the river, then one to `biomes` in `web/wild-lands.ts`, the horizon, the kinds of trees, the houses in `web/wild-homes.ts`, the props in `web/fence-dress.ts` and the voices in `web/wild-sound.ts`. `tests/landscapes.ts` checks courses, water, planting, the ground under both ends of the track and the birds.

**A coat, a saddle pad or a helmet.** One line in `content/wardrobe.ts` or `content/coats.ts`. The page and the prices follow from it.

**A model, picture or sound.** Put it under `public/` and name author, source and licence in `tools/credits.mjs` and [assets](assets.md). The build stops with "Missing credit" otherwise.

**A change to the riding.** Change `sim/ride.cpp`, raise `currentRevision` in `web/sim.ts`, keep the old behaviour for older revisions, then `npm run sim` and build the traces again as in [Build and test](building.md#the-simulation). Older replays must give the same result.

**A photograph of the game.** `tools/shoot/shoot.mjs` renders any venue, moment and camera without playing. The top of the file explains its options.

```sh
npm run dev &
node tools/shoot/shoot.mjs out "a@111:808:0"             # New York, tick 808, camera Follow
node tools/shoot/shoot.mjs out "b@203:600:0:at=4,14"     # Burghley park, 14 m before fence 4
LOW=1 node tools/shoot/shoot.mjs out "c@202:0:0"         # the start at Norfolk on Performance
```

Arenas 0 to 9 are sites 0 to 9, 10 is the dressage court and 11 the course in Attica. Later arenas are their number plus 90. The landscapes are 200 to 207: alps, jungle, shore, autumn, blossom, lavender, heather, bluegrass. Add `:evening` or `:night`. One picture takes one to three minutes on software. `tools/shoot/stable.mjs` does the same for the stable. The stills in `public/stable/`, `public/venues/` and `public/home-*.webp` come from these two.

## Release a version

1. Set the same version in `package.json`, `package-lock.json` and `desktop/package.json`. The desktop build refuses to pack when they differ.
2. Write what changed in [release.md](release.md).
3. `npm test`, `npm run build`, then the browser checks above on `dist/`.
4. Commit.
5. Merge to `main`.
6. For the desktop: `cd desktop && npm install && npm run build -- win32 linux`.

## Traps

- **A course without a circuit exists.** The picture behind the first page uses one. Code that reads `course.circuit!.site` crashed the first page in the last days before this release and no unit test noticed. Write `course.circuit?.site??0`, and open the first page in a real browser after every merge.
- **A test server must be restarted after a build.** `vite preview` remembers the list of files and answers 404 for the new names.
- **Some tests need another server.** `pages`, `home-layout` and `cadence` load source files and want the development server, the rest want the packaged game. `interruption` opens a real window.
- **Tests that ride need a quiet machine.** The game pauses itself when a frame takes more than three seconds.
- **Replays may have to wait for their venue.** `replay()` in `web/app/ride/replay.ts` returns a promise. Set up a study only after it.
- **`npm test` takes no notice of the picture.** A shader that does not compile passes it. Look at one still of each kind of place after a change to a shared material.
- **The ring is 90 by 120 metres everywhere.** All courses, stored rides and gardens depend on it.
- **Do not raise `low` pictures by accident.** `low` is Performance. Check both with `LOW=1` and without.
- **Pictures of the menu are stored files.** They do not follow a change to a venue until they are taken again.
- **The history holds 2.3 GB** of older pictures and measurements (`evidence/`) and every packed build (`dist/`). They left the current tree after 0.12.0. `git clone --depth 1` skips them. Links in the notes lead to the last commit that had them.

## What the numbers mean

- The 90 × 120 m grass arena, 40 × 80 m sand arena, 20 × 60 m dressage court and the 5,570 m course in Attica use separate local layouts. The landscapes use parts of the same rolling ground as that course.
- The packaged game is 158 MB, 132 MB compressed. Trees take 25 MB, riders 24, horses 18, surveys of places 16 and the landscapes 15.
- A Cinematic frame draws one to two million triangles in an arena and up to about four million in a landscape, with four samples per pixel before the camera passes.
- `node tools/quality.mjs` reports seven open groups: horse, feet, rider, tack, stadium, court and field. The findings are the developer's own. Only somebody else, on real hardware, can close them.
- The two private reference videos are not in Git. Times and observations are in the [reference ledger](reference-ledger.md).

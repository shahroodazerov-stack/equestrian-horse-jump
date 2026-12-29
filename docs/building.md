# Building and testing

## The game

Node 24 and npm are enough. The horse, the compiled simulation and every picture and sound are in `public/`.

    npm ci
    npm run dev                 # http://localhost:5173, reloads while you edit
    npm run build               # checks the types, writes dist/, lists every file with its hash
    npm run serve               # shows dist/ on http://localhost:3000

`dist/` is the whole release. It can be served from any folder of a web server. Keep `assets/` and `sound/` beside `index.html`. The game asks for WebGL 2 and WebAssembly. No account and no game server is needed.

The desktop program for Windows and Linux is built from `dist/`: see [Steam](steam.md#build).

## Tests

    npm test                    # rules, courses, career, saves and models, without a browser
    node tests/pages.mjs        # every page at four sizes, by keyboard, controller and touch
    node tests/play.mjs         # one round in the real picture

`npm test` also needs Bash and a C++17 compiler named g++. The browser tests need Playwright and Chromium and the development server in another terminal. They read `BASE` or `DEV` (address of the game, see the head of each file), `CHROME` (path of the browser), `OUT` (folder for pictures) and `TIMEOUT` (milliseconds). Without a graphics card a single one can take many minutes.

`tests/still-view.ts` stands in for the picture. The tests that use it (`pages`, `career-ui`, `shell`) run in a few minutes.

## The simulation

`sim/ride.cpp` moves the horse at 120 steps a second and decides ground contact, take-off, rails and refusals. It is compiled to `public/ride.wasm` with Emscripten 4.0.15. With `em++` on the path, or an SDK in `../emsdk`:

    npm run sim
    npm test
    npx tsx tests/accept.ts --traces
    npx tsx tests/line.ts --traces
    npx tsx tests/return.ts --fixture
    node tools/demo.mjs
    npm run build

`tools/compile.sh` holds the exact flags. `web/sim.ts` is the border between the two sides. `web/run.ts` records the inputs and restores snapshots. Build the traces again whenever inputs, movement or judging change. Recordings that would no longer play the same need a new revision. Rides of older revisions are still replayed: 5 to 21 by this module, older ones by `public/ride-v4.wasm`.

The ring and the country are ridden on 38. That is 37 with a rhythm of his own for every horse, behind `RIDE>37` in part 7 of `sim/world/horse.h`, built by `bash tools/compile-ride38.sh`. 37 is `sim/ride36.cpp` with the parts behind `#if RIDE>36`, built by `bash tools/compile-ride37.sh`: after a stumble or a slip the horse of the engine (`engine/horse`, through `sim/world/saves.h`) has to find his feet, and the ride waits for him or ends. The page draws him from the ride itself (`web/ride/footing.ts`, `web/horse/falls.ts`). `sim/ride36.cpp` has its numbers with their meaning in `sim/tuning.h`, the ground in `sim/going.h`, the body of the horse in `sim/world/horse.h`, that of the rider in `sim/world/rider.h`, the poles and what stands and lies under them in `engine/physics/fence/course.h`, reached through `sim/world/doors.h`. 36 itself is built by `bash tools/compile-ride36.sh`. Both are wrapped by `web/ride/core.ts`. `npx tsx tools/riding/table.ts` rides hundreds of rounds with four scripted riders and says who gets round clear at which height. `npx tsx tools/riding/story.ts good 140 1` tells one round fence by fence. `npx tsx tools/riding/physics/field.ts` does the same for the country, `npx tsx tools/riding/player.ts` for somebody at the keyboard who knows only the prompts of `web/ride/cue.ts`. `npx tsx tools/riding/turns.ts` rides one turn in ten ways, `npx tsx tools/riding/habits.ts` asks whether one key or one habit is enough to go clear, and `npx tsx tools/riding/tack.ts` what bit, stirrups, spurs and studs give and cost. The career and the championships ride the revision that their other riders were measured on (`measured` in `web/career/riding.ts`), the lessons `schoolVersion`, and a dressage test outside of them 29 (`web/riding-core.ts`, [dressage](dressage.md)).

**A riding that is in the main branch is finished.** Nobody changes its module or its numbers again, because every saved ride, ghost and shared challenge would play differently. `tests/old-rides.ts` knows their bytes and rides them. For the next change:

1. Copy the finished source with its `tuning.h`, `going.h` and the headers of `sim/world` that it reads to a folder of its own in `sim/old/`, and give the copy that goes on the next number, in the file name, in `sim_create`, in `sim_load_course` and in the check of the settings.
2. Add a line at the end of `cores` in `web/riding-core.ts` and raise `newest`.
3. Add the finished one to `later` in `tests/old-rides.ts`. `--print` gives the sums.

As long as a riding is not in the main branch, it may change as often as you like.

## Models and pictures

The scripts in [tools/assets](../tools/assets) made what is in `public/`. [How they were made](assets.md#how-they-were-made) names the builder of each folder and what it needs. `node tools/audit.mjs` reads every model and picture and checks geometry, skeletons and sizes.

## Watching the motion

With the development server running, open `http://localhost:5173/tests/lab.html`. Drag the timeline or play at full or quarter speed. Four trails follow the hooves, squares show load, and the grid is 0.5 m wide. **Joint measurements** isolates one side.

`node tests/rig.mjs`, `rigshots.mjs`, `bends.mjs` and `lab.mjs` check the same picture. The last one also needs FFmpeg. [The study of balance](balance.md) lists more.

## Review of a release

After a build, `node tools/quality.mjs` compares `dist/` with [the art inventory](art-review.json) and checks every hash. It returns an error for as long as a finding is open. That is on purpose and is not part of `npm test`.

A number is not an order. From 30 on a riding says more of itself in the state (`St.Fades`, `St.Together`, the gait he comes out of), but 31 is a dressage and has other things in those places. Whoever wants to know asks `tells(version)` in `content/ride-events.ts` and not `version>=30`. The drawing once took 31 for a jumping horse, and his back went up and down in the piaffe twice as far as on a real one.

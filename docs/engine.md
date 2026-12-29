# The engine

`engine/` is the game's own engine in C++20. It ships as WebAssembly inside the game and hands its results to Three.js, which draws. The same source is also built for Linux and Windows, for tests and tools, and gives the same bits everywhere.

    bash engine/build.sh            # this machine, with tests
    bash engine/build.sh wasm       # WebAssembly, tests in Node
    bash engine/build.sh all        # both and Windows, and whether their numbers are the same
    bash engine/build.sh checks     # also memory, undefined behaviour and data races
    BENCH=1 bash engine/build.sh    # and what it costs

It needs CMake, Ninja and Clang, for the web Emscripten 4.0.15 (`../emsdk`), for Windows `g++-mingw-w64-x86-64-posix` and, to run the tests there, Wine.

| Folder | What is in it |
| --- | --- |
| `anim/` | Hair and cloth of the horse and the rider: `tail` with its ropes and locks, `neck` with the reins that lie on it, `coat` moves the skirts and shoulders of the rider's coat, `crowd` poses the people near the camera |
| `soft/` | Cloth that hangs, folds and flutters by itself (`cloth`), and the air it does so in (`wind`). `tools/film.cpp` films flags in five winds: `node engine/out/wasm/eq_soft_film.js public/cloth/flags.bin`, and `web/flag-film.ts` plays them on the graphics card. `cord` is a strap or a rope with weight, and `reins` makes both reins and their loose end one such strap when the rider's hands are gone. `npx tsx tools/shoot/fall-clay.ts out.png '{"from":"side"}'` draws a falling pair in clay with hair and reins. |
| `fall/` | A rider who comes off: fifteen pieces with muscles (`person`). `web/people/ride-fall-weight.ts` says what he tries to do on his way down |
| `stage/` | What moves around the ring and is not the pair: waving flags, prints in the sand, the light around the rider, wings of a fence that rock after a blow |
| `horse/` | A horse with weight, muscles and balance, hung together at joints (`tree`), and a rider in the saddle: gaits, fences, falls and getting up. `treads` puts the soil of `physics/` under each hoof. `src/ahead` looks one stride ahead: which pushes and which places for the feet bring him where he should be. `src/spread` shares out what is to be pushed among hooves, knees, irons and hands, and none of them is counted on for more than it can give. Poles that he hits fly and hold him back as much as they weigh. `through` is what his legs go through: water carries him and holds him back, brush lets him through and its twigs give way, both by the size of the part that is in it. The rider has the flaps of a jumping saddle with a roll before the knee and behind it, and a hand in the mane when he is left behind. `saves` is what the riding asks after a stumble or a slip: does he find his feet? What he remembers from one tick to the next belongs into `Body`: the room he works in may be used by others in between. `landing` is what the page shows after a fence, in an arena or across country: beside the ride a body jumps such a fence unseen, waits just before the ground, comes down with the ride and gives him back to it after half a second to a second and a half. The ride asks nothing of it, so it may be helped: he is put straight before he is seen, and pulled along by a quarter of his weight at the most when he falls behind. It is told how heavy he is on his forehand, what poles have struck his legs and how much water he comes down in. Above 7.8 m/s he uses what he has learned for the gallop. `Landed.felt` says for each tick how high his trunk is and how hard each pair of feet pushes, for whatever follows him: camera, pad, sound. A leg that is stretched straight gives less, and nothing is planned that needs more than two and a half times what his muscles hold. `horse/tools/learn.cpp` finds the numbers of `habits.h` |
| `sound/` | Recordings that wait for their turn, packed: bit for bit, or with a loss that lies so many decibels below the sound |
| `bridge/` | What script needs of every module: memory, profiler, report |
| `world/` | Entities and their components, in blocks by kind |
| `frame/` | Fixed steps, who may work at the same time, snapshots, going back, the journal of a ride |
| `core/` | Numbers, vectors, four at once, memory, lists, jobs, profiler, reading and writing of state, tests |

**A new module** is a folder with a `module.cmake`: `eq_module(physics DEPENDS core)`. Its `*.cpp` and `src/*.cpp` become the library, `tests/*.cpp` its tests, each file in `bench/` and `tools/` a program, and `web/*.cpp` goes into `engine.wasm`.

## In the game

`bash tools/compile-engine.sh` writes `public/engine.wasm`, one file with every module. After a merge it belongs to one side only: build it again (`node tools/built.mjs` says when). `web/engine/engine.ts` loads it with the first page. A module puts the functions for script into `<module>/web/*.cpp` with `EQ_EXPORT` and adds them in a file of its own beside the loader:

    declare module './engine'{interface Exports{eq_tail_step(tail:number,dt:number):void}}

The engine comes twice. `public/engine.wasm` runs on one core in every browser. `public/engine-threads.js` with its `.wasm` works on up to six more. It is taken where the page may share memory between threads: in the desktop program (`alone` in `desktop/files.mjs`), and wherever the server sends the two headers that `vite.config` names. `bash tools/compile-engine.sh` builds both. `?engine=1` keeps everything on one core.

What takes more than a tenth of a millisecond should not hold up script. A function of a module takes an `Errand` as its last argument, begins the work with `errand->begin([=]{ ... })` and returns. In script: `const errand=e.errand()`, `x.eq_wave(..., errand.at);errand.begun()`, and `errand.end()` before anybody reads what comes out. `lend(attribute,block,from,count,errand)` gives an attribute of three.js the numbers in a block and waits for them only when the picture is sent to the graphics card. `web/engine/stage.ts` with the flags is the shortest example. On one core the work is done when it is begun, and nothing else changes.

Memory that both sides use is a `Block`: `const b=engine()!.alloc(4096,'anim'); b.f32[0]=1`. Ask for `b.f32` each time, because the array dies when the memory grows. `?engine=off` in the address keeps the older ways, so `engine()` may be nothing, and whoever calls it needs the older way as well until that is taken out.

Something that lives long and draws straight from the engine's memory, such as a tail, goes through `engine.keep(object, end)`. Its `look()` takes the arrays, once at the start and again whenever the memory has grown, and puts them into the attributes of three.js. `end` gives the memory back after script has let go of the object. `web/engine/tail.ts` is an example.

Work that comes seldom but in the picture where something happens belongs here too, even if script is fast enough once it is warm. A browser runs script slowly until it has seen it a few times, and the first knocked pole is no time for that. The engine is compiled before the game begins.

**Looking while it runs.** F3 shows in a corner how fast the pictures come, what script and the graphics card take, and the parts of the engine by their `EQ_PROFILE` names. The speed test (`?speed`, one click with `tools/speed/`) puts the same into its report.

**Nothing for the first time during a ride.** A shader, a sound or a table that is made when it is first wanted holds the picture just when something happens. What a place needs is made behind the loading screen. Whoever fetches people or things that come later in the ride tells `awaited(promise)` (`web/view/awaited.ts`), and the shaders of the place are made when they are there. The hall of an echo is split before the ride too (`readyEcho` in `web/reflections.ts`), and the desktop program clears up what loading left (`web/app/tidy.ts`). Two programs look for what was forgotten:

    node tools/cost-late.mjs Burghley          rides, and names every shader that came after the first stride
    node tools/cost-script.mjs Burghley        which functions the slow pictures have more than their share of
    node tools/cost-ab.mjs ../before . Paris      two copies of the game in turns, because a machine changes its pace
    node tools/cost-even.mjs Paris             whether the ride goes as far in each picture as the display takes for it

**Little asked, little sent.** `web/view/batch-lists.ts` takes the place of the part of three.js that finds what a batch shows: it keeps the sphere round each part until the part moves, and gives each lens a list of its own that goes to the card only when it has changed. A part is moved with `setMatrixAt`, never by writing into its texture. What only throws a shadow is told so with `shadowOnly(mesh)` (`web/view/shadow-only.ts`) and is then no part of the picture at all. The grass (`Ahead` in `web/nature/grass-tufts.ts`) is chosen for a lens that sees a little more, and again only when the camera looks past that.

### Memory of a place

- **What stands still is on the card alone.** Eight seconds after a place stands, its shapes let go of their numbers (`web/view/let-go.ts`), a few in each picture. Whoever asks for them later still gets them: they are read back from the card, which takes a moment, and that shape then keeps them. A shape that will be read during a ride says so with `geometry.userData.held=true`. Work on another core that still reads shapes adds itself to `readers`.
- **Equal corners are held once.** What is carved in script writes three corners for every triangle. `joinPlace` and `joinAlike` (`web/view/corners.ts`) make a list of triangles out of that before it goes to the card. The picture is the same to the bit. They only touch shapes with `matter` that nobody writes to again: a shape that is written again asks for `T.DynamicDrawUsage`.
- **The place that is left goes.** A function given to something that outlives the place (the horse's shape, the sound, a list of a module) is written in a module function of its own. Written in the middle of the place's own code it remembers all of that code's variables, and the whole place with them. A list of a module that has to know a place knows it through a `WeakRef`, and no function lies beside that in the list: functions that are made in one place share all their variables. What the old place has on the card goes before the new one is sent (`clean` in `web/view/let-go.ts`).
- **`node tools/cost-memory.mjs Burghley Paris --last`** rides both and says who holds what is left. Whatever belongs to Burghley then is a leak. `--short` gives the totals for each place in turn; `held by the card alone` and `read back` tell whether the first rule holds.

## When it fails

A fault stops the code of the engine for good. `web/app/mend.ts` then gives it up, pauses the ride, builds the place once more with the older ways and lets the player ride on; in a menu it loads the page again. Whoever still holds the engine gets nought from every function, and memory it wrote can be read. That is why each way of the engine keeps its older way beside it. Cores that have not begun after eight seconds are not waited for: then the engine works on one.

## When two branches meet
`public/engine*.wasm`, `public/engine-threads.js` and `sim/built.json` are made from the sources. If they clash in a merge, take either side and run `bash tools/compile-engine.sh`.

## Rules

1. No exceptions, no RTTI. In code that runs in a step or a picture nothing of the standard library that takes memory.
2. Metres, kilograms, seconds, radians. Right-handed, +Y up, forward is -Z.
3. **The same bits everywhere** for everything that a replay plays again: `+ - * /`, `sqrt` and the functions of `core/scalar.h`. Never those of `<cmath>`. No fused multiply-add, no fast-math. Sums in a fixed order, never by the number of threads.
4. Arguments of a function are worked out in an order that each compiler chooses. `f(r.unit(), r.unit())` with a random row gives other numbers on Windows. In braces the order is fixed.
5. What lies in a snapshot is plain data without pointers: `Handle`, `Offset`, indices.
6. `SAME_BITS("name", hash)` in a test compares a number between the builds.

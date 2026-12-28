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
| `anim/` | Hair and cloth of the horse and the rider: `locks` lays the tail lock by lock, `coat` moves the skirts and shoulders of the rider's coat |
| `bridge/` | What script needs of every module: memory, profiler, report |
| `core/` | Numbers, vectors, four at once, memory, lists, jobs, profiler, reading and writing of state, tests |

**A new module** is a folder with a `module.cmake`: `eq_module(physics DEPENDS core)`. Its `*.cpp` and `src/*.cpp` become the library, `tests/*.cpp` its tests, each file in `bench/` and `tools/` a program, and `web/*.cpp` goes into `engine.wasm`.

## In the game

`bash tools/compile-engine.sh` writes `public/engine.wasm`, one file with every module. After a merge it belongs to one side only: build it again (`node tools/built.mjs` says when). `web/engine/engine.ts` loads it with the first page. A module puts the functions for script into `<module>/web/*.cpp` with `EQ_EXPORT` and adds them in a file of its own beside the loader:

    declare module './engine'{interface Exports{eq_tail_step(tail:number,dt:number):void}}

Memory that both sides use is a `Block`: `const b=engine()!.alloc(4096,'anim'); b.f32[0]=1`. Ask for `b.f32` each time, because the array dies when the memory grows. `?engine=off` in the address keeps the older ways, so `engine()` may be nothing, and whoever calls it needs the older way as well until that is taken out.

Something that lives long and draws straight from the engine's memory, such as a tail, goes through `engine.keep(object, end)`. Its `look()` takes the arrays, once at the start and again whenever the memory has grown, and puts them into the attributes of three.js. `end` gives the memory back after script has let go of the object. `web/engine/tail-locks.ts` is an example.

## Rules

1. No exceptions, no RTTI. In code that runs in a step or a picture nothing of the standard library that takes memory.
2. Metres, kilograms, seconds, radians. Right-handed, +Y up, forward is -Z.
3. **The same bits everywhere** for everything that a replay plays again: `+ - * /`, `sqrt` and the functions of `core/scalar.h`. Never those of `<cmath>`. No fused multiply-add, no fast-math. Sums in a fixed order, never by the number of threads.
4. Arguments of a function are worked out in an order that each compiler chooses. `f(r.unit(), r.unit())` with a random row gives other numbers on Windows. In braces the order is fixed.
5. What lies in a snapshot is plain data without pointers: `Handle`, `Offset`, indices.
6. `SAME_BITS("name", hash)` in a test compares a number between the builds.

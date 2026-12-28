# Working side by side

Twenty-five threads build this game at the same time. That works as long as each stays in its own files. This page says where new things go, so that nobody has to change a file that somebody else owns. Who owns which file stands in `/mnt/project-files/audit/file-owners.md`.

## A department's folder

Put new code in `web/<department>/`, for example `web/yard/`. A file `web/<department>/feature.ts` is loaded by itself when the game starts. In it a department says what it adds:

```ts
import {on} from '../app/actions'        // what a press does
import {onScreen} from '../app/screens'  // a page
import {onRide} from '../app/ride/listen' // what happens in a ride
import {onVenue} from '../venue/parts'   // something that stands in a venue
import {onLoad} from '../view/load'      // models and pictures needed before the first frame
import {Happens} from '../../content/ride-events'

on('feed*', n => feed(n))                // answers data-act="feed0", "feed1" …
onScreen('yard', {open: showYard, frame: drawYard})
onRide({event: (e, run, live) => { if (live && e.type === Happens.RiderFall) … }})
onVenue('foal', ({scene, course, low, rich}) => ({update(state, camera) { … }, dispose() { … }}))
onLoad(() => loadFoal())
```

Two answers to one press, two pages of one name or two parts of one name stop the game with a message at the start, so a clash shows at once.

## Who works where

| Thread | Its folders for new code and tests |
| --- | --- |
| Riding, Physics | `web/ride/`, `web/physics/`, `tests/riding/`, `tests/physics/` |
| Courses | `content/` plans, `tests/courses/` |
| Keyboard and controller feel | `web/ride/body.ts`, `web/haptics.ts`, `tests/controls/` |
| Horse, canter and turns, jump and landing | `web/horse/`, `web/gait/`, `web/jump/`, and `tests/` of the same names |
| Riders, faces, clothes and tack | `web/people/`, `web/faces/`, `web/costume/`, and `tests/` of the same names |
| Crowd | `web/crowd.ts`, `web/people/crowd-*`, `tests/people/crowd-*` |
| Light and lens, performance | `web/light/`, `web/view/`, `tools/speed/`, `tests/light/`, `tests/speed/` |
| Arenas | `web/arena/`, `web/venue/`, `tests/arenas/` |
| Countryside, trees and ground | `web/nature/`, `tests/nature/` |
| Yard, Career | `web/yard/`, `web/career/`, and `tests/` of the same names |
| Sound, television | `web/sound/`, `web/show/`, and `tests/` of the same names |
| Interface | `web/app/`, `web/interface/`, `content/text/`, `tests/interface/` |
| Pull requests, merging, bugs, jury | `.github/`, `tools/tests.mjs`, no game files of their own |

## Handing in

GitHub gives this repository about eight machines at a time, and one pull request takes six. So they check the joins and not every piece.

1. **A pull request is a draft and stays one, also when it is finished.** Push to it as often as you like. A draft takes no machines.
2. **Its owner checks it:** take in `main`, run `npx tsc`, `npx vite build` and `node tools/tests.mjs <word>` for the parts that changed. A worker (`new Worker`) cannot load `content/text`, and only the build shows that.
3. **Then write "Ready for the join" and the commit into the pull request** and go on with the next piece. Nobody waits for a merge.
4. The thread "Get pull requests merge-ready" joins the finished ones every few hours, solves small clashes, runs everything and hands the join to the merge thread. If a clash needs to know what was meant, it asks the owner. It also looks at every red check.
5. A repair that must go in alone is marked ready for review. Then the eight checks (six parts of the tests, every page, the packed game) run on it.
6. **Small and often.** One thing the player sees for each pull request. Two days of work in one clashes with everybody.
7. **Numbers of others are read, not copied.** The edge of a ring is `floorOf(course)`, the names of the joints are in the horse. A copied number is the clash of tomorrow.
8. A test must not hang on one lucky ride. The test riders ride differently after every change of the riding, so ask for something that several rounds together must show.

## What is shared

| What | Where | Who writes |
| --- | --- | --- |
| The horse: traits, genes, training, trust, health | `content/horse.ts` | The yard. Everybody else reads. `recordFor(state, horse)` in `web/career.ts` always gives a complete one |
| Everything that happens in a ride, its report, the assists and the state from 128 on | `content/ride-events.ts` | Riding |
| Which simulation plays which ride | `web/riding-core.ts` | Riding |
| What the pages share while the game runs | `app` in `web/app/state.ts` | Interface. Keep your own state in your own files |
| The save | `web/vault.ts`, `web/career.ts` | Interface and Career |

Two slots in the save belong to the yard: `life` in each horse record and `yard` in the career. A slot is a plain object with a version, `{v: 1, …}`. Give one to each thing that has to be kept, and read it as if it could be missing.

## Rules

1. **Module top level only registers.** The files of `web/app/` import each other in circles. So code that runs while a file loads may call `on`, `onScreen`, `onRide`, `onVenue` and `onLoad`, and nothing else from there. Anything more goes into a function.
2. **A finished simulation is never changed.** `sim/ride.cpp` and `public/ride.wasm` play every ride up to revision 21. `tests/old-rides.ts` knows their bytes. A new riding is a new file and a new line in `cores`.
3. **Numbers and names that a save holds never change their meaning.** Add at the end.
4. **Damage costs the damaged part, not the save.** Check what you read back and drop what does not fit.
5. **What an onVenue part builds, it also clears away** in `dispose`.
6. **Every word a player reads goes through `tr`, `counted` or `say`.** See [text.md](text.md).
7. **No packed game, pictures of a comparison or films in the repository.** `dist/` and `evidence/` are ignored. Pictures for a review go to the pull request.

## Models from outside

A GLB from the net is mostly ten times too heavy: millions of triangles, pictures of 4096 points that take 85 MB each on the card, a dozen draws. One command makes it fit:

    node tools/assets/bring.mjs ~/chair.glb arena/chair --by="Who made it" --from=https://… --licence="CC0" --height=0.9

It becomes `public/models/arena/chair.glb`, with three shapes for near, middle and far on the same corners, and the credits are written along the way. It says what the model costs before and after. A licence that forbids sale or changes (NC, ND, editorial) is refused.

```ts
import {model,standing} from '../view/models'
const chair = await model('arena/chair')                       // before the place is built, see travel.ts and ring-files.ts
scene.add(standing(chair, [{x: 48, z: 3, turn: 1.2}, …]))      // one draw for each material and shape in use, no work in a picture
```

1. `--triangles` is for the nearest shape: 20,000 for something at the ring, 3,000 for what stands behind the stands, 60,000 for the one building everybody looks at. Everything in a place together has 1.2 million.
2. `--picture=2048` only for a large front that the camera comes close to. 512 for small things.
3. Look at it: `npm run dev`, then `/tests/studies/models.html?arena/chair` shows the three shapes side by side.
4. Do not commit the original. Say in the pull request where it came from.

## Pictures from files

A WebP is small on the disk and takes four bytes a pixel on the graphics card. A compressed file (KTX2) takes one, and the card reads it as it is. So every picture that goes onto something in the world is loaded with one function:

```ts
import {picture} from '../view/textures'
const t = await picture('yard/boards', {srgb: true, repeat: true})   // public/yard/boards.ktx2, or .webp if there is none
```

1. `srgb` for colour, left out for normals, masks and slopes. `repeat` for a tile. `layers: 12` for a sheet of squares, four in a row, that becomes a texture array. `up: false` where you would set `flipY=false`. `near: true` if no preset may halve it. `side: 4096` if no preset needs more than that, `least: 2048` if none may have less. `share: true` for a small picture with many layers, so that Performance has it half as wide.
2. Paint and save the WebP as before. It stays the master in `public/` and in Git. Both sides of it must be multiples of four.
3. Add one line to `tools/assets/compress-sets.mjs`, then run `node tools/assets/compress.mjs yard/`. Commit the `.ktx2` and `web/view/packed.ts` with it. Do it once, when the picture is finished: each version stays in Git for good.
4. `how: 'small'` (as small as the WebP, 33 to 36 dB) for tiles and for all that is seen from afar. Without it (48 dB, three times the size) for skin, hair, faces and smooth relief. `--check` prints the loss.
5. Change the WebP and `tests/light/pictures.test.ts` fails until the command has run again. The packed game ships only the KTX2, so a picture that you also read with a canvas needs `also: 1`.
6. A picture painted in a canvas is compressed while the place is built if both of its sides are multiples of four and at least 256, and if it stands to be shrunk without a loss that one sees ([Pictures on the card](engine.md#loading-and-files-stream)). A canvas of 1950 by 2100 takes 22 MB, one of 1952 by 2100 takes 5. Keep it at 1024, and at 512 if nobody comes near. Eight bits, no half floats. What is painted again during a ride is not compressed, so keep that small.
7. `node tools/cost.mjs Rome --textures` lists the largest on the card and who made them. `node tools/cost-hitches.mjs Rome` lists what still comes after the loading screen.
8. A material or a mesh that is made during a ride compiles its shader in the ride. Make it with the venue and leave it at `count=0` or `visible=false`: then it is ready (`web/view/warm.ts`).

## New files that ship

A model or picture in `public/` needs its author and licence. Write `tools/credits/<department>.mjs`:

```js
export default id => id.startsWith('yard/') ? {author: '…', source: '…', rights: 'CC0 1.0', modification: '…'} : undefined
```

## Checks

A new test goes to `tests/<department>/<name>.test.ts`. It is found by itself.

| Command | What it does |
| --- | --- |
| `npm test` | Types and all tests, several at a time |
| `PASSED=/tmp/passed npm test` | The same, and from the second time on only the tests for which a file they read has changed |
| `node tools/tests.mjs yard` | Only tests with that word in the name. What has passed and reads nothing that has changed since is left out, `ALL=1` runs it again |
| `CHROME=… node tools/pages.mjs` | Every page by keyboard, controller and touch, on a still picture |
| `npm run build`, then `CHROME=… node tests/start.mjs /tmp/pictures` | The packed game opens and a round begins, without a graphics card |
| `npm run build`, then `node tools/speed/pack.mjs speed-test.zip` | The speed test for a computer with a graphics card: one click, about ten minutes, and a report as a text file. In a browser it is the page `?speed` |

`CHROME` is the path of a Chrome or Chromium. The first, the pages and the packed game run on every pull request that is no draft, and after every merge. There a test is left out if nothing it reads has changed since it last passed on the same pull request or on `main`: `tools/touched.mjs` notes what a test reads, `tools/passed.mjs` compares. A test that starts another program always runs, and once a night all of them do.

## Where the old big files went

- `web/main.ts`: `web/app/`. `state` shared values, `flow` going from page to page, `loop` one picture after another, `input` keys and pad, `apply` settings, `preview` the arena behind the menus, `offline` the copy for later, `events` the listeners of the page, `boot` the start. `pages/` one file per page, `ride/` the live ride, its display and the replay.
- `web/venue.ts`: `web/venue/`. `fence`, `ring`, `stands`, `surroundings`, `ground`, `soil`, `heaven`, `illumination`, `light`, `shade`, and `kit` for what they share. `venue.ts` puts them together.
- `web/scene.ts`: the cameras are `web/view/cameras.ts`, the rival is `web/view/ghost.ts`, the models are loaded in `web/view/load.ts`. `scene.ts` draws one state.

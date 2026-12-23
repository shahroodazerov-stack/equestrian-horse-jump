# Working side by side

Ten departments build this game at the same time. That works as long as each stays in its own files. This page says where new things go, so that nobody has to change a file that somebody else owns.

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
| `node tools/tests.mjs yard` | Only tests with that word in the name |
| `CHROME=… node tools/pages.mjs` | Every page by keyboard, controller and touch, on a still picture |
| `npm run build`, then `CHROME=… node tests/start.mjs /tmp/pictures` | The packed game opens and a round begins, without a graphics card |
| `npm run build`, then `node tools/speed/pack.mjs speed-test.zip` | The speed test for a computer with a graphics card: one click, about ten minutes, and a report as a text file. In a browser it is the page `?speed` |

`CHROME` is the path of a Chrome or Chromium. The first, third and fourth run on every pull request and after every merge.

## Where the old big files went

- `web/main.ts`: `web/app/`. `state` shared values, `flow` going from page to page, `loop` one picture after another, `input` keys and pad, `apply` settings, `preview` the arena behind the menus, `offline` the copy for later, `events` the listeners of the page, `boot` the start. `pages/` one file per page, `ride/` the live ride, its display and the replay.
- `web/venue.ts`: `web/venue/`. `fence`, `ring`, `stands`, `surroundings`, `ground`, `soil`, `heaven`, `illumination`, `light`, `shade`, and `kit` for what they share. `venue.ts` puts them together.
- `web/scene.ts`: the cameras are `web/view/cameras.ts`, the rival is `web/view/ghost.ts`, the models are loaded in `web/view/load.ts`. `scene.ts` draws one state.

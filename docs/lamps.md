# Many lamps in one place

A hall, a night class or a lit front may have as many lamps as hang there. They are set up once, while the place is built:

```ts
import {lampRig} from '../engine/render/lamps'

const rig=lampRig(sc,[
 {at:[-20,15,-30],aim:[-14,0,-24],power:900,beam:40,kelvin:5600},
 {at:[0,4,-60],tube:[12,0,0],power:60,kelvin:3000},   // a row of light 24 m long
],{ground:3.4})
```

Every lit material of the place takes them by itself: sand, turf, fences, stands, horse, rider, everything that is a `MeshStandardMaterial`, `MeshPhysicalMaterial` or `MeshLambertMaterial`. A `ShaderMaterial` does not, nor does a `MeshBasicMaterial`.

| Field | Meaning | If left out |
| --- | --- | --- |
| `at` | place in metres, y up | |
| `aim` | the point it looks at | shines all round |
| `power` | candela in the middle of the beam. With `ground` only the share against the other lamps counts | 1000 |
| `beam`, `field` | degrees from edge to edge: where half of the light is left, and where it ends | 40, 1.7 times the beam |
| `spill` | share that leaves it outside of the beam | .02 |
| `kelvin` or `tint` | white of the lamp (5600 is white, as for television), or linear red, green, blue | 5600 |
| `size` | metres across the glass. A large one has a wide, soft gloss | .4 |
| `tube` | from its middle to its end, for rows and tubes | a round lamp |
| `reach` | metres after which it is gone | 120 |
| `soft` | never worked out by itself. For hundreds of small ones along a balcony | false |

`ground` is the light on level ground as a mean over the ring, counted like the strength of a sun of three.js straight above. The final in Geneva has about 4 to 6 in all. `box` is the part of the place where lamps are told apart, 96 by 132 metres and 16 high; make it larger if the stands are deep.

`rig.level=.3` takes the house lights down. `rig.move(0,{at,aim,power,beam})` is a lamp that moves in every picture, such as a follow spot. There are four of them, and their power is always in candela.

## What one has to know

- **They throw no sharp shadow.** Keep one or two directional lights with a map for the shadow under the horse, as `web/light/nightfall.ts` does, and take off there what the rig gives. About half and half looks right.
- Roofs, balconies, walls and the cube over the ring shade them, softly, over about eight metres. That is worked out by itself once the place is built (`rig.shade`), from every large solid mesh in the scene. The light asked for with `ground` stays what it is on the ring.
- The card works out at most eight at a point. All others are one soft light there. In an even rig, where more than eight equally strong lamps cross, the pools on the sand run into each other. For pools that one can see, use fewer or narrower beams.
- A place with lamps has its own version of every lit shader. Nothing is added to a place without them, but the horse is compiled once more for the first place that has some.
- The fitting that one sees is not part of it. Draw it, and make it shine.

How it works: `engine/render/lamps.h`. `node tests/render/lamps.test.mjs` compares the card with the C++, `ONLY=render bash engine/build.sh` the C++ with asking every lamp.

# The drawing side of the engine

Three.js draws the game. The engine works beside it: it decides what has to be drawn and how fine, prepares light, and
takes work off the main thread. Whoever builds a place has to know very little of this.

## What happens by itself

* **Detail.** Build meshes as fine as they look good from near. When a place stands, a second core cuts every still, solid mesh
  above 4,000 triangles into pieces of about a hundred, in all sizes. Each picture then draws the pieces that lie before the lens,
  each as coarse as an error of .7 of a point allows. The horse, the rider and the tack get the same, as a whole. Materials, corners and
  draw calls stay as they are. `web/engine/render/pieces.ts`, `engine/render/pieces.h`.
* **Shade of the lamps.** What hangs in `lampRig` is shaded by everything large and solid in the scene. `web/engine/render/things.ts`, `engine/render/rays.h`.
* **Light that all share.** Camera, sun, shadow matrices, sky and the light of the place lie in buffers and are sent once a picture.
* **The settings of Auto.** See below.

## What to look out for

* A mesh whose corners are written during a ride has to say so: `setUsage(T.DynamicDrawUsage)` before the place is finished. It is then drawn whole.
* `mesh.userData.whole=true` keeps a mesh from being cut up.
* One big mesh is better than many small ones now. The parts behind the lens cost nothing any more.
* Leaves are recognised by an attribute `leaf` or by `alphaTest`. Of a leaf mesh nothing vanishes with distance.
* A window or anything else `transparent` is drawn whole, because its order counts.

## The changed lines of three.js

`tools/three/patch.ts` replaces some lines of three.js while the game is built or served. The package stays as it is. If a new
version of three.js has other lines there, the build stops and says which. A block of numbers of our own for many shaders:
`web/engine/render/block.ts`, with an example in `web/light/bounce.ts`; its name goes into `others_` in `tools/three/shared.js`.

## Auto

`web/view/fit.ts` holds ten pictures, from more than Cinematic down to Performance, in the order in which an eye misses things. The strength of a
computer comes from the name of its card, from a quarter of a second of measuring at the first start (`web/view/probe.ts`), and from then on
from the rides. The best picture that fits is taken, and what is left goes into points. It changes only between two places, or after the third
slow ride in the same one. During a ride only the number of points gives way (`web/budget.ts`). A quality that the player chose is never touched.

Each picture also limits how often one point may read a texture along the slant (`slant` in `web/view/rows.ts`, applied by
`web/engine/render/slant.ts`): eight times in the three richest, four from there on, two in Performance. In software the step from eight to
four took 13% off the scene in Paris, 7% in Geneva and 2% in Burghley. A texture still names what it wants, and the limit reaches those that
are on the card already without sending them again.

The work of each picture is an estimate. No graphics card was at hand when it was written. One ride corrects it for the computer it runs on, but the
order of the steps and the estimate should be looked at with the speed test (`web/speed`) on real machines.

## Tests

    ONLY=render bash engine/build.sh            the C++
    node tools/tests.mjs tests/render tests/speed

## Shadow maps hold depth and nothing else

Three.js draws a shadow map twice in one go: the depth that the card needs anyway, and the same depth again, packed into a
colour, which is what its shaders read. `tools/three/patch.ts` leaves the colour out and lets the shaders read the depth.
The filters are the same (`shadowDepth` in the shader text), so the edges are too. Paris on Cinematic holds 113 MB less, and
for every point of a shadow the card writes four bytes and not eight. `depthSheet` in `web/sun-shadow.ts` makes such a map.

Two still have their colour: a lamp that shines to all sides, whose map holds a distance, and the small map of the software
renderer (`web/daylight.ts`), which lets the card compare. Its shaders say `PACKED_SHADOW`.

## Light that comes back

A white roof over grass is lit by the grass. `engine/render/bounced.h` works that out for a whole place: rays from some seventy thousand
points find the walls, the sand, the sky and what the lamps do to each of them, four times one after the other, so that light which has
been thrown back twice counts as well. What is kept per point is how much light arrives in each colour and from which side, as a share
of what the ring gets. In the middle of the ring that is one: the light of every place was set there by eye, and this does not
touch it. `web/light/nooks.ts` puts it on walls, stands, fences and public. A surface reads the block three times and nothing else, and the ring itself does not read it.

It is worked out on a second core while the place is being built, again when the lights change for a prize-giving, and only for pictures that
draw nooks at all. Until the answer is there, a count of the open sky takes its place.

So nobody needs to darken a stand under its roof by hand, or put a lamp there to make up for sand that is bright. Whoever adds a wall
gives it its real colour, and its light is on the seats beside it. A material whose shader mixes its paint says what comes
out in `userData.gives`, as red, green and blue; without that, pure white counts as grey. The points stand 2.4 metres apart: a niche smaller than that needs its own dark paint.

`tests/render/bounced.test.ts` holds a covered stand and a red wall. The C++ tests compare closed rooms and deep floors with their exact answers.

## What stands still

`web/engine/render/still.ts` takes the place of three functions of three.js, which put every matrix and every sphere for the frustum
together anew in each picture. Now that happens only for what has moved, or hangs on something that has. There is nothing to announce. A matrix
that is written by hand needs `matrixAutoUpdate=false`, as three.js always asked for. `tests/render/still.test.ts` puts two forests of
objects through four hundred pictures and compares every number.

## The ground comes last

`web/engine/render/order.ts`, set in `web/render.ts`.

Three.js draws solid things in the order in which their materials were made. The ground is made first, so its shader, the
dearest in the picture, ran for every point of the ground, also for all those that stand, fences, horse and grass covered a
moment later. Now the ground (`Competition surface`, `Countryside`) comes after everything solid. The card compares depths
before it runs a shader, so what is hidden costs almost nothing.

`Surrounding ground` runs on beneath the ring and comes right after it. Drawn before the ring it cost three times as much in
Aachen, more than the rest had saved.

Three things keep their place around it:

- What has a `renderOrder` below 0 or from 19 up stays where it is. The sky has 20 and comes after the ground.
- What leaves no depth behind (marks, prints, pools of light) is drawn after the ground, in its old order. Before it, the
  ground would cover it.
- Everything else keeps the order of Three.js. Sorting all of it from near to far saved only 8% more in software, and changes
  the shader far more often, which the processor pays for.

Anything new that lies flat on the ground and is solid needs either `polygonOffset` or a little height, as before: it can no
longer count on being drawn later.

## Reading only what counts

In open country the ground takes up to half of the time of the scene, and most of that is reading its scans: each read looks up
to eight times along the slant (`anisotropy`), in colour and in slope. `turf` in `web/wild-ground.ts` lays two sizes of the scan
over each other, but from about six metres on only the second counts, and right beside the lens only the first. The one that
counts nothing is no longer read. In software that is 28% less for the ground in a meadow and about 10% less at a wood's edge,
and of two million values in the picture two differ, by the last bit.

`textureGrad` may stand inside an `if`, `texture` may not: outside of it the card no longer knows how large a point is.
What was tried and left out: skipping patterns that are finer than a point of the picture. They cost next to nothing.

The material of stands, roofs and stairs (`web/arena/surfaces.ts`) read its scans seven times for every point. Rain runs only
down what stands and dirt lies only on what is level, so those three are read there only. Stains metres wide use `stain_`, one
soft reading instead of up to eight along the slant. In Paris the stands take 65 instead of 150 ms in software, and the picture
differs from the old one no more than the old one from itself.

## The floor of a sand ring
`engine/render/floor.h`, `web/engine/render/floor.ts`. The ring is a net of forty-centimetre squares, because
hooves take squares out of it and pressed sand is laid in. That net stays what footing.ts and everybody else work
with. What the card gets is another list: squares taken together, up to sixteen by sixteen, wherever no hole is and
the shade on the corners runs straight. A large square is a fan round its middle, and its rim takes in every corner
that a smaller neighbour uses, so no crack can open. What lies behind the lens is left out, with three metres to
spare, so that a lens that turns gets a new list in one picture of twenty.

| start of a round, 960×540, software renderer | before | after |
|---|---|---|
| Paris, triangles of the floor before the lens | 46,640 | 11,057 (limit .004) |
| Paris, painting the floor alone, Cinematic | 177 ms | 96 ms |
| Paris, painting the floor alone, Performance | 44 ms | 31 ms |
| Geneva, triangles | 46,380 | 22,342 |
| choosing while the lens turns | .29 to .48 ms | .03 to .05 ms |

Painting gets shorter too, because a card works in squares of four points and does those on the edge of a triangle
twice. The floor has the dearest shader of the picture, and at the far end its triangles were a few points wide.
Geneva gains less: its lamps draw pools with sharp rims on the sand. The shade may be off by .008 (`floorView.wrong`).
No graphics card was at hand for these numbers.

## The detail of a place stays on the disk
`web/engine/render/disk.ts`. Cutting the 57 heavy shapes of Paris into pieces takes the other core about seventeen
seconds, and until it is through they are drawn in full. The answers are kept in the private folder of the site
(`detail/`), one file for each question, under a key of everything the answer depends on: all numbers that were sent,
the bytes of engine.wasm, and `lines` in disk.ts, which has to be raised by whoever changes what `fine()`, `shaded()`
or `gathered()` make of them. All of it happens in the worker, and the page only sees that the answer comes sooner.
A file with a wrong bit is as good as none. Above 400 MB the oldest go, and another engine starts afresh.

| Paris, Cinematic, seconds since the place began to be built | first visit | second visit |
|---|---|---|
| all shapes have their detail | 28 | 10 |
| on the disk | 33 MB | |

The first visit is shared by two of these workers on computers with eight threads, and by three from sixteen on
(`helpers.most` in pieces.ts). Each has an engine of its own, which goes when there has been nothing to do for four seconds.

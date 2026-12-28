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

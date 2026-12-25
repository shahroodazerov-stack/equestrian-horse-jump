# The eight cross-country landscapes

Each landscape is set at a real cross-country venue or in the country around
one. The skyline comes from surveyed terrain of that place. The course, the
river and the buildings are ours, and the scenery is richer than the original
on purpose.

| Landscape | Set at | Taken from the place | Added for the game |
|---|---|---|---|
| Flathead Valley | Kalispell, Montana | Swan range skyline, lupin meadows, spruce, log ranches | The waterfall and the snow range behind it stand far closer and higher than any mountain at Kalispell |
| Atlantic forest | Deodoro, Rio de Janeiro | Gericinó hills, red earth, palms, farmhouses | Waterfall, giant trees along the track |
| Norfolk shore | Burnham Market, North Norfolk | Dunes, pinewoods, flint cottages, windmill, low coast | The course runs on the beach itself |
| Burghley park | Stamford, Lincolnshire | Parkland oaks, lake with a stone bridge, the old house, limestone cottages | The whole park in autumn colour at once |
| Cherry valley | Karuizawa, Nagano | Mount Asama, thatched farms | Avenues of cherry trees |
| Alban hills | Pratoni del Vivaro, Lazio | Volcanic hills, umbrella pines, cypresses, farms | Lavender fields |
| Highland estate | Blair Atholl, Perthshire | Highland skyline, white castle, heather, stone cottages | The loch beside the course |
| Bluegrass park | Lexington, Kentucky | Board fences, oaks, horse barns | The river crossing |

The skylines are drawn by `tools/assets/terrain/panorama.py`; sources and
licences are in [assets.md](assets.md).

## How a landscape is built

| Part | File | Notes |
|---|---|---|
| Course, river, fences | `content/country.ts` | The same loop system for all eight: two water crossings each, 182 fences in all. The physics uses this ground. |
| Hills, river bed, dunes | `web/wild-relief.ts` | One grid of 2.5 m serves drawing, planting and water. Under the hooves it is exactly the ground of the simulation. |
| Ground | `web/wild-ground.ts` | Twelve scanned surfaces, blended by slope, damp, shade and wear. |
| Grass | `web/lawn.ts` | Every blade has its own age. Blades bend around the horse. |
| Herbs and flowers | `web/flora.ts`, `web/wild.ts` | |
| Trees | `web/forest.ts`, `web/near-trees.ts` | Scanned trees, drawn as pictures at a distance and built from wood and leaf sprays near the camera. |
| Water | `web/wild-water.ts` | Ripples drift with the stream, banks, cliffs and mountains are mirrored, foam forms in shallows and rapids, surf breaks on the shore. |
| Falls and cliffs | `web/wild-falls.ts` | Water leaves the lip, strikes ledges and springs off them. |
| Snow range | `web/wild-peaks.ts` | A worn fractal with shade, snow, forest and air. |
| Light shafts, mist, pollen, leaves | `web/sunbeams.ts`, `web/wild.ts` | |
| Sound | `web/sound/air.ts` | River, falls, surf, wind, insects, rain and the birds of each region, all of them [recorded](sound-packs.md#the-open-air). The water is louder as the horse comes near and heard from its side. |
| Animals | `web/wild-life.ts` | Birds fly up from the track, herds move off when the horse comes near. |
| Houses | `web/wild-houses.ts`, `web/wild-homes.ts` | |
| Fence dressing | `web/fence-dress.ts` | Flowers, barrels, pumpkins, nets and jars that belong to the place. |

What reacts to the horse: grass and herbs bend, water keeps a wake and
splashes, leaves and petals fly up behind the hooves, birds take off and herds
move away.

Tests: `tests/landscapes.ts` (courses, water, planting, birds),
`tests/sound/air.test.ts` and `tests/near-trees.ts` (built trees and their budget).

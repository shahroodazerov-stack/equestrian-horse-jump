# Aachen, Calgary, Dublin, Hickstead, Hamburg, St. Gallen: the grass rings as they stand

Six rings on grass, built from measurements of the real ones and set up as for their Grand Prix today. Measured were aerial pictures, photographs, course plans where they are public, and OpenStreetMap. What was measured, and the list of every picture that was looked at, is in the project files under `arenas/real/<place>/venue.md` and `sources.tsv`. No photograph and no part of one is in the repository. Names on boards and fences are our own.

The gate side lies at z = 60 and the far end towards minus z, in metres.

| Place | Ring | Set up as | Course | Built by |
|---|---|---|---|---|
| Aachen, Hauptstadion | horseshoe, 123 x 139 m | July 2023 to 2026 | official plan, 6 July 2025 | `web/arena/real/aachen.ts` |
| Calgary, Spruce Meadows | eleven corners, 110 x 170 m | September 2022 to 2025 | official plan, 13 September 2026 | `web/arena/real/calgary.ts` |
| Dublin, RDS Main Arena | 76 x 208 m, round corners | August 2026, with the new Anglesea Stand | drawn after photographs, the plans may not be copied | `web/arena/real/dublin.ts` |
| Hickstead, International Arena | some thirty corners, 126 x 169 m | July 2022 to 2026 | drawn after photographs, no plan is public | `web/arena/real/hickstead.ts` |
| Hamburg, Klein Flottbek | meadow, 96 x 143 m | May 2022 to 2026 | official plan, 16 May 2026 | `web/arena/real/hamburg.ts` |
| St. Gallen, Gründenmoos | nearly square, 123 x 114 m | June 2022 to 2026 | official plan, 7 June 2026 | `web/arena/real/stgallen.ts` |

## What each one needs to stay right

- **Course.** Those with the number of the venue plus 300 are laid for the real ring (`content/real-courses.ts`). Rides from before keep the field of 90 x 120 m and look as they did. What stands on the lawn all year (pond, bank, trees, wall) is listed in `content/small.ts`, and `tests/arenas/real.test.ts` checks that a course goes round it.
- **Calgary** was surveyed with the clock tower at the top. `build()` turns everything once: x becomes -x, z becomes -49.6 - z. Whoever adds something writes it in the frame of the survey and does not turn it again.
- **Dublin.** The letters R D S are white seats among navy ones. The white cloth before the Grandstand hangs between twelve frames; its edge draws in, so it is not a straight line.
- **Hickstead** is a field and not a stadium: parked cars, a white rail and trade stands on the left. Nothing there should get tidier.
- **Aachen.** What one sees between the end of the stand on the right and the judges' tower is white tents with one peak and limes of eight metres, nothing taller (`limes` caps the trees of the map there). The ends of that stand are black steel with glass from the first row to the last.
- **Hamburg.** The turf of the Derby wall is the lawn's own (`fresh` in `turfed`), torn in runs that follow the slope (`bareAt` in `web/arena/sward.ts`, asked by the mesh, by the shader and by the tufts). Only along the runs stand leaves of their own, and they hang downhill. The long tufts are real ones, sunk to half their height. They choose their shape by the eye that looks at the wall (`userData.select` from `onBeforeRender`); anything else that is made with `nearRows` near a ring has to do the same or it stays invisible.
- **St. Gallen.** The guests stand at the fence of the long tent two and three deep with holes between them, no two bays are alike, and the flags are not at equal distances. That is how it is there.

## Lawn

`web/nature/show-turf.ts` has one row for each ring on grass: how green, pale and dry it is, how it lies, how lumpy, and how worn at the fences. `web/light/lawn.ts` says how light it is in the sun and in the shade. The numbers come from the lit half of the lawn in 187 to 434 photographs of each place.

- Nothing painted lies on the grass that looks like shade. Shade comes from the sun, wear from hooves (`web/nature/treads.ts`).
- In the middle of a crown a leaf is .85 to 1.0 as light as the lit lawn, the dark tenth .5 to .8, and green is 1.2 times red (260 photographs of nine rings). `canopy`, `gaps` and `sap` in `web/light/places.ts` set it.

## Sky

The bluest third of an open sky has a saturation of .17 to .31 on photographs of these places, .43 in Hamburg (490 photographs). `milk` takes blue out of a day sky towards the colour of haze, `blue` says how light it is, `body` how light the middle of a cloud is against the blue beside it (1.4). Whoever changes one of them measures again: `tools/skytone.py` in the project files does it for a folder of pictures.

## What lies round them

- **Roads.** `web/arena/real/ways.ts` has the roads and paths of the real place within a few hundred metres, turned into the frame of the ring, with cars that drive on them and people who walk there (`passing.ts`). The lines are from OpenStreetMap, © OpenStreetMap contributors, ODbL; the credit stands in `web/interface/credits.ts`.
- **Far land.** The hills come from the survey (`web/land.ts`). They stand round the lens, at its height (`roundLens`), or they sink behind the stands as soon as one looks from a high seat. Aachen's valley is drawn in the shader: fields, rows of trees that pass before one another when the lens moves, three wooded backs behind them. Hickstead has the Weald as real trees, belt after belt.
- **Windows** of a house on the lawn are the finish `mirror`. `looksOver()` tells them where the lawn lies, and then they give back the ring that is really there.
- **Nothing stands still.** `:rider=near` in a view of `tools/shoot` lets time run. Two pictures 240 ticks apart, one laid over the other, show at once what is frozen.

## Tests

- `tests/arenas/real.test.ts 1,2,3,10,14,16`: the ring is closed, courses go round what stands in it, no name is lost.
- `tests/arenas/signs.test.ts`: no board hangs there as a grey card, in the ring for a fast machine and in the plain one.
- `tests/light/lawn.test.ts`, `tests/light/day-depth.test.ts`: lawn, shade and white against the photographs.

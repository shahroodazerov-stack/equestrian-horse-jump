# New York, Wellington, Miami Beach, Mexico City, Rio: the rings as they stand

Five rings built from measurements of the real ones. Measured were photographs, aerial pictures, the course plan of the tour and OpenStreetMap; the lists of sources are in the project files under `arenas/real/<place>/sources.tsv`. No photograph and no part of one is in the repository. Names on boards and wings are our own.

In all of them the gate end lies at z = 60 and the far end towards minus z, in metres.

| Place | Ring | Set up as | Built by |
|---|---|---|---|
| New York, Governors Island | sand, 40 x 82 m | September 2019 and 2022 | `web/arena/newyork.ts`, `newyork-island.ts`, `web/skyline/real.ts` |
| Wellington, International Arena | sand, 79 x 110 m, corners cut off | winter 2025 and 2026 | `web/arena/wellington.ts`, `wellington-gate.ts` |
| Miami Beach, Collins Park | sand, 40 x 82 m | 3 to 5 April 2026 | `web/arena/miami.ts` |
| Mexico City, Campo Marte | grass, 82 x 117 m | April 2026 | `web/arena/mexico.ts`, `mexico-stands.ts` |
| Rio, Pista Roberto Marinho | sand, 102 x 66 m, one long bow at the far end | shows of 2019 to 2026 | `web/arena/rio.ts`, `rio-club.ts` |

## What each one needs to stay right

- **Outline.** `content/small.ts` holds the corners. Courses with the number of the venue plus 300 are drawn for it (`content/real-courses.ts`, `tools/courses/draw.ts`). Rides from before keep the field of 90 x 120 m, and their round looks as it did.
- **New York.** The towers of Lower Manhattan are baked from the map with `tools/assets/places/skyline.py`. The far ones are fine upright lines, not windows: that is what a lens sees over a mile of water.
- **Miami Beach.** The hotels throw their shadow over half of the ring late in the afternoon. The sun of the class is set for that (`web/light/places.ts`).
- **Mexico City.** The flag stands where the map has it, 115 m from the middle.
- **Rio.** The mountain is baked from the terrain tiles (`tools/assets/vistas/make.py rio`). The statue is farther away than the sky, so it is drawn after it: transparent, `renderOrder` -14.
- **Wellington.** The two gazebos stand in the ring all winter. `standing` in `content/small.ts` keeps courses and the ride out of them.

## Night in Wellington and Rio

`web/light/floods.ts` lists the masts where they stand. From that list come the masts one sees, the lamps that light the ring, the two shadows of the pair and the one shadow map of the whole ring.

- Behind the rail the light ends (`web/light/mastfall.ts`): the stands have what spills over, the palms behind the car park have nothing.
- A bank of lamps that looks into the lens is one white patch with a halo of a few metres (`web/light/glare.ts`).
- The lens measures the picture by itself, so a stronger lamp changes nothing. How bright a night looks is said by `aim` and `open`.

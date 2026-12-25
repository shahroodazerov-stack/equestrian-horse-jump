# Sound at the course

What one hears, where it comes from, and which page tells more.

| Sound | Made from |
| --- | --- |
| Hooves, jump poles, breath, tack, scuffs | [Real recordings](sound-packs.md), cut, filtered and layered |
| Murmur, hush, breath, groan and applause of the stand | [Real recordings](sound-packs.md#the-murmur) |
| Water, wind, rain, insects, birds, the noises of a yard | [Real recordings](sound-packs.md#the-open-air) |
| A brass plate, a latch, leather and paper in the menus | [Real recordings](sound-packs.md#the-menus) |
| Two commentators, a ring announcer, a trainer | [Synthetic voices](voices.md) until a studio has recorded them |
| Music | Our own, see [music.md](music.md) |
| Bell and count-in, the score of a freestyle | Computed while the game runs |
| What plays until the hooves and poles have loaded | [Older recordings](field-audio.md) under a computed low end |

**Settings, Audio** has a volume for each group. The space level controls the stand, the open air and the applause. Ground and obstacles controls hooves and rails.

Until December 2026 four sounds of the game were generated with Suno: a menu song, a tribune, a finish and a hillside. None of them is in the game or in the source any more.

## The way in

The great classes begin in the lane behind the gate (`web/show/entrance.ts`). There the ring is a hum: everything that belongs to the space goes through a low pass at 380 Hz and at half the loudness (`door` in `web/audio.ts`), while the hooves and the trainer's voice stay near. As he goes through the gate it opens, and the stand claps (`greet`), more for a rider of the country.

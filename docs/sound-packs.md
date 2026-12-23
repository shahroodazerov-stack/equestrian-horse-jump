# The rail, the hooves and the stand

Three packs of short recordings play every rub, knock, rattle and fall of a pole, every hoof, and the breath or groan of the stand. All of it comes from real recordings by people on Freesound, 46 under CC0 and one under CC BY. Nothing in these packs was generated. The makers and links are in [assets.md](assets.md) and in `tools/sound/sources.json`. The one under CC BY is the galloping horse by dobroide, and the credits page of the game has to name it.

| Pack | Groups and takes | Size |
| --- | --- | ---: |
| `sound/rail.flac` | rub 12, knock 16, rattle 12, loose 10, fallgrass 12, fallsand 10, clash 10, hopgrass 8, hopsand 8, rollgrass 6, rollsand 6 | 0.9 MB |
| `sound/hooves.flac` | turf, sand, wet, water, wood, road, 16 each | 1.0 MB |
| `sound/crowd.flac` | gasp 10, groan 10, mass 5 | 1.2 MB |

Until a pack has loaded, or if it never does, the older sounds in `web/impacts.ts` and `sound/stride.wav` play at the same moments. Breath, tack and the scuff of a leaving foot still come from [stride.wav](field-audio.md).

## From the blow to the ear

1. `web/impacts.ts` turns the events of the simulation into hits: tick, place, level, and for the rail the force, the ground it falls on and how often it bounces. Falls and bounces come from the motion of the pole itself (`run.rails`), so the sound lands when the pole does.
2. `web/sound/layers.ts` says which takes a hit is made of, how loud and how bright. This is the file for the balance.
3. `web/sound/takes.ts` picks the take. The choice hangs on the tick, so a replay and a seek repeat it exactly, and no take follows itself.
4. `web/sound/answers.ts` listens to the moments of the ride and lets the stand answer a rub, a very close jump, a rail, a refusal or a fall. It speaks once for two rails in a double.
5. `web/sound/surface.ts` says where a track is a bridge or a road. Nowhere yet: both functions return false until a course has one. The takes are ready.
6. `web/audio.ts` puts them on their buses with distance, direction and echo.

`impacts.wetness`, 0 to 1, lays a wet step over the dry one and takes weight off the dry one. It is 0 until the weather sets it.

## Levels

In dB at a hit of level 1, for the loudest 50 ms of a take. Change them in `layers.ts` only.

| Sound | Level | In a round |
| --- | --- | --- |
| Hoof on turf or sand | −13.5, less 4 when soaked | −27 to −30 at a gallop |
| Wet step over it | −13.5 when soaked, less when damp | as loud as the dry step at 1 |
| Water, bridge, road | −9.5, −10, −12 | |
| Rub, and the rattle after it | −7, −10.5 to −6.5 | −25 to −22 |
| Knock, and the pole leaving the cup | −8 to −4.5, −6.5 to −4 | −22 to −16 |
| Fall on grass or sand, on another pole | −10, −11, −12 | −18 to −22 |
| Bounce, roll | −6 or −8, −9 or −20 | −31 to −34 |
| Groan of a full stand, less for a refusal | −22, and the mass of a stadium at −23 | −24 to −28 a take, near −19 together |
| Breath in | 3 less than a groan, and less for a light rub | −27 to −33 a take |

A rub is 0.1 to 3 cm deep and a knock 3 to 39 cm, most of them under 13. `force` runs from 0 to 1 over 3 cm for a rub and from 3 to 15 cm for a knock.

## What each recording is good for

| Recording | Good for |
| --- | --- |
| 676730 obbus | The best timber of all: mallets and hammers on thick beams, many strengths. Dry strike and hollow body of the knock |
| 535629 leo153, 610008 deadrobotmusic | A second and third voice for the strike |
| 479679 craigsmith | A horse on a wooden floor. The horn in a knock, and the bridge |
| 848369 DrFahrts, 104013 RutgerMuller, 641391 WhiteFire43, 701275 5ro4 | Wood sliding on wood: the rub |
| 322192 and 322193 reg7783, 788015 RealSquink, 126041 mhtaylor67, 345312 EpicWizard, 583057 Profispiesser | Gates and latches: single small blows with their natural spacing for the rattle and for the pole leaving its cup |
| 486294 craigsmith, 451942 kyles | Wood on steel, very quiet under the loose pole |
| 584891 and 584894 KrystianPawlowski, 550918 Profispiesser | Heavy logs on earth: the fall on grass |
| 857862 unfa, 554128 Nox_Sound | A plank and a small log with their bounces and rolls |
| 734628 Vrymaa, 521675 Sheyvan, 575904 zeteny_zpx, 512874 pblzr, 316728 rombart | Logs on logs: pole on pole |
| 543699 200221-WeanBekker, 683788 Elements-Library | Sand taking a heavy blow: falls, and the grains of a hoof on sand |
| 816802 Luisa_Sanchez | Contact microphone under a walking horse: the weight of every hoof |
| 41180 dobroide, CC BY 4.0 | The only clean gallop on pasture. Turf, and the yardstick for it |
| 870717 CHallSmith, 231317 jonccox | Riding through mud, steps in mud and grass: wet ground and the brush of turf |
| 861370 ChristopherJngs | Stomps in shallow water |
| 139325 Oscar de Ávila, 182504 swiftoid | Shoes on a road. The first rings at 790 Hz, taken out |
| 331167 Adielees9 | Named grass footsteps, is a jute bag. A little brush under a fall |
| 480774 craigsmith, 870627 and 870634 CHallSmith, 488472 IENBA, 106237 CaptainVideo890 | People drawing breath |
| 619007 mrrap4food, 870630 CHallSmith, 763880 and 763884 ShangusBurger, 324897 | People groaning |
| 829456 itmightgetloud | A full football stadium, for the mass behind a big stand. Five waves without whistle, song or words |

## Measuring and rebuilding

    python3 -I tools/sound/build.py                          all three packs, about 20 s
    python3 -I tools/sound/build.py --out /tmp/try rail      one pack, for a trial
    python3 tools/sound/measure.py out.png --ref a.mp3@1.2-1.5 -- public/sound/rail.json#knock
    node tools/sound/round.mjs out.mp3 '{"site":1,"course":0,"seed":1}'

The first run fetches the 47 previews and checks each against its digest. `measure.py` draws waveform and spectrogram of every take beside a real recording and writes a table with attack, length, centre and strong partials. `round.mjs` plays a whole ride through the engine of the game into a file and lists every sound with its time, take, level and place between the moments of the ride.

`tests/sound/takes.test.ts` rides thirty rounds and checks that no moment is missing or doubled, that no take follows itself and that a seek repeats it. `tests/sound/packs.mjs` decodes the packs in Chromium and checks that every take starts at once and that the game plays without them.

## How loud a round is

The ring is mixed with room for the loudest fall of a pole and raised by a factor of three before the compressor. A round at Aachen comes out at about −23 LUFS with its highest peak just under 0 dBFS, which is the level of a television broadcast. The clicks of the menu and the calls to the rider get about half of the lift. Measure a change with `tools/sound/round.mjs OUT.mp3 '{…}' --wav` and `ffmpeg -i OUT.wav -af ebur128=peak=true -f null -`.

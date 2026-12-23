# The rail, the hooves, the horse and the stand

Five packs of short recordings play every rub, knock, rattle and fall of a pole, every hoof, the breath and the tack of the horse, and everything the stand does: its murmur, its hush, a breath, an ooh, a groan and the applause. All of it comes from real recordings by people on Freesound, 72 under CC0 and six under CC BY. Nothing in these packs was generated. The makers and links are in `tools/sound/sources.json`. Those under CC BY have to be named on the credits page of the game: dobroide (41180), imagefilm.berlin (746444), GoodListener (322449 and 322454), ERH (32043) and Thimblerig (642555).

| Pack | Groups and takes | Size |
| --- | --- | ---: |
| `sound/rail.flac` | rub 12, knock 16, rattle 12, loose 10, fallgrass 12, fallsand 10, clash 10, hopgrass 8, hopsand 8, rollgrass 6, rollsand 6 | 0.9 MB |
| `sound/hooves.flac` | turf, sand, wet, water, wood, road, 16 each | 1.0 MB |
| `sound/crowd.flac` | gasp 10, groan 10, mass 5 | 1.2 MB |
| `sound/horse.flac` | puff 28, blow 6, snort 6, grunt 6, creak 14, ring 14, iron 6, brush 14, drag 14 | 1.4 MB |
| `sound/stand.mp3` | Murmur: open 4, hall 3, few 3, kids 2, far 2, each 7 to 13 s. Applause: clap 7, some 7, one 12, roar 6. And ooh 8, bark 5, flag 4, neigh 3 | 3.5 MB |

Decoded they take 54 MB, of which the stand has 33. They are decoded once, when the sound starts, and never in a ride.

Until a pack has loaded, or if it never does, the older sounds in `web/impacts.ts` and `sound/stride.wav` play at the same moments. Without `stand.mp3` there is no murmur, and the applause is a short patter of noise.

## From the blow to the ear

1. `web/impacts.ts` turns the events of the simulation into hits: tick, place, level, and for the rail the force, the ground it falls on and how often it bounces. Falls and bounces come from the motion of the pole itself (`run.rails`), so the sound lands when the pole does.
2. `web/sound/layers.ts` says which takes a hit is made of, how loud and how bright. This is the file for the balance.
3. `web/sound/takes.ts` picks the take. The choice hangs on the tick, so a replay and a seek repeat it exactly, and no take follows itself.
4. `web/sound/answers.ts` listens to the moments of the ride and lets the stand answer a rub, a very close jump, a rail, a refusal or a fall. It speaks once for two rails in a double.
5. `web/sound/place.ts` says how big a place is and how much its people talk at this tick. `web/sound/bed.ts` plays the murmur, `web/sound/ovation.ts` the applause.
6. `web/sound/surface.ts` says where a track is a bridge or a road. Nowhere yet: both functions return false until a course has one. The takes are ready.
7. `web/audio.ts` puts them on their buses with distance, direction and echo.

## The murmur

Four to six layers, each on its own side of the ring with its own kind of people: `open` and `far` for thousands outdoors, `hall` under a roof, `few` and `kids` for a small show, where a dog barks as well. A layer plays pieces of 5 to 9 s out of longer recordings. A new piece begins every 3.7 to 7.9 s, a different time for every layer, somewhere else in another recording, and overlaps the last one for 1.5 s. Which piece plays depends on the tick of the ride alone, so after a seek the same people say the same thing.

Ten minutes of it, compared with themselves at every distance from 2 to 300 s: the wave never agrees by more than 0.01 and the loudness of six bands by no more than 0.07. The loop of 6.15 s that played here before has 1.0.

Beside the people, and not hushed with them: flags over an open stand, slow round a stadium and quick on a field, near −53 dB, and a horse that calls outside the ring, about every one to two minutes. A small show hears it nearer, a hall through its doors.

`talk()` gives the mood from 0 to 1, from the state of the ride only.

| Moment | Mood | Murmur against a break |
| --- | ---: | ---: |
| Before the start, more than four seconds from the first fence | 1 | 0 dB |
| Falls over about two seconds to the last 1.7 s before the first fence | 0.1 | −16 dB |
| On course | 0.6 | −6 dB |
| On course, still clear, second half | falls to 0.4 | −10 dB |
| After a rail | up to 0.95, back in half a minute | −1 dB |
| Last line of a clear round | 0 | −19 dB |
| Last line with one mistake | 0.3 | −12 dB |

Each side of the ring follows with its own delay, 0.4 to 1 s, so a hush runs through the stand.

## The applause

`ovation()` turns a result into a list of sounds with their times. Blocks of seats start one after the other from a corner chosen by the tick, and stop at different times. Single hands go on after the last block, and the last of them ends the applause.

| Result | Loudness against a clear round | Ends after |
| --- | ---: | ---: |
| Clear, with a roar | 0 dB | 8.4 s |
| Up to 4 faults | −8 dB | 7.4 s |
| Up to 8 | −12 dB | 6.8 s |
| More | −16 dB | 6.2 s |
| Eliminated or retired | four people, −23 dB | 4.2 s |
| Takes the lead | +3 dB, more roars | 9 s |
| Rides at home | +2 dB | 8.8 s |

It starts by itself on the finish. Two calls belong to the pages around the ride and work after the simulation has stopped:

    audio.farewell({clean, faults, lead, home, out})   what the game knows and the stand cannot. Within four seconds of the finish it only adds
    audio.dismiss(1.2)                                 stops it softly, in seconds

An ooh follows the biggest fence of a course when it was clear, a treble without a touch, and a take-off that was far off its place. At least 3.5 s lie between two answers. Thirty rounds had none to two each.

## The horse

At a canter he breathes out when the leading foreleg takes the weight, once in every stride. Speed, the landing and the length of the course make it louder and brighter. Standing, at a walk and at a trot he breathes with the rib cage that one can see. He grunts over some wide oxers, snorts at a refusal or when something frightens him, and blows three times after the finish. Leather speaks on one foreleg of each stride and, with the stirrup irons, once at a landing.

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
| Ooh | −33 for a full stand | |
| Breath of the horse, snort and grunt | −7 to −4.5, −4 | −33 to −43 |
| Leather, stirrup iron, ring | −3 to −10, −5 to −10, 10 to −2 | |
| Scuff through grass, sand | −3, −5 | |
| Murmur of a full stand, long loudness | −41 before the bus | −33 LUFS at a break, −38 on course, −42 in a hush |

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
| 829456 itmightgetloud | A full football stadium, for the mass behind a big stand. Five waves without whistle, song or words. Its quiet parts are the far side of the murmur |
| 129344 Awesoman, 746444 imagefilm.berlin (CC BY 4.0) | Dense crowds outdoors with nobody in front: the murmur of a stadium |
| 546676 trezz77 | The foyer of a theatre: the murmur of a hall |
| 160494 Bansemer, 417554 Wakerone, 462362 Breviceps | Forty people, a few, thirty. Cut into pieces of half a second and shuffled, so that nobody can be understood |
| 868247 mihnelis | Children in a park |
| 611604 JORDI77RS | A concert hall that applauds and stops person by person. The model for every ending |
| 735565 pluralz | 500 to 1000 people clapping, dense and even |
| 675056 craigsmith, 486219 craigsmith | A small stand outdoors, and polite people round a green |
| 130568 benfree | The roar of an open-air concert |
| 267930 anagar, 154399 semccab | One pair of hands at a time |
| 870651 CHallSmith | A group says ooh |
| 464400 michael_grinnell, 705299 felix.blume | A bark, and dogs far away with their echo |
| 347036 Kubuzz | A horse calls at a local show. Darker and with a late echo it stands outside the ring |
| 451958 kyles | Flags in a high wind |
| 479792, 675425 craigsmith | A horse breathing close by, and one that has just galloped in: puffs and blows |
| 531429 Garuda1982, 32043 ERH and 322454 GoodListener (CC BY 4.0) | Snorts |
| 322449 GoodListener (CC BY 4.0) | A nicker. Lower and shorter it is the voice in a grunt |
| 642555 Thimblerig (CC BY 4.0), 675421 craigsmith | Rings, buckles and a bridle |
| 536187 IENBA, 481925 craigsmith | A leather belt and a saddle: creaks and stirrup irons |
| 854489 serøutōnin--deprivəd, 231317 jonccox | Feet dragged through long grass |
| 851733 IENBA | A hand through thick sand |

## Measuring and rebuilding

    python3 -I tools/sound/build.py                          all five packs, about a minute
    python3 -I tools/sound/build.py --out /tmp/try rail      one pack, for a trial
    python3 tools/sound/measure.py out.png --ref a.mp3@1.2-1.5 -- public/sound/rail.json#knock
    node tools/sound/round.mjs out.mp3 '{"site":1,"course":0,"seed":1}'

The first run fetches the 78 previews and checks each against its digest. `measure.py` draws waveform and spectrogram of every take beside a real recording and writes a table with attack, length, centre and strong partials. `round.mjs` plays a whole ride through the engine of the game into a file and lists every sound with its time, take, level and place between the moments of the ride.

`tests/sound/takes.test.ts` rides thirty rounds and checks that no moment is missing or doubled, that no take follows itself and that a seek repeats it. `tests/sound/stand.test.ts` checks the murmur after a seek, the hush, the applause of every result and one breath in a stride. `tests/sound/packs.mjs` decodes the packs in Chromium and checks that every take starts at once and that the game plays without them.

## How loud a round is

The ring is mixed with room for the loudest fall of a pole and raised by a factor of 3.5 before the compressor. After it the tips above 0.7 are rounded and never pass 0.93. A round at Aachen comes out at about −23 LUFS with its highest peak at −1 dBFS, which is the level of a television broadcast. The clicks of the menu and the calls to the rider get about half of the lift. Measure a change with `tools/sound/round.mjs OUT.mp3 '{…}' --wav` and `ffmpeg -i OUT.wav -af ebur128=peak=true -f null -`.

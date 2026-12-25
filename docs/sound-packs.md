# The rail, the hooves, the horse, the stand and the open air

Eleven packs of short recordings play every rub, knock, rattle and fall of a pole, every hoof, the breath and the tack of the horse, what goes wrong in a ride, everything the stand does, the open air, and the menus. All of it comes from real recordings by people on Freesound, 169 under CC0 and 32 under CC BY. Nothing in these packs was generated. The makers and links are in `tools/sound/sources.json`. Those under CC BY have to be named on the credits page of the game: dobroide (41180), imagefilm.berlin (746444), GoodListener (322449 and 322454), ERH (32043) and Thimblerig (642555).

| Pack | Groups and takes | Size |
| --- | --- | ---: |
| `sound/rail.flac` | rub 12, knock 16, rattle 12, seat 16, loose 10, fallgrass 12, fallsand 10, clash 10, hopgrass 8, hopsand 8, rollgrass 6, rollsand 6 | 1.0 MB |
| `sound/hooves.flac` | turf, sand, wet, water, wood, road, 16 each | 1.0 MB |
| `sound/crowd.flac` | gasp 10, groan 10, mass 5 | 1.2 MB |
| `sound/horse.flac` | puff 28, blow 6, snort 6, grunt 6, creak 14, ring 14, iron 6, brush 14, drag 14 | 1.4 MB |
| `sound/moments.flac` | huff 8, draw 12, scrape and scrapesand 8 each, skid and skidsand 6 each, fallen and fallensand 5 each, swing 12, heave 8, thud 10. The rider: cluck 6, pat 8 | 1.1 MB |
| `sound/menu.flac` | slide 6, press 6, page 5, paper 6, back 5 | 0.2 MB |
| `sound/stand.mp3` | Murmur: open 4, hall 3, few 3, kids 2, far 2, each 7 to 13 s. Applause: clap 7, some 7, one 12, roar 6. And ooh 8, bark 5, flag 4, neigh 3 | 3.5 MB |
| `sound/nature.mp3` | Without an end, two each: stream, falls, surf, leaves, cicadas, insects, summer, rain, drum. Birds, 3 to 5 phrases each: 22 kinds. A yard: sweep 3, bucket 4, latch 3, hammer 3, tractor 2 | 4.4 MB |
| `sound/world.mp3` | Round a show. Without an end, two each: harbour, city, nave, masts, cowbells, crickets. Events, 1 to 4 each: ferry, ship, copter, siren, bells, train, plane, wings, buoy | 2.7 MB |
| `sound/sights.mp3` | The big moment of a course across the country. Without an end, two each: flock, steam, gust, herd. Once: jets, whistle, temple, the burner of a balloon (it follows `pulse` of the picture: on above .5, off below .3), macaws, a deer that barks (`deer`), and the splash of a horse that lands in a pond (`plunge`) | 1.2 MB |
| `sound/flight.mp3` | Birds that fly up beside the way across the country. Wings: rise 4, whirr 2 (a grouse). Voices: raven 4, goose 4, duck 3, egret 3, parakeet 3, starling 2, hawk 3. For the nights in the yard: owl 3 | 0.4 MB |

Decoded they take 181 MB, of which the open air has 71, the world round a show 37 and the stand 33. They are decoded once, when the sound starts, and never in a ride.

Until a pack has loaded, or if it never does, the older sounds in `web/impacts.ts` and `sound/stride.wav` play at the same moments. Without `stand.mp3` there is no murmur, and the applause is a short patter of noise.

## From the blow to the ear

1. `web/impacts.ts` turns the events of the simulation into hits: tick, place, level, and for the rail the force, the ground it falls on and how often it bounces. Falls and bounces come from the motion of the pole itself (`run.rails`), so the sound lands when the pole does.
2. `web/sound/layers.ts` says which takes a hit is made of, how loud and how bright. This is the file for the balance.
3. `web/sound/takes.ts` picks the take. The choice hangs on the tick, so a replay and a seek repeat it exactly, and no take follows itself.
4. `web/sound/answers.ts` listens to the moments of the ride and lets the stand answer a rub, a very close jump, a rail, a refusal or a fall. It speaks once for two rails in a double.
5. `web/sound/place.ts` says how big a place is and how much its people talk at this tick. `web/sound/bed.ts` plays the murmur, `web/sound/ovation.ts` the applause.
6. `web/sound/surface.ts` says where a track is a bridge or a road. Nowhere yet: both functions return false until a course has one. The takes are ready. `spread()` there says where woodchip or grit lies in front of a cross-country fence and behind it, as `web/nature/apron.ts` draws it: chips take the edge off a step and rustle, grit crunches.
7. `web/audio.ts` puts them on their buses with distance, direction and echo.

## What goes wrong in a ride

From revision 22 on a ride tells of a look, a jump aside, a stumble, a lost iron and the rest (`content/ride-events.ts`). `web/impacts.ts` gives each its sounds on its tick, and the table `strength` there says how loud each is at a value of 0 and what a value of 1 adds. A hit says in `how` what it is, and `layers.ts` which takes that means.

| Event | What one hears | The stand |
| --- | --- | --- |
| Look | A short blow through the nose | |
| Spook | A snort, two hooves that scrape to that side, the saddle on the other | A breath from the nearest people, on that side |
| Chip | A grunt. The extra step is there anyway | |
| LongSpot | | Holds its breath 0.15 to 0.35 s after the take-off, long before the landing |
| RunOut | Scrape to that side, saddle | A breath. The refusal has its groan |
| Stumble | A deep wrong step instead of the landing, a scrape, a grunt, an iron | A breath from 0.45 on |
| Slip | One hoof slides, on grass or on sand | |
| StirrupLost | The iron rings against the girth buckle, and then once or twice in every stride, never on the beat | |
| StirrupFound | Leather, and the ringing stops | |
| Unseated | Saddle and iron on that side | A breath from 0.3 on, by value |
| RiderFall | Saddle and both irons. Half a second later a body on the ground, one dull blow and a softer one. Both irons swing while the horse canters on | One breath as one, and then nothing: no word, no murmur, no hands, also when the ride has ended |
| Buck | Grunt, saddle, rings | |
| Jumped, a stride behind the fence | From 25 on. Caught in the mouth he throws up his head: the bit rings, and from a hard hand on he snorts. A rider who was left behind or ahead comes down in the saddle. Whoever went with him hears nothing | |

A stumble, a lost iron and a rider thrown about often share a tick. Each `how` sounds once in a tick, for the hardest of them.

**The rail from 22 on.** All four feet tell of every rail they are too low for, up to a metre below, and most come after the rail has gone. So two feet within three ticks are one blow. A foot that comes within 14 ticks of the fall taps the pole on its way down (`tap`), a later one meets nothing. More than 4 cm that leave the rail in its cups are a hard blow and the rattle (`rap`). `force` of a knock is 1 − e^(−(depth − 3 cm) / 9 cm): 0.3 at 6 cm, where most lie, 0.7 at 13, 0.95 at 30. Rides before 22 keep the straight line from 3 to 15 cm.

## Birds that fly up

`web/flush.ts` knows where flocks rest and writes down the tick on which each one leaves. `web/sound/flight.ts` gives it wings a fifth of a second later and then its voice, from its own side and softer the farther away it is; a grouse only whirrs. All 17 recordings are CC0. A mountain stream beside the way (`creek` in `web/nature/rooms.ts`) adds to the sound of the river on its own side, by its width if it falls over steps.

## A pole that rocks

From riding 26 on the ride only says that a leg touched a pole, and always with the same 0.2 cm. What happens then is worked out by `sim/world`, and one sees it: the pole climbs the side of its cups, lies on the edge for a moment and drops back, or it slips over. `Rails.jolts(tick)` in `web/rail-motion.ts` reads the blows out of that motion, wherever an end of a pole changes its way within a few ticks by more than 0.07 m/s, and tells them two ticks later (17 ms).

| Blow | Hit | Takes |
| --- | --- | --- |
| A leg | `wood`, `hit` | rub and knock together, by how fast the pole went away. A brush that hardly moves it is soft and nearly all rub |
| The pole drops back into its cups | `cup`, `seat` | one `seat`, and the other end 4 to 20 ms later. As often as it really does, mostly twice, 130 to 330 ms after the leg |
| It slips over the edge | `cup`, `over` | loose |
| It strikes another pole or a wall on its way down | `wood`, `clack` | clash |

The stand draws its breath by the same number (`Answers.sway`). `rattle`, a whole sequence from one take, is only for rides before 26. `tests/sound/poles.test.ts` holds all of it. `tools/sound/round.mjs` loads `world.wasm` like the game, without it no pole moves and none of this is heard.

## Beside real recordings

Energy per octave against the loudest one, in dB, from 40 Hz: the median of our takes and of the real thing.

| | 40 | 125 | 250 | 500 | 1k | 2k | 4k | 8k |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Puff | −24 | −13 | −7 | −1 | 0 | −4 | −16 | −40 |
| A horse after work (479792) | −17 | −11 | −10 | −1 | 0 | −3 | −15 | −42 |
| Turf | −5 | 0 | −6 | −18 | −19 | −18 | −20 | −38 |
| A gallop on pasture (41180) | −5 | 0 | −9 | −17 | −23 | −26 | −30 | −30 |
| Creak, before | −27 | −18 | −10 | −5 | −2 | 0 | −12 | −36 |
| Creak | −19 | −8 | 0 | −3 | −4 | −6 | −18 | −41 |
| A rider sits down in a saddle (481831) | −17 | −5 | 0 | −1 | −5 | −8 | −2 (birds) | −36 |
| Wood, before | −13 | −10 | −5 | −2 | 0 | −6 | −27 | −44 |
| Wood | −11 | −7 | 0 | −1 | −7 | −18 | −38 | −53 |
| A horse on a wooden bridge (479700) | −16 | −1 | 0 | −5 | −13 | −14 | −28 | −35 |

## How a round breathes

- **Hooves.** On the flat, when he canters easily, they lose 2.6 dB. From 2.8 s before a take-off they come back, and in the last second they have 2 dB more than they used to (`gather` in `impacts.ts`).
- **Take-off and landing** have a thud below 160 Hz, by the height and width of the fence (`push`, `land`). Over a course of national size the take-off has 5 dB more than before and the landing 2.5.
- **The murmur** is 7 to 8 dB under the hooves between two lines, and 20 under them from 1.2 s before every fence until the landing.
- **Groans** lose 2.4 dB from the fourth rail of a round on and 4.7 from the sixth.
- **Two answers with hands** (`burst()` in `ovation.ts`): at the first combination that stays up, and after the last fence of a clear round. The second breaks the longest hush and runs into the bell.

Five seconds at a time, in LUFS. `|` is the finish.

| Round | Before | After |
| --- | --- | --- |
| Athens, revision 22, clear | −24.1 −22.8 −24.1 −24.6 −24.6 −24.5 −23.5 −24.1 −23.7 −23.3 −24.2 −24.2 −23.3 −23.2 −17.6 \| | −23.4 −22.5 −22.9 −24.9 −26.0 −23.2 −22.4 −25.6 −23.4 −21.9 −25.7 −24.3 −21.8 −20.9 −16.7 \| |
| Difference before the finish, whole round | 1.8 dB, −23.0 LUFS | 5.1 dB, −22.3 LUFS |

## The menus

`sound('slide'|'press'|'page'|'paper'|'back')` in `web/interface/sound.ts` goes through `audio.touch()` on the bus of the menu clicks. A take never follows itself. `web/sound/touch.ts` has the levels: −35 to −37.5 LUFS over 400 ms at the loudspeaker. Every take can be heard 7 to 19 ms after the call, with the compressor in it. A slide lasts 140 ms on leather and settles with a small knock, a press is the latch of a briefcase, a page of leather is done in 180 ms, paper in 215. Two slides closer than 70 ms are one. `node tools/sound/touches.mjs OUT.wav` plays them all.

## The murmur

Four to six layers, each on its own side of the ring with its own kind of people: `open` and `far` for thousands outdoors, `hall` under a roof, `few` and `kids` for a small show, where a dog barks as well. A layer plays pieces of 5 to 9 s out of longer recordings. A new piece begins every 3.7 to 7.9 s, a different time for every layer, somewhere else in another recording, and overlaps the last one for 1.5 s. Which piece plays depends on the tick of the ride alone, so after a seek the same people say the same thing.

Ten minutes of it, compared with themselves at every distance from 2 to 300 s: the wave never agrees by more than 0.01 and the loudness of six bands by no more than 0.07. The loop of 6.15 s that played here before has 1.0.

Beside the people, and not hushed with them: flags over an open stand, slow round a stadium and quick on a field, near −53 dB, and a horse that calls outside the ring, about every one to two minutes. A small show hears it nearer, a hall through its doors.

`talk()` gives the mood from 0 to 1, from the state of the ride only.

| Moment | Mood | Murmur against a break |
| --- | ---: | ---: |
| Before the start, more than four seconds from the first fence | 1 | 0 dB |
| Falls over about two seconds to the last 1.7 s before the first fence | 0.1 | −19 dB |
| On course, more than 2.8 s from the next fence | 0.88, a little less the longer a round stays clear | −1 to −3 dB |
| From 1.2 s before a fence until he has landed | 0.16 | −17 dB |
| The same at a combination and at the biggest oxer | 0.02 | −21 dB |
| After a rail | not under 0.67, back in half a minute | −5 dB |
| Last line of a clear round | 0 | −22 dB |
| Last line with one mistake | 0.3 | −14 dB |
| Behind the last fence | 0.95 | −1 dB |
| A rider or a horse on the ground | 0, until the end | −22 dB |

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

## The open air

`web/sound/air.ts` says what is heard where, in plain numbers. `web/sound/nature.ts` plays it. Everything hangs on the course, the tick and the weather, so a seek hears the same bird again.

- **A landscape** has its water, its wind and its own birds: curlews and skylarks in the Highlands, a piha and toucans in the forest near Rio, a bush warbler and a cuckoo in Japan. The river is −25 dB on its bank and falls off with the distance, from the side where it runs. Its birds call every 4 to 8 s, from −42 dB far off in the trees, with an echo, to −29 dB close by.
- **A ring** has what flies over that town in the month of its show, once in 11 s and 12 to 22 dB under the hooves, so one hears it in the hush before a fence: gulls in Monaco and La Baule, a cardinal in Wellington, crows in Tokyo, a skylark in Hickstead. In Athens and Saint-Tropez the cicadas sing. A hall and a night have none of it.
- **Rain** can be heard: on the ground from −48 dB for a drizzle to −38 for a cloudburst, and on the umbrellas and the canvas round a ring. The birds sit in the leaves then.
- **The ring at home** has no stand, no bell, no applause and no echo of a stadium. `web/sound/yard.ts` gives it what goes on there, each thing from its place in `web/home/plan.ts`: somebody sweeps in front of the barn for twenty seconds and then stops for forty, a bolt and a bucket at the half doors, on some turns the smith behind the barn or a tractor beyond the wood. A horse in the barn calls after him when he rides in. The trainer's voice comes from where she stands in the ring, up to 7 dB quieter and a little duller at the far end, and beside him again when the round is over.
- **Beds** are loops of 10 to 24 s, a different stretch for each ear. In the file a tenth of a second of the other end lies on either side of each, because an MP3 comes back a few samples early or late.

- **The barn and the field** live, too (`web/sound/barn.ts`, played by `barn-play.ts`, asked for with `ears().air` from every page of the yard). The horses beside yours breathe out, shift their weight and eat. By day somebody works, one thing at a time and each for a quarter of a minute: a broom, bolts and buckets, a horse that is led past in four beats, the smith, a tractor, and before the hay two horses who call each other. The birds are those of the season, most of them early in the morning: swallows only from April to September, robins and rooks in winter. At night nobody works, a tawny owl calls and is answered, and in summer there are crickets. Through the boards the high tones stay outside. The yard goes on while one is on another page.

## Where one is

`web/sound/world.ts` gives each of the 32 arenas and 8 landscapes what lies round it: the harbour, a ferry and a helicopter in New York, bells in Rome, halyards in Monaco, a goods train in Calgary, cowbells in St. Gallen, ship horns in Hamburg. No two places have the same list.

`web/sound/sights.ts` gives a sound to the one big moment of a course across the country: 5,400 birds in Norfolk, nine jets over the Alban hills, a steam train in the Highlands, a gust and a temple bell in Karuizawa, a herd in Montana. The countryside writes where it is into `userData.moment` of its group (`at`, `level` from 0 to 1), and the sound follows it from there. Without that it is silent.

- **One sound greets** whoever comes to a place, .7 s after the arena is there and 4 dB louder than later in the round. Before another four minutes the same place does not greet again. Pictures without a ride call `audio.arrive(course)`.
- **Events** come round after 41 to 151 s, always from the same side, −37 to −50 dB. In a clear round nothing sounds before the last fence, for the stand does not either (`holds`).
- **A hall** has the town behind its glass. In Paris a pigeon flies up under the roof now and then, and that one the hall answers.
- **The echo of a hall** is a convolver with a room worked out in `web/reflections.ts`: 4.2 s in Paris, 2.3 s in Geneva, longer for low notes and far shorter for high ones. The rings outside keep their four echoes.

## The third beat

A leg is worth most as the leading foreleg lands. The saddle creaks at that moment (`lift` in `ear.ts`; before version 26 it was a sixth of a second before the hind foot). Whoever gives his own legs and has not found the beat yet hears that step 7 dB over the other two, with weight in it. Once eight of his last ten legs have met it (`Beats`) the canter is even again. Replays, the help with the leg and dressage have none of it.

## How a clear round grows

From the middle of a clear round on, each fence is answered (`stir` in `ovation.ts`): a murmur that swells for a second at first, voices from all sides and a few hands near the end, 9 dB more from the first to the last. After each of them the stand is quieter than before (`talk` in `place.ts`), until nobody speaks before the last fence. A fault ends it.

## The horse

At a canter he breathes out when the leading foreleg takes the weight, once in every stride, and in as the outside hind foot comes under him (`draw`), except in the last stride before a fence, for which he holds it. Speed, the landing and the length of the course make it louder and brighter. Standing, at a walk and at a trot he breathes with the rib cage that one can see. He grunts over some wide oxers, snorts at a refusal or when something frightens him, and blows three times after the finish. Leather speaks on one foreleg of each stride and, with the stirrup irons, once at a landing.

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
| Short blow, scrape, slide | −4, −5, −5 | −31 to −21 |
| Empty iron, saddle under a thrown rider | −4 | −36 to −30, −32 to −23 |
| Body on the ground | −4 | −17 |
| Push, landing, stumble, below 160 Hz | −8, −7, −7 | −24 to −17 |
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
| 862876 nicoproson | Judo: bodies on a mat, the first blow of a fall |
| 637241 kyles, 504626 leonelmail | A body on a gym mat, and one on earth in two blows |
| 395567 SoundsForHim | Somebody drops into long grass |
| 481831 craigsmith | A rider sits down in a saddle. Birds at 5 kHz, so only below 3.3 |
| 504383 Joao_Janz | A boot slides on gravel: the grit in a slide |
| 786672 fthrll | A razor on a leather strop: metal on leather, the plate of the menus |
| 545521 rsellick, 397595 Nightflame | The brass latches of a briefcase, a small latch |
| 770050 Vrymaa, 767085 YourDarlingFluff | A leather jacket, papers in a leather book: the pages of leather |
| 484920 SpaceJoe, 511402 KikeVilaplana, 235970 fabiopx, 398026 swordofkings128 | Paper |
| 733774 gerainsan | A forest stream under a small stone bridge |
| 735357 Vrymaa | A big waterfall from across the valley |
| 200833 belloisec (CC BY 4.0) | Waves on a deserted island |
| 714265 bruno.auzet | Gusts in the leaves of one tree |
| 437018, 437019, 437021 SamuelGremaud | Cicadas in Provence, three places |
| 516157 pmoss2 | A night at the edge of the jungle |
| 414907 DanGasior | A meadow on a summer afternoon: the air round a ring |
| 584268 SamsterBirdies, 817155 craigsmith | Rain on grass and leaves, rain on a tent |
| 63549, 65810 aguasonic (CC BY 4.0) | Western meadowlarks, close |
| 188812 kvgarlic, 824788 selsel | A wood thrush and a hermit thrush |
| 72892 Benboncan, 565300 klankbeeld (CC BY 4.0) | Curlews |
| 848753 iainmccurdy (CC BY 4.0) | A skylark |
| 538016 Canardo55, 871298 naturenotesuk (CC BY 4.0) | Herring gulls, on a roof and overhead |
| 437035 straget, 797983 klankbeeld (CC BY 4.0) | Oystercatchers |
| 811988 richwise | A blackbird, very close |
| 784986 freemaster2 | A robin |
| 524526 warukunai | A bush warbler in Yokohama |
| 121203 inchadney, 474062 MeicalJones (CC BY 4.0) | Cuckoos |
| 653741, 653743 nonamethefish | Tinamous, short and long whistles |
| 789765 RTB45 (CC BY 4.0) | A screaming piha |
| 812935 zachrau | Two toucans call to each other |
| 51031 dobroide (CC BY 4.0) | A hoopoe, under a singing blackcap |
| 423701 straget | A chaffinch high in a tree |
| 737543 itinerantmonk108, 616883 TRP, 511791 | Cardinals, one of them from two feet away |
| 871301 Jon5515 (CC BY 4.0), 826096 TheKingOfGeeks360 | Bobwhites |
| 456930 nathankwright | A mourning dove |
| 383160 BeeProductive, 670176 freemaster2 | House sparrows |
| 267269 YleArkisto (CC BY 4.0) | A barn swallow on a wire |
| 816581 naturenotesuk (CC BY 4.0), 607224 D4XX | Wood pigeons |
| 744595 genghisattenborough, 434847 mike_stranks | Rooks. Taken down to what is left of them after two hundred metres |
| 734668 Vrymaa, 108276 klakmart, 522330 cyoung510 | Brooms, for somebody who sweeps across the yard |
| 202917 sean.townsend, CC BY 3.0 | A male tawny owl, for the nights in the yard |
| 754955 AlexTerziyski, 443214 Topschool | A click of the tongue, and a hand that pats a horse |
| 413070 tomstales, 436461 rabban625 | Buckets and a handle |
| 710871 NapierFreesound, 391794 Alexbuk, 590114 Troutpack (CC BY 4.0) | Latches and a door bolt |
| 157822, 157839 viertelnachvier (CC BY 4.0) | Two old tractors |
| 180238, 180243 SilverPadfoot (CC BY 4.0), 321889 Duasun | A farrier and an anvil |
| 692542 DangerLaef, 538010 bruno.auzet, 675693 craigsmith | Water at a bank, halyards in a port, a bell buoy |
| 756717 EvanBoyerman (CC BY 4.0) | A city in the evening from far away. Through a roof of glass it is the air of a hall |
| 59900, 59901 | Cows with bells |
| 530751 kevp888 (CC BY 4.0) | Crickets on a summer night |
| 261846, 261847 nathanvladimirovich | The Staten Island ferry |
| 208714 monotraum, 507471 Danjocross | Ship horns, near and far |
| 472785 richwise, 392481 gpag1, 568971 TRP | A helicopter, an aeroplane and fire engines, all far away |
| 411489 mikewest | Church bells in an Italian town |
| 591873 FunWithSound | The horn of a goods train |
| 701283 5ro4, 479605 craigsmith | Pigeons take off |

## Measuring and rebuilding

    python3 -I tools/sound/build.py                          all nine packs, two minutes
    python3 -I tools/sound/build.py --out /tmp/try rail      one pack, for a trial
    python3 tools/sound/measure.py out.png --ref a.mp3@1.2-1.5 -- public/sound/rail.json#knock
    node tools/sound/round.mjs out.mp3 '{"site":1,"course":0,"seed":1}'

The first run fetches the 170 previews and checks each against its digest. `measure.py` draws waveform and spectrogram of every take beside a real recording and writes a table with attack, length, centre and strong partials. `round.mjs` plays a whole ride through the engine of the game into a file and lists every sound with its time, take, level and place between the moments of the ride.

`tests/sound/takes.test.ts` rides thirty rounds and checks that no moment is missing or doubled, that no take follows itself and that a seek repeats it. `tests/sound/air.test.ts` checks the voices of every landscape and every ring. `tests/sound/stand.test.ts` checks the murmur after a seek, the hush, the applause of every result and one breath in a stride. `tests/sound/mishaps.test.ts` rides badly on revision 22 and checks that every event has its sounds on its tick, once, louder with its value, the same after a seek, and that nobody makes a sound after a fall. `tests/sound/packs.mjs` decodes the packs in Chromium and checks that every take starts at once and that the game plays without them.

## How loud a round is

The ring is mixed with room for the loudest fall of a pole and raised by a factor of 3.5 before the compressor. After it the tips above 0.7 are rounded and never pass 0.93. A round at Aachen comes out at about −23 LUFS with its highest peak at −1 dBFS, which is the level of a television broadcast. The clicks of the menu and the calls to the rider get about half of the lift. Measure a change with `tools/sound/round.mjs OUT.mp3 '{…}' --wav` and `ffmpeg -i OUT.wav -af ebur128=peak=true -f null -`.

# How our horse moves, beside real horses

`npx tsx tools/gaits.ts` rides the real simulation, poses the real horse and measures it from its joints and its skin, as a gait laboratory would. It takes two seconds and prints the published range beside each number. `tools/shoot/stride.mjs` draws twelve pictures of one stride or one jump, or a film. Measure before and after every change to the way the horse moves.

`VIEW=behind`, `quarter` and `hocks` look from where the player does, `AT=` picks single moments of a jump, `FORM=` draws a bad one and `STYLE=` another horse. `tools/shoot/clay.ts` draws the same sheets as a clay model in two seconds, without a browser and without the render lock. Its `feel`, `look`, `tank`, `heat`, `hand` and `idle` show what a horse feels, `ride` draws moments of a recorded ride.

Letters in brackets are the [sources](#sources). A real range is the mean minus and plus one standard deviation. Two sources with different means give the range from the lower to the upper one.

## Ours, real, verdict

24 December 2026, on version 23 of the riding. "Before" is version 0.12.0. Lines with "was" had another value up to version 22.

### Canter at 5.83 m/s (350 m a minute, a show-jumping round)

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Trunk tilts | 5.0° | 7.9° | 7 to 9° [A] | right |
| Trunk is highest in front at | 0.43 of the stride | 0.10 | over the first hind foot [M], 0.1 to 0.2 | right. It rocked against the legs |
| Pelvis tilts | 2.2° | 13.5° | 15 to 16° [G] | 1.5° short |
| Neck against trunk | about 22° | 6.9° | 8 to 16° [A] | 1° too quiet, for what a round adds to it. The neck pumped |
| Neck tilts | 23.1° | 10.7° | 5 to 11° [A] | right |
| Head tilts | 6.4° | 6.9° | 6 to 14° [A] | right |
| Poll up and down | 9.9 cm | 23.9 cm | 18 to 28 cm [A] | right |
| Withers up and down | 13.7 cm | 15.6 cm | 13 to 23 cm [A] | right |
| Croup up and down | 18.1 cm | 18.9 cm | 16 to 24 cm [A] | right |
| Knee folds by | 62° | 80° | 80 to 96° [F] | right |
| Sole of the swinging forefoot | 19 cm up | 32 cm up | about 31 cm [M] | right |
| Each foot stands | 29 % | 39 %, was 29 | 38 to 43 % [B E, between two speeds] | right |
| Stride | 0.60 s | 0.60 s | 0.55 to 0.61 s [B E] | right |
| Order of the feet | 0, 0.23 and 0.23, 0.47 | same | 0, a pair, one | right |
| Slip of the hoof | 6.5 mm | 6.5 mm | our own rule: below 10 mm | right |

### Canter in a round that is really ridden

The table above is a horse by himself on a straight line. In a round the wave of his mood, of the hand, of the weight and of the turn lie on top of that one, and nobody had looked at the sum. 25 December 2026, version 26, a good rider: ring 1, seed 1 | ring 2, seed 2 on the horse with the busiest neck. The middle stride out of 41 and 37 between the fences; what a turn adds from the beginning to the end of a stride is taken out.

| In one stride | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Hips roll | 16.2°, 15.3° | 9.3°, 8.9° | 7 to 9.5° [G] | right. He waddled |
| Hips turn | 11.7°, 11.9° | 4.8°, 5.4° | 5.2 to 7.2° [G] | right |
| Hips against the saddle | 14.0°, 12.5° | 4.4°, 4.5° | – | |
| Hips tip | 21.4° in Paris | 16.7°, 16.7° | 15 to 16° [G] | .7° too far. In flow they closed and opened by 6° on top of the wave |
| Trunk tilts | 10.6°, 10.8° | 8.8°, 9.2° | 7 to 9° [A] | right |
| Neck tilts | 12.0°, 14.6° | 10.2°, 11.3° | 5 to 11° [A] | right |
| Poll up and down | 29.0, 30.1 cm | 25.6, 26.2 cm | 18 to 28 cm [A] | right |
| Withers up and down | 19.3, 12.8 cm | 18.7, 12.3 cm | 13 to 23 cm [A] | right |
| Nose in front of the plumb line | 4.6°, 5.3° | 14.6°, 15.2° | 11 to 38° in photographs of show jumpers | right |

- **What added up.** A horse in flow rolled his hips by 13° on top of the wave of the stride and always to the same side, whatever lead he was on. Now it is 1°, and it shows in his neck, his ears, his tail and his spring.
- **The neck pumped.** A rider who brings him back on every second stride, and most do that in a turn, had the neck go up by 13° and down by 10. It now stands where the hands are over two strides (`bows` in `web/horse/gait-change.ts`). The jaw and the ears still answer at once.
- **The neck after a landing.** It hung at 16 to 25° for a second and a half, where photographs show 32 to 48°. It is at 27° after 0.6 s and at 31° after 1.5. Between the fences it stands at 36° on the average, it was 32.
- **Between two steps.** The ride goes in steps of 1/120 s, and most pictures of a screen lie between two of them. The tests looked at whole steps alone, so nobody saw what happened there. `tools/shoot/even.ts` draws 240 pictures a second and says how far each of 104 places on horse and rider is off a smooth line: `npx tsx tools/shoot/even.ts '{"rider":"near","seed":3,"land":203,"from":2640,"to":2700}'`. Up to 3 mm nobody sees; an ear that flicks has 5 to 9. Whoever adds something that starts with an event, counts ticks or asks for `Math.floor` of the clock should run it once over such a moment. A body that is worked out in steps goes on between them as it was going (`web/people/ride-carried.ts`), and a number of the ride that moves by more than .06 in a step is drawn in steps (`flows` in `web/pose.ts`).
- **How a hoof comes to rest.** It runs out into its print within six ticks, from the speed that it had a tick before the touch: under 1 cm at a walk, about 5 in a canter, up to 9 as he takes off out of a gallop (`settles` in `web/horse/touchdown.ts`). When he falls from one gait into the next, the hoof that was coming down stands, though the ride lifts it once more (`holds` in `web/plant.ts`).
- **The ground under his trunk.** Across country the trunk goes by the mean of 1.8 m of ground, taken from heights every ten centimetres. Those places were counted from the middle of the map, so a turn by a hundredth of a degree a kilometre away slid them by twenty centimetres, and near the edge of a bank crossfall went up and down by two degrees from tick to tick. The heights now come from a net of ten-centimetre squares with straight lines between its corners (`evenGround` in `web/horse/field-form.ts`): the mean is the same whichever way the places fall, and he is over the same corners for many ticks, so most of them are worked out once.
- **A no.** The core takes the fence, the gait he was asked for and a good part of his speed away in one tick. What the body does with that is counted from what he was really doing: whoever still trotted lets a trot run out and not a canter (`life.ts`), whoever had not yet begun with the fence has nothing to let go of (`pair.ts`), and one who drops out of a slow canter to a halt goes on from the speed he was drawn with (`gait-change.ts`). The rider goes by the metres to the fence, and those leap when he sees it late or loses it: `goesBy` takes him over in a third of a second. Behind a fence `crossed` remembers the rail that the hind feet are still over. `tests/horse/refuses.test.ts` looks at it 240 times a second.
- **From one gait into the other.** On riding 26 the wish for a gait and the last 0.44 m/s before a halt go from one tick to the next, and the back went with them: the croup fell 3.6 cm faster in one tick than in the one before, the dock 5.1 and the nose 4.2, where a steady canter has 0.2. `heldTo` and `slowed` in `web/horse/gait-change.ts` let both run out over a third of a second, and the most is 0.8 cm now. `tests/gait/steps.test.ts` watches all of them.
- **What a whole round of Paris showed** (`tests/gait/round.test.ts`, 1.60 m, twenty moments at which the core changes something from one tick to the next). Falling back into the trot in the stride in which he had struck off took the raised neck away at once: 11 cm at the head, 5 at the croup. It lets go over a third of a second now. A falling rail takes more than half of his rhythm in one tick, and step, mane and tail went with it: that runs out like the hand does (`steady`). Who trots on right behind a fence gets two centimetres of height from the core a second time and loses them in one tick (`liftOf` in `stride-behind.ts`). The most that is left on the flat is 1.0 cm at the head.
- **Into the ring he hung his neck.** The core gives the walk a frame of .22 and the trot one of .33 where a good canter has .50, and measured by the canter that was a horse who has come apart: neck at 24° on the average of the walk and at 14 to 20° in its lowest moments, trunk 6 cm lower. Each gait has its own mark now (`low` in `aids.ts`): 31° on the average of the walk, 20 to 26° in the lowest moments, and the trot 31° instead of 28°.
- **Into the canter he lay flat.** On riding 26 leg and hand ask for it one to two seconds before the hind foot comes on which he can strike off, and nothing showed of it: he ran out of the trot and grew longer. Now he gathers himself for that long, grows shorter and carries the neck higher, and over the first stride he goes uphill, by 4 to 6° more than in the trot (`manage` in `web/horse/pace-change.ts`).
- **Half a step is no walk.** Who is sent on out of a halt and stopped again within six tenths of a second has not stopped twice (`halt` in `web/horse/gait-change.ts`). Up to then he sat down for the second halt as for the first, from .03 m/s, and his croup fell by 4 cm in one tick.
- **Without time to get ready.** Who asks for two gaits at once, or sends him on while he is still stopping, had the croup go up by 4 to 7 cm in one tick and by 14 in a tenth of a second, and the withers by 3 as he trotted off after three steps. Whether he is to go at all now has half a second of its own (`GOES` in `web/horse/gait-change.ts`), and what belongs to one gait runs out with the share that is left of it. `tests/gait/steps.test.ts` rides that way as well (`sharp` in `tools/gait/flat.ts`).
- **One stride in ten was too much.** The middle one of all strides had the croup go up and down by 18 cm in Paris, but every tenth by more than 25, and tail and rider with it; real are 16 to 24 [A]. At first only what was beyond 11 cm down and 6 cm up was held back (`levelled` in `web/horse/stride-behind.ts`): the middle one had 16.5 cm and the tenth 23.6.
- **A lift between two floors.** That was a lid, and each horse on his own body showed what it did: the wave under it was twice as large as what was let through, so the croup went up in a tenth of a second, stood still for as long, fell and stood still again. Selene's fell at 4.7 m/s and then stood dead at 1.48 m for a fifth of a second. A round wave spends 20 % of its time in the lowest tenth of its way, hers spent 40 %. From riding 26 on it is a curve (`asinh`): the farther it wants to go, the less of it he gets, and it never stands. The parts that throw the croup up with the stride (`quartersOf`, and `flow` in `web/horse/aids.ts`) were square waves too and are round now. She has 24 % and 3.8 m/s, and still goes up and down by 22 cm. `tests/gait/roll.test.ts` holds it for three horses.
- **The walk stood still in the back.** On a long rein the sign for a horse who has come apart took six tenths of the swing out of him, at the walk too, where a long rein lets him swing most. The hips rolled by 2.2° at 1.3 m/s and now by 7 to 9°, real are 8.5 to 10.5 [G]; against the way he goes they turn by 9 to 10° instead of 4, real are 7.7 to 9.7 [G]. A trot that is brought back to a walk keeps half its swing for the two seconds that takes, and had none.
- **A corner behind the saddle.** A croup that sinks by 8 cm at the canter took the loin only half of the way with it, and the skin made up for the rest within a hand's breadth: 23 to 34° of corner in every stride, on the flat and over every fence. The loin is now held where it meets the croup (`lumbar` in `web/anatomy.ts`) and the way to the saddle takes it up, 16° at the sharpest place. `tests/gait/back.test.ts` watches it. This one is a repair of the body and goes for old rides too.
- **A horse who hangs on one rein** went over by 11° on a straight line and stood at 2 to 5° in a right turn in Paris that needs 16, so he looked stiff on one rein and drunk on the other. The sign for it (`hang` in `web/horse/aids.ts`) leaned three times as far as he does for the whole of a turn. Now the body stands over the feet as the turn asks for: 1.5° beside it on the average of 84 strides in two rounds, 2° short in right turns and .6° over in left ones. That he hangs still shows in his quarters, which go out, and in the bend of his neck.
- **The rest only from riding 25 on**, where the hand, the leg and the weight have a share in it. Rides from before look as they did.
- `tools/gait/round.ts` is the whole laboratory of `tools/gaits.ts`, joint by joint, on rounds that are ridden. On riding 26 in Paris the canter stands in every real range but two, each less than a degree too much: hips roll 10.2°, neck tilts 11.6°.
- `tools/gait/body.ts` measures it, `tools/gait/flat.ts` is a ride with every gait and no fence, `tests/gait/stride.test.ts` watches it.

### All six in a round, each on his own body

The table above is Thalia, and the one of the six horses further down is a straight line. What the two add up to nobody had measured. 25 December 2026, riding 32, a good rider at 1.40 m in Paris (`tools/gait/round.ts` with `"horse"` and `"style"`), the middle one of 19 to 23 strides, in the order Thalia, Orion, Sienna, Selene, Mistral, Vesper:

| In one stride of the canter | Before | Now | Real |
| --- | --- | --- | --- |
| Trunk tilts | 9.5, 6.3, 6.2, 13.9, 6.6, 11.2° | 8.9, 6.5, 5.7, 10.8, 6.6, 9.9° | 7 to 9° [A] |
| Hips tip | 17.6, 14.9, 13.4, 22.9, 13.0, 19.6° | 17.1, 15.0, 13.0, 19.5, 13.5, 18.2° | 15 to 16° [G] |
| Hips roll | 10.9, 9.2, 9.1, 11.3, 17.5, 9.0° | 10.9, 10.1, 10.4, 10.8, 12.9, 9.9° | 7 to 9.5° [G] |
| Croup up and down | 13, 7, 13, 17, 7, 15 cm | 17, 12, 14, 18, 11, 18 cm | 16 to 24 cm [A] |
| Withers up and down | 23, 16, 19, 25, 17, 25 cm | 23, 18, 19, 24, 18, 24 cm | 13 to 23 cm [A] |
| Neck tilts | 8.3, 13.5, 1.5, 8.8, 10.9, 3.2° | 13.1, 13.4, 12.0, 14.2, 12.3, 12.3° | 5 to 11° [A] |

- **Three signs held the croup still.** A collected, a strung-out horse and one on the forehand each press the croup down in the moment in which the back goes up, so that one sees it from behind (`aids.ts`). Every horse has a little of one of them all the time: at a trot that nobody had gathered yet the croup had 3.5 cm left, real are 8 to 10. From riding 26 on they take a third of that, and only who is collected as far as it goes keeps his level croup. A good round of today is ridden at a frame of .7, and on riding 22 that was .47.
- **A style is a share and not a second stride.** `strideOf` in `style-table.ts` keeps eight tenths of what is each horse's own in back and bounce and a third of it in the roll, and `rock` and `croup` are nearer to one.
- **The neck stood under a ceiling.** No neck stands steeper than 77° (`stands` in `pair.ts`), and Sienna and Vesper, who carry theirs high, touched that all the time: the neck did not move for a whole round. The wave of the stride goes on under it now. It tilts by 1 to 3° more than the real range. With a beat of its own that was gone, but then the hands of the rider, which go with it, jerked or stood still.
- `tests/gait/real.test.ts` holds four of them within a quarter of the real range, and the croup at the trot.

### Fast canter at 7 m/s and gallop at 9.5 m/s

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Trunk tilts, 7 m/s | 5.0° | 8.4° | about 11° [I], 7 to 9° at 5.8 m/s [A] | a little low |
| Back between trunk and pelvis, 7 m/s | about 4° | 7.5° | up to 8.6° at the loin [H] | right |
| Withers up and down, 7 m/s | 13.7 cm | 17.8 cm, was 13.8 | 18.5 cm [I] | right |
| Each foot stands, 7 m/s | 30 % | 30 % | 31 % [E] | right |
| Trunk tilts, 9.5 m/s | 5.0° | 13.2° | about 13° [I] | right |
| Withers up and down, 9.5 m/s | 13.7 cm | 16.0 cm | about 16 cm [I] | right |
| Each foot stands, 9.6 m/s | 22 % | 27 %, was 22 | 26 to 27 % at 10 m/s [E] | right |
| Stride, 9.5 m/s | 0.54 s | 0.54 s | 0.50 s at 10 m/s [E] | a little slow: simulation |

### The gallop of a whole ride across country

25 December 2026, riding 27, a good rider over the hills of the Highlands (land 206). The middle one of eight strides each, ten to eleven metres a second, away from the fences. `npx tsx tools/gait/gallop.ts` measures it, `tests/gait/gallop.test.ts` watches it.

| In one stride | Before | Flat | Uphill | Downhill | Tired | Real |
| --- | --- | --- | --- | --- | --- | --- |
| Poll up and down | 48 cm | 25.5 | 25.1 | 22.5 | 31.7 | 18.5 cm at 16 m/s [AA], 18 to 28 at the canter [A] |
| Nose up and down | 55 cm | 38 | 37 | 34 | 43 | 28 cm at 16 m/s [AA] |
| Neck above level, withers to poll | 3° | 25° | 14° | 28° | 12° | 20 to 24° [AA] |
| Face ahead of the plumb line | 9° | 35° | 27° | 45° | 25° | about 54° in a race [AA] |
| Hips tip | 31 to 35° | 25° | 26° | 25° | 26° | the loin alone moves by 7.2° at 8 m/s and .55° more for each metre a second [BB], so about 9 here, on top of the 13° of the trunk |
| Croup up and down | 16 cm | 17.5 | 18.8 | 11.4 | 20.0 | 14.5 cm [AA] |
| Trunk tilts | 13° | 13° | 13° | 13° | 13° | about 14° [I] |

- **The head dived by half a metre in every stride.** Crest and back became one line, by eye, and two signs of the arena lay on top of it all the time: a gallop is long and on the forehand by nature, and measured from a good canter every gallop looked strung out and heavy in the hand (`ridden` in `web/horse/aids.ts`). Now neck and head pump together in the wave of the trunk (`trunkWave`), lowest over the forelegs.
- **Uphill, downhill and tired looked the same**, because the neck was as low as it goes on the flat already. On a slope of a tenth a real trunk moves hardly differently; the legs reach less far and step a little quicker, and the hind legs stand longer [CC]. That is the business of the riding core. What the pose shows is where he carries neck and head.
- **Tired** began in the last seconds of a ride. Now it grows from the time when he has six tenths of his strength left. Tired horses take fewer strides and stretch less [DD], and the trunk goes up and down by 3 cm more: here by 3.5.
- **Downhill a hind foot was 12 cm higher from one tick to the next** as it left the ground, and the stifle shut by 38° in a sixtieth of a second. The core counts the height of the ground behind him twice there and forgets it within a tenth of a second. `twiceHill` in `web/horse/gait-limb.ts` takes it off again.
- A stride lasts .53 to .55 s, real ones .48 to .50 at this pace [CC E]: simulation.

### The figures of the dressage horse

25 December 2026, riding 29, a Grand Prix Special that is ridden with reins, legs and weight alone (`aids` in `tools/riding/dressage.ts`), the middle stride of each figure. `npx tsx tools/gait/court.ts` measures it, `tests/gait/court.test.ts` watches it. "Trunk" is the mean of withers and croup.

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| **Piaffe**, trunk up and down | 13.8 cm | 7.0 cm | 6.9 ± 2.1 cm [EE] | right |
| **how far he sits**, croup below that of a standing horse | 4 cm, he stood | 15 cm | no height found. The hind legs give by 7.8 % of their length, more than in passage and trot, the forelegs by 1.5 % [EE] | right by the order: piaffe, passage, trot |
| he goes uphill, croup to withers | 3° | 13° | – | by eye |
| neck above level | 36° | 52° | – | by eye. The poll is the highest point |
| hips roll | .2° | 3.5° | – | by eye. The back swings |
| forefoot, hind foot come up | 37, 27 cm | 39, 28 cm | the middle of the other cannon, about 36, and just above the fetlock [FF] | right |
| **Passage**, trunk up and down | 9.3 cm | 9.6 cm | 11.1 ± 1.7 cm [EE] | right, a little low |
| goes on | 1.18 m/s | same | 1.2 to 1.9 m/s [FF] | slow: simulation |
| **Collected trot**, trunk up and down | 7.4 cm | 7.6 cm | 7.7 ± 1.5 cm [EE] | right |
| in the air | 2 % of a stride | same | 9.1 %, in the passage 4.8 % [FF] | none to speak of: simulation |
| **Extended trot**, stride | 3.48 m | same | 3.55 m [GG] | right |
| **Collected canter**, stride | .62 s | same | .63 s, in the air for .01 s of it [HH] | right |
| croup up and down | 6.6 cm | 10.4 cm | no figure found. 16 to 24 cm at 5.8 m/s [A] | by eye, it hung on a rail |
| **Pirouette**, stride | .65 s | same | .88 s, four beats and no moment in the air [HH] | too quick: simulation |
| **Extended canter**, nose ahead of the plumb line | -1.3° | 9.7° | in front of it, by the rules of the sport | right |
| **Extended walk**, stride | 2.07 m in 1.12 s | same | 1.93 m in 1.06 s [II] | right |
| Working trot and medium walk, neck above level | 28°, 17° | 33°, 25° | – | by eye. He hung it |

- **He stood in the piaffe.** What gathers a horse hung on his pace, so that nobody stands in a halt like one in the passage, and in the piaffe the pace is nought. Now it hangs on whether he is gathered in trot or canter (`gathered` in `web/horse/schooled.ts`), and the neck no longer falls by 14° on the way out of the piaffe into the passage.
- **No horse is strung out at .32.** The core of riding 29 calls that the frame of one whom nobody gathers. Measured by the numbers of the arena he was half come apart at every walk and every working trot.
- **The croup** has a wave of its own at the canter and in the passage, as a jumper has it (`web/horse/stride-behind.ts`), only smaller.

### Trot at 3.3 m/s

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| **Head** | **down once in a stride** | twice, alike | twice, alike | right. Once is what a vet looks for to find a lame forelimb |
| Poll up and down | 15.4 cm | 7.4 cm | 7 to 11 cm [A C] | right |
| Head is lowest at | – | 42 % of the time a forefoot stands | 46 to 47 % [C] | right |
| Withers, croup up and down | 10.0 cm | 9.4, 10.8 cm | 8 to 10 cm [A C] | croup a little much |
| Neck, head tilt | 5.6°, 7.4° | 4.0°, 4.5° | 2 to 6°, 3 to 7° [A] | right |
| Trunk tilts | 0° | 1.7° | 1 to 3° [A] | right. It rises in front in the first half of each contact, as the saddle does [S] |
| Fetlock moves, fore and hind | 79°, 77° | 79°, 86° | 76 to 89°, 84 to 94° [D] | right |
| Forefoot stands, hind foot | 40 % | 49 %, 40 %, was 40 | 46 to 52 % [C], 37 to 43 % | right |

### Walk at 1.5 m/s

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Trunk tilts | 0° | 6.1° | 4 to 8° [A] | right |
| **Head** | highest over the forefoot | lowest there | lowest at 46 % of the time a forefoot stands [C] | right. It nodded the wrong way round |
| Poll up and down | 11.5 cm | 7.4 cm | 8 to 16 cm [A C] | a little low |
| Withers, croup up and down | 4.8, 4.9 cm | 3.3, 7.7 cm | 3.3 and 7.9 cm [C], 7 and 10 cm [A] | right |
| Neck, head tilt | 7.4°, 10.0° | 12.2°, 10.7° | 7 to 13°, 5 to 13° [A] | right |
| Fetlock moves, fore and hind | 85°, 76° | 59°, 66° | 53 to 63°, 54 to 67° [D] | right |
| Each forefoot stands | 63 % | 63 % | 65 % [C] | right |
| Stride | 1.05 s, 1.58 m | 1.28 s, 1.93 m, was as before | 1.3 s [C] | right |

### From behind

What the player looks at for most of a ride. "Before" is the build of 23 December, noon, "stiff" the one before the back learned to swing on the 24th. The waves stand in `web/horse/gait-rear.ts`. All numbers without `odd.ts`, which adds a few per cent of chance to them.

| | Before | Stiff | Now | Real | Verdict |
| --- | --- | --- | --- | --- | --- |
| **Walk** pelvis rolls | 4.0° | 8.4° | 9.0° | 8.5 to 10.5° [G], 13° at the points of the hips [R] | right |
| pelvis turns | 4.7° | 7.0° | 6.8° | 7.7 to 9.7° [G] | a little short |
| pelvis tips on the trunk | 2.0° | 7.6° | 8.2° | 6 to 8° [G] | right |
| **back bends sideways, across the saddle** | – | 5.4° | 11.3° | 10.5 to 13.5° [G] | right |
| place under the saddle rolls | 1.0° | 1.0° | 7.5° | 4° at the withers to 13° at the hips [R] | right by where it lies between the two |
| loin moves against the croup | – | 56 mm | 45 mm | 30 to 33 mm [O] | too much |
| **Trot** pelvis rolls | 6.0° | 9.0° | 11.0° | 5.9 to 12.9° [N] | right |
| pelvis turns | 5.9° | 3.9° | 4.1° | 3.1 to 6.6° [N] | right |
| pelvis tips on the trunk | 1.1° | 5.7° | 5.6° | 5.0 to 10.5° [N] | right |
| **back bends sideways** | – | 3.7° | 7.6° | 6.0 to 8.6° [G N] | right |
| place under the saddle rolls | 0.4° | 0.4° | 4.3° | 3.1 to 5.8° [T] | right |
| loin moves against the croup | – | 28 mm | 25 mm | 20 to 24 mm [O] | right |
| **Canter** pelvis rolls | 5.7° | 7.7° | 8.5° | 7.0 to 9.5° [G] | right |
| pelvis turns | 5.5° | 8.1° | 6.5° | 5.2 to 7.2° [G] | right |
| **back bends sideways** | – | 2.5° | 8.8° | 8.0 to 10.6° [G] | right |
| place under the saddle rolls | 1.2° | 1.2° | 7.0° | at most 7.8° [U] | right |
| body swings about its middle | – | 4.3° | 6.0° | 5.5 to 8.0° [G] | right |
| Hocks and hind feet apart, trot and canter | 33 cm | 28 and 25 cm | same | no figure found | right by eye |

- **Where it bends.** The skin goes over from the ribs to the withers and to the loin along the whole saddle (`share` in `web/horse/rig-bend.ts`): only what lies under the rider's seat stays with one bone. Pommel and cantle give with it by a few millimetres. A real tree does not, but it slides on the skin, and that cannot be told from this at two metres.
- **The place under the saddle** turns about the line of the vertebrae (`ribWave`): the belly swings below it, the withers do half of it. The numbers of this movement stand in `actor.way.back` after every pose, for the rider: rise, push and across in metres, roll, side, turn and tilt in radians.
- **The canter from behind** (`web/horse/stride-behind.ts`, from version 22 on). Croup and withers of the wave of the back went up and down together by 20 cm, and from behind that is a horse on a lift. The croup now goes 23 cm, 16 to 24 are real, and the side of the leading hind leg is carried high while it swings through and drops when it takes the weight. The withers stay as they are: 2 cm more pull the foreleg out of the body.
- **Which side sinks.** The hip of the leg in the air sinks at walk and trot. [P] says so in words and in a formula for the trot. [G] prints the curve of the roll the other way up, we took it for a matter of sign. The canter has no second source, so its roll follows the feet.
- **In a turn** the back bends inwards from the poll to the dock. [G] measured 5 to 6° of bend and the tail end of the pelvis 3 to 5° to the inside on a 9 m circle. A horse that has lost its balance (`St.Balance` below .8) lets the quarters drift out.
- **Muscle.** `pushing()` tightens the quarter whose foot is down and behind the hip and lets the other one hang. The size of it is by eye.

### Jump: the 0.95 m upright of the schooling round, at 6 m/s

Only the legs over the fence have a printed range here. Laboratories publish joint angles for a 1.0 m fence [J]. The rest was laid beside Muybridge's jumping horse [Q], twelve moments from the last stride to the hind feet on the ground: `horse/motion2/jump-muybridge.png` with the production pictures.

| | Ours | Real | Verdict |
| --- | --- | --- | --- |
| Knee folds by, at most | 117° | 117 to 131° [J] | right, at the low end |
| Forearm on the way up | level, −2 to 6° | level or above [Q, and any judge] | right. Over the rail it comes down to 14° below level |
| Hind feet stand for the push | 208 and 92 ms, over the oxer 142 and 0 ms | both 0.2 to 0.3 s [J] | **the second hind foot hardly pushes: simulation** |
| Lands | trailing fore, 67 ms later leading fore, hind feet 375 and 517 ms | same order [Q] | right |
| Takes off before, lands behind | 2.74 m, 3.41 m | no source opened | – |
| Trunk | 21° up, 27° down | no source opened | – |
| Back between trunk and pelvis | −5 to 11°, before −2 to 3° | no source opened | rounds over the rail, opens behind it |
| Neck against trunk | −41 to 7° | no source opened | goes down and out, comes up as a counterweight |
| Biggest turn of a joint in 1/60 s | 27.2°, left knee just after take-off | – | fast, no jump |

`web/horse/jump-form.ts` holds the shape, written in seconds from the take-off and in shares of the flight, so that it fits an arc of 0.5 to 1.0 s with a short push or with the 0.2 s of the coming core. Four numbers from 0 to 1 say how the jump went. All at nought is a good one.

| Number | Looks like | Comes from |
| --- | --- | --- |
| `deep` | steep, short in the neck, forelegs hang | `JumpReport.off` below 0, all of it at 0.70 m |
| `long` | flat, neck and nose stretched out, forelegs reach | `off` above 0, all of it at 0.80 m |
| `tired` | low, hollow, hind legs trail | `St.Tank` from .45 down to .10, `impulsion` below .35 |
| `over` | rounder and tighter, quarters thrown up | `up` against what the height needs, all of it at 1 m/s more; .4 more after a rail was touched |

`formOf()` makes them, and `formAt()` for any moment of a ride from its events. `web/horse/feature.ts` asks before every pose, so a replay, slow motion and a seek backwards show the same jump. The core reports `Chip` and `LongSpot` after the take-off of the same tick: they count only for that fence. Rides from before revision 22 keep the good jump. The hooves belong to the core: `hoofForm()` moves one by up to about 30 cm in a jump that went wrong, only where it is more than 25 cm from every rail, and `tests/horse/hoof-room.ts` holds the picture to that.

### Over a fence, from riding 25 on

In the arenas the picture goes three steps farther than the core. All of it is a formula of the time to and from the first touch, in `web/jump/`, and neither the judged height of a hoof over a rail nor a fault or a time depends on it. `npx tsx tools/jump/joints.ts` prints the joints tick by tick, `tools/jump/smooth.ts` the largest jerk and every hoof that slides, `tests/jump/` holds the numbers. Paris at 1.50 m, before and now:

| | Before | Now |
| --- | --- | --- |
| Croup at the lowest, in the push | 1.20 m | 1.30 to 1.39 m |
| Hind hooves behind their place in the core, once clear of the rail | 0 | up to 34 cm back, 9 cm out |
| Second forefoot after the first | 25 ms, 25 cm in front of it | 58 ms, 41 cm |
| Knee of the leading foreleg under weight | 135 to 150° | 168 to 171° |
| Withers in the first .075 s of the landing | nearly down already | sink by 12 cm |

- **Take-off** (`takeoff.ts`): the forelegs throw the forehand up, so he pushes off bent hind legs and does not sit. The lift follows the last stride, not the metres to the fence, so it meets the flight without a step. The neck comes up with the forehand and reaches ahead again under the push (`stretches`): 25 to 35 degrees over the line of the back .15 s before, 13 to 19 as he goes off, 8 to 14 a tenth of a second later. Against the ground it never stands steeper than 55 degrees; that was 65, like a swan. In a slow, steep jump close under the fence the neck gives way (`bows`) and the croup is kept up behind the saddle (`keeps`). Without that he went off like a horse that rears. The higher neck that he carries between two fences goes with it and comes back once he canters on (`carries`).
- **In the air** (`flight.ts`): one foreleg is carried a little farther out than the other. Behind the last rail the hind legs open back, up and apart. They never go back faster than the rail goes away.
- **Landing** (`landing.ts`): the forelegs open forward and swing back as they are set down, the knee is locked, and the trunk stays high until the first foot stands. Which leg leads is read from the feet, because he may choose the other lead in the air.
- **The rider**, from riding 26 on (`people/ride-aids.ts`): the state says how far he is from his balance and no longer how far he is folded. Trunk 50 to 60° forward on the top, 30 to 45° at the first touch, upright half a second later. Up to 11 cm behind his balance he folds a little less, and only beyond that does he look left behind, where the game says so too. The fold begins with the forehand: 26 to 36° forward when the horse goes up (it was 19 to 28). Left behind he stops half way in it, falls back on the cantle with long arms (3 to 20° on the top) and gets hold of the horse again before it lands. The horse says so too (`jabbed` in `together.ts`): head up, back hollow, ears flat, jaw open for as long as he hangs there. `tests/jump/rider.test.ts`.
- **How it came together**, from riding 30 on (`together.ts`): the state has a number for it, 0 to 1 (`St.Together`). Above .42 he bascules more, reaches down over the top, opens wider behind, lands softer and goes on with a long neck, ears and tail up. Below .32 he is flat and stiff in the neck. Nothing else says so.
- **The touch** lies between two ticks. `slack` in `landing.ts` gives the clock of the ground what it lacks, or trunk and hooves hesitate for up to 8 ms. The core also lets the trunk stand still for that long while it tips forward (`tips`), and the arch of the neck stopped dead there. The croup fell by 25 mm in that tick after 9 in each one before, behind a water it stopped in the air, and the tail whipped 12 cm forward. Now no point of the back changes its way by more than 5 mm from tick to tick, the poll by 12.
- **A rail** that a leg touches makes him snatch up that leg (`flinch`). Drawn legs and rails agree with the core: over 65 jumps no cleared rail is cut deeper than a brush of 3 cm (once 6), and every touched one is reached. Near a rail a hind leg is drawn 3 cm and a foreleg 7 cm higher (`spares` in `flight.ts`), because the core judges a point and a shin is thick, and close under a fence the cannon still hangs when the knee is over. `tools/jump/rails.ts` measures it for any round. The front rail of an oxer lies 11 cm lower.
- **The tail behind a fence** (`tail-calm.ts`), from riding 25 on: it may stream up behind him while he falls, because the air comes from below then. But the nine ropes went on up when the quarters dropped, and for a quarter of a second it stood beside the rider like a hook. The finished lines are laid once more from the dock down: no piece rises steeply, and from the way down until he canters on the tail stays behind his quarters. Ends over the croup at most 25 cm (was 64), to the side 21 (was 46), below the croup again .35 s after the touch. Turns, standing and walking are as before. `tests/jump/tail.test.ts`.
<a id="a-refusal-at-speed"></a>
- **A refusal at speed** (`web/jump/stop.ts`), from riding 25 on: the core slows him down by up to one and a half times his weight and lets the hind feet stand where they happen to be, two metres behind him. Now both hocks come under his belly in one hop of .17 s, 36 and 44 cm behind the core's place, he sits down on them and hangs 17 cm back over braced forelegs for as long as he slides, and then his weight comes forward again. The harder he was going, the more of it: below 2.6 m/s nothing, all of it from 4.6. The four hooves plough up sand (`furrows`, `plough` in `thrown.ts`). If he says no in the middle of the push, the lift of the forehand runs out over the start of the next stride: his croup fell by 21 cm from one picture to the next. `tests/jump/stop.test.ts` measures a stop out of 5 m/s, which `tools/jump/refusals.ts` finds on any riding.
- **The skin before the elbow** (`elbow.ts`), on every riding: on the disk the shares of the joints change from breast to forearm within two centimetres, and the skin tore open there when a foreleg reached. They are spread over the skin once at loading, a span round the fold and nowhere else. Leave out what hangs within 16 mm of the middle, the strap runs there.

## How a leg hangs on the body

From version 22 on, and in the country from 21 on. No bone holds a foreleg to the trunk. The blade turns about its upper border on the ribs, so the point of the shoulder goes round on a circle: up and forward with the leg, down and back until the hoof leaves the ground (`glide` in `web/limb.ts`). Behind him the hoof rolls over its toe before it leaves the ground, 50° at the end (`rollOver` in `web/horse/gait-limb.ts`). The toe stays where the core has it. In front the core swings the forefoot up to 15 cm farther than where it will stand. The picture takes that off again (`overshoot`).

Before that the top of the leg was simply drawn towards the hoof. How far it is out of its place, in centimetres, on version 23, fore from the circle and hind from the socket (`npx tsx tools/shoot/trace.ts`):

| | Fore, before | now | Hind, before | now |
| --- | --- | --- | --- | --- |
| Walk | 12.1 | 5.4 | 5.8 | 3.3 |
| Trot | 13.2 | 7.7 | 6.9 | 3.3 |
| Canter, 6.4 m/s | 10.3 | 4.6 | 14.3 | 6.5 |
| Three jumps of a round | 14.5 | 9.1 | 20.2 | 9.9 |

What is left comes in the last hundredth of a second before a forefoot lands, and in the first stride of a canter.

## The fetlocks

In every stance the fetlock sinks: the pastern lies down over the coffin joint while the hoof stays flat, and comes up again as the weight goes. Before, pastern and hoof were one bone and the horse went on stilts: 1.1 cm in the canter, 1.2 to 1.8 cm at a landing. `web/horse/fetlock.ts` makes a damped spring of it (11 radians in a stance, damping .38 of critical) under what this foot carries: the weight, how short it stands, walk or canter, leading or trailing, the turn, and at a landing how fast he came down. It is a formula over the state and the share of the stance that has gone, so a replay, a seek and a step back show the same horse. `tests/horse/fetlock.test.ts` prints this table. A pastern stands at 62° in the halt.

| | Fetlock sinks | Pastern to the ground | Angle at the back of the joint | Measured |
| --- | --- | --- | --- | --- |
| Walk, fore | 1.4 cm | 51° | 229 to 232° | 216° [V] |
| Trot, fore | 3.1 cm | 40° | 238° | 232° [V] |
| Canter, leading fore | 4.7 cm | 31° | 241 to 246° | 228° [V] |
| Canter, trailing fore | 6.3 cm | 23° | 255 to 258° | 238° [V] |
| Canter, hind | 4.9 cm | 30° | 235 to 242° | trailing one faster and farther [B K] |
| Landing after 1.0 m: first fore, second fore, hind | 6.5, 5.9, 5.5 cm | 22, 25, 27° | – | – |
| after 1.3 m | 7.4, 6.9, 5.9 cm | 17, 20, 25° | 277, 274, 241° | no number found. 250° at the gallop [V] |
| after 1.5 m | 8.0, 7.6, 5.7 cm | 15, 17, 26° | – | – |

- **Our zero lies 13 to 16° higher than that of [V]**, as the walk shows: we count between the centres of the joints, they between marks on the skin. Taken off, the trot is 6 to 9° short of theirs and the canter within 7°. **At a landing we are some 12° beyond their gallop.** That is on purpose, after photographs, in which the pastern of the first forefoot lies nearly level. Nobody measured it at a fence of this height in anything we could open.
- Lowest at .40 to .55 of the stance. The angle goes with the force on the foot [W], and that is highest near the middle.
- The walk has two tops, trot and canter have one [D].
- At a landing the first, trailing forefoot gives most, then the leading one, then the hind feet. Trailing fetlocks open more, and more at the landing than at the take-off, in four horses over 1.1 m [X]. The trailing foreleg has the larger moments in its flexor tendons [Y]. One study gives the leading one the larger impulse [Z]: ours stands longer, too.
- Fastest turn of a pastern on its hoof: 13 to 15° in 1/120 s, right after the touch of a landing. The hoof itself does not move for it: it slides as much as before.
- When the leg gets too short for its place (`short()`), the heel comes up sooner and the pastern stays up. So nothing pulls at the shoulder.
- Rides from before version 22 that go on rails keep the stiff fetlock.

What is not right yet: a foot that comes down late in a change of lead starts to give some 30 ms before it touches, because its stance is read from its place and not from a touch. The core knows the touch and could say it. In the swing the hoof does not fold any farther than the pastern: a real coffin joint flexes there as well.

## Each horse its own way of going

`web/horse/style-table.ts`. The core has the length of the stride and where each hoof stands. The table has the rest. All of it is by eye, after types that any horse person knows. Nothing was measured on six horses. The table below is what `tests/horse/going.test.ts` measures on all six in one and the same ride with one and the same body: height of the poll, how far it nods, angle of the nose, how far the withers go up and down, how high the end of the tail hangs, how high fore and hind foot come up. Centimetres and degrees.

| | What it is | Walk: poll, nod, nose, tail, feet | Trot: poll, nose, withers, tail, feet |
| --- | --- | --- | --- |
| Thalia | warmblood of the textbook | 208, 4, -1°, 41, 11 and 11 | 208, 0°, 10, 50, 20 and 20 |
| Orion | thoroughbred: long and low, daisy-cutting | 189, 16, -2°, 46, 9 and 9 | 197, 2°, 6, 57, 15 and 16 |
| Sienna | pony: upright, knees up | 222, 4, 1°, 49, 20 and 14 | 220, 1°, 10, 62, 38 and 25 |
| Selene | dressage mare: nose in, sits and swings | 212, 6, -12°, 39, 15 and 14 | 214, -13°, 13, 49, 27 and 26 |
| Mistral | cob: on the forehand, nose out, tail down, rolls | 195, 12, 4°, 37, 10 and 13 | 201, 7°, 7, 43, 18 and 23 |
| Vesper | hot mare: jogs, nose in the wind, tail up | 219, 7, 14°, 71, 13 and 17 | 216, 14°, 11, 90, 23 and 32 |

**In the canter, from behind.** Neck, nose and knee tell them apart from the rail. The camera of the game is behind them, where the rider hides all three, and there six horses cantered alike: how far the trunk rocks (7.6 to 8.4°) and how far the hips tip (14 to 15°) and roll was one and the same in five of them, because at the canter all of that hangs on the feet. From riding 26 on `rock`, `croup` and `crook` in `style-table.ts` and `ownHips` in `gait-rear.ts` give each his own. `tools/gait/six.ts` measures it on six rides straight ahead, each with his own traits, in degrees and centimetres, here on riding 32:

| | Trunk rocks | Croup up and down | Hips tip | Croup tucked | Hips roll | Quarters to one side | How one knows him |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Thalia | 6.9 | 16 | 13 | -4 | 10 | 1 left | by nothing: even and round, the measure for the others |
| Orion | 4.7 | 11 | 12 | -8 | 8 | 0 | lies flat, covers ground, the croup moves least |
| Sienna | 5.3 | 19 | 12 | 2 | 9 | 4 left | quick and tight, throws the croup up |
| Selene | 9.0 | 19 | 18 | 5 | 8 | 0 | sits down in every stride and comes up in front |
| Mistral | 5.8 | 15 | 11 | -1 | 11 | 3 right | falls from one hip onto the other, low behind and a little across |
| Vesper | 8.3 | 17 | 16 | 1 | 8 | 5 right | tail over the croup, rocks, and is never quite straight |

`tests/gait/six.test.ts` fails when two of them come too close from behind. Real horses of one breed differ by less, these are types.

The test fails when two of the six come closer than a person can tell from the rail. `look` and `jig` are habits: how often he looks about him, and whether he bounces on every foot of the walk and throws his head up when he is held. `styleOf(mount, seed)` makes one from the traits and training of any horse.

## What it feels

`web/horse/reactions.ts` turns the events of a ride and the tick into one set of numbers, the mood, that `pair.ts` adds to the pose. Nothing is remembered between two pictures. At a strength of .3 only somebody who knows horses should see it, at .8 everybody. All of it is by eye, from photographs and Muybridge. No source with angles for a frightened horse was found.

| | What the body does | Lasts |
| --- | --- | --- |
| Look | neck up, poll open, ears like two fingers, higher steps, a snort. From .3 on the head comes out beside the rider, first on one side and then on the other, and he sucks back behind | while `St.LookHow` is above 0 |
| Spook | crouches, the shoulder drops away from the thing, head and neck stay bent to it, quarters swing out, tail clamps, then flags | 1.4 s |
| Stumble | root of the neck falls, nose down and out, then the head is thrown up and the hind legs come under. Behind it is a hip that gives way | 1.8 s |
| Slip | the hip (or the shoulder) over that foot drops, the body falls away from it, neck goes up against it, tail out to the side | 0.9 s |
| Buck | chin to the chest, back like a cat, then the quarters open and twist | 1.3 s |
| Refusal | sits on the hocks, hollow back, head high, jaw open. Out of a canter he slides: see [the jump](#a-refusal-at-speed) | 1.7 s |
| Run-out | neck bent to the hand that holds, shoulder escapes the other way | until he is past or stopped |
| Rail, rattle | a flinch in the loin and the ears, and the leg that touched is snatched up. The next jump is higher (`over`) | 0.6 s |
| Empty | neck low, on the forehand, flat steps, flanks heave | `St.Tank` below .46 |
| Hot | neck up, jaw set against the hand, tail lashes | `St.Heat` above .40, the jaw with `St.Hand` |

Rides from before revision 22 know only refusal, run-out and rail. `tests/horse/reactions.test.ts` holds every reaction to 13.5° a tick for any joint, elbows open to 38°, hocks to 60° and every hoof on the ground to the place the core has for it.

`web/horse/life.ts` is what it does when nothing happens: tail at flies and at the leg before some take-offs, an ear back for the rider, a snort, a shake of the head. A horse at leisure also yawns and rests a hind leg. After work it heaves at the walk and at the halt (`s[12]`, also in old rides). The clock and a number of the horse decide, so it can be reproduced.

**Before the bell.** `web/horse/restless.ts`, from version 26 on, while he stands with a rider. `fret` in `style-table.ts` says how hard that is for him. In ninety seconds Vesper picks up a foot 67 times and scrapes 20 strokes, Sienna 45 and 14, Orion 29 and 4, Selene 10, Thalia once and Mistral not at all. One foot at a time: the weight goes over first, then the foot comes up and is put down where it was. When the bell rings the neck comes up and both ears are on it, on a cob a little and on a hot mare all of it. All of them play with the bit, and the lips stay closed while they do.

**What he looks at.** `web/horse/sights.ts`, from version 26 on, in a ring. Until then he looked to one side by the clock, whatever stood there. Now there are places that stir in their own time: people along the boards, the wings of every fence but the one he is ridden to, the gate. `look` says how often one of them catches his eye. The neck goes round to it, stays with it while he passes and lets it go behind him. Trotting round the hall of Paris Vesper has her eyes on something 23 % of the time, Sienna 19, Thalia and Selene 10, Orion 9 and Mistral 7. In the canter it is a quarter of what it is at the walk, and on the way to a fence it is nothing.

At the landing the dock is thrown up over the quarters between the first forefoot and the first hind foot, as on Muybridge's plate 638. The hair runs after it and falls over last.

## How he is ridden

`web/horse/aids.ts`, from version 25 of the riding on, out of the places 156 to 165 of the state. By eye, from books on riding. It lies on top of the way of going and of what he feels. Half an aid gives about three quarters of the sign (`strong()`), a third of one about two fifths, so that the player sees what his hand does before he has overdone it. A good rider on the core of version 25 keeps Frame at .77 (a quarter of the round below .66, a quarter above .87), one who does nothing lets it fall to .2, and Forehand hardly ever goes above .4, so it counts from there on almost in full. So what Frame does at 1 is what the horse of a good rider looks like for most of the round. In one round of a good rider (`motion9/tools/sticks.mts`) the croup went on average 19 cm lower than the rig stands, like a levade; it is 13 cm now, and the line from croup to withers rises by 9° on average and no longer by 13°. The place of the sign is in front, not in the croup.

| | What the body does | The one sign from behind |
| --- | --- | --- |
| Frame to 1 | croup down, neck arched straight up out of the withers, nose in, hind feet carried on farther. Every stride goes up before it goes on: over the moment in the air withers and rider are carried up 5 cm more and hang there, the croup under them stays level (`bound` in `stride-signs.ts`) | the pair goes up and down and not on: rider and saddle cloth rise in front of a croup that keeps its height, and the tail stands off it in one quiet arch |
| Frame to 0 | long, flat and low, the hind feet are left behind and drag up to 17 cm farther out after they have left the ground (`trail`) | neck and head sink out of sight before the rider, the croup is flat and hardly moves, the tail hangs dead and narrow between the quarters and the hind feet come out behind it |
| Forehand | withers and neck down, hardly any up and down left (12 cm at the withers instead of 18), croup high through the whole of the stride, thrown up once more by every forefoot that comes down (`knock`) | the rider sits low and level, the rump stands 10 to 27 cm higher than the withers, hides the saddle cloth and knocks up against his back |
| Hang | the legs stay under one side and the trunk tips over them, 13° at the most, the farther up the farther over. That hip sinks, the back is bent, quarters out. He moves over by no more than a hand's breadth | the whole horse leans like a table with a short leg, the rider farthest out, and only the tail hangs plumb |
| Against | head up, throat out, jaw open and crossed. The back is tight and flat and does not swing, each hind foot sends its blow up through the croup (`jolt`), the hind legs step short | his head stands beside the head of the rider, now left, now right, and the tail strikes: once sharply to one side, back, a rest, a smaller one to the other side (`flick`). The ends come last and fly apart |
| Rein left or right above .5 | jaw, then poll, then neck give to it, the quarters step out to the other side | eye, cheek and rein beside the rider, rump and tail on the other side, the body stays upright |
| A turn without the outside rein | he looks into the turn and goes on outwards: neck bent too far to the inside, shoulder out, quarters in | the head stands inside beside the rider and the rump comes into the turn too, so that he goes round like a sickle |
| Rein above .5 in the air | caught in the mouth: head up, back down, loin open, until the first forefoot lands | tail and croup drop behind the fence |
| Flow | the back swings and rolls, more spring, loin and hips close as both hind feet reach far under him and open again to the end (`reach`), the mane bounces, a soft blow every eighth second, one ear after the other comes back to the rider | the tail is carried, arched and open and sways with the stride by a hand or two to each side, 27 cm from end to end (43 until the film of a whole ride showed a pendulum), and the hips swing under it |

- **One sign each.** Two states that both lifted the tail or both raised the croup could not be told apart at 640 x 360, however large each of them was. So each has one place of its own (height of the croup, time of the croup, lean, height of the head, side of the head, way of the tail) and stays out of the places of the others.
- **The tail in a turn** hangs by its weight (`carriedTail` in `web/pair.ts`): 23° outwards in the middle where he leans in for 19°. Before that a tail carried high stood out at 99°, with its ends above the dock, for the whole of the turn. `tests/horse/tail-turn.test.ts`.
- **The outside rein** stands between .8 and .9 in the turns of a good rider, the inside one at .45. It holds the shoulder and does not bend him: in a turn only the inside rein pulls the neck round. On a straight line either does. Without it (`Pull.loose`) he falls out, by the same sum as `shoulders` in the core: how much he is held together and how much more there is in the inside hand. Where the game holds the hands that never happens.
- **The lens** of the game stands half a metre to the right of him. What he does to the left has the rider in front of it, so a hard left rein bends him more and lets the quarters fall out.
- **Hang goes by the mean of a whole stride** (`steady`). On 26 it runs from .18 to .53 and back within one stride, with the hand, and a trunk that followed it rolled the hips of the rider by 13°.
- **Hang at rest.** In the core of version 25 a crooked horse stands at .53 to .56 of `Hang` as long as nobody takes the reins up, and at .18 when somebody does, within a stride. So this sign comes in later than the others and grows with the speed, or every horse on a loose rein would go like a motorcycle.
- **Not read by a stranger yet.** Strips of one stride out of the follow camera, the aids laid over a real ride, eight states under letters in random order. So far only the one who made the signs has read them, which proves little. What was mixed up at .5 was flow with collected (both carry the tail) and collected with heavy (both only moved the croup). In Rome (six of eight) collected was taken for one hard rein, because he was bent to the right to show his neck, heavy at first for collected, and half a hang for a slip of the camera. So since slice 10 each of them is a movement in the course of one stride and not a place where something stands, and the sheets show two whole strides (`motion10/blind/`). `tests/horse/stride-signs.test.ts` measures them on one stride of a real ride.

**At once.** `answer()` reads the controls that every ride keeps, on all ridings from 22 on. Two to four ticks after a leg the skin of the flank twitches, an ear goes back and the hind leg comes a little quicker; after a hand the jaw gives, then the poll, and that ear turns. With `St.Beat` from version 25 a leg on the beat gets a soft snort and ears forward, one off the beat a swish of the tail. From behind the rider hides ears and jaw. There a good leg shows after eight ticks as a croup that sits down and a tail that comes up, a bad one after twelve as a tail that lashes. Where the game rides the leg for him nobody has kicked the horse, and he only listens. From riding 26 on both reins together are one answer: the jaw chews with the lips shut (at most .10 of `jaw`, they part above .30), one ear goes to the stronger rein and the other stays on the next fence. A good rider gives a half-halt in every other stride, and each had laid both ears back and opened the mouth: 27 % of a good round in Paris with the mouth open and 13 % with both ears flat, now 0 and 1 % on the ground.

**The neck is heavy.** The hand goes from nothing to all in a tenth of a second and the rein in the state with it. `neckAfter()` takes the controls of the last second instead, each as much as two springs in a row have taken it in by now: the neck starts late, is half way after 0.13 s and there after 0.35 s, the same forwards and backwards. Jaw, ears and skin answer at once. Before that the head jumped 6° a tick at the moment the rider let go. Where the game holds the reins the state has to do. From version 26 on the core bends the neck itself (`St.Bend`), and that bend is shown; written against its branch and not yet seen with it. The push in a turn goes by `Run.leanAt`, because the core's own rate of turn (`s[32]`) shakes with the hand.

**The same mistake, six answers.** `web/horse/temper.ts`, from version 25 on. A leg off the beat, a jump with the rider behind, thrown forward or hanging in the mouth, a take-off from the wrong place and a hand that he has to fight are one wrong each, and `style-table.ts` says what each horse does with it for the next one to two and a half seconds. Thalia forgives: an ear goes back and is ahead again, and she blows. Orion rushes: short back, hurried hind legs, tail pressed on. Sienna lashes her tail. Selene pins her ears, looks round at the leg and then goes tight: croup held, short quick hind steps, the tail clamped and still. Mistral sulks: he slows down, leans into the hand with neck and withers, and the rump rolls heavily. Vesper throws up her head, and once more. A horse of the career gets his from `taking()`: temper, courage, trust and rideability. From behind Sienna's tail and Orion's pressed tail read at 640 x 360 (`horse/motion7/d-six-one-mistake.jpg`). Selene's ears and her look at the leg hide behind the rider: there she still answers like Thalia, who forgives. After a good round each carries his tail on the way out as much as he is glad (`glad`, in `afterwards.ts`): Vesper over her back, Mistral hardly.

**Rhythm.** The core counts `Flow` at the end of the first stride after a fence and all at once. `rhythm()` gives it back over the next one.

**Weight.** `web/horse/weight.ts`: the last two strides before a fence, the landing, the outside hind leg in a tight turn. How deep he goes comes from the height of the fence, his speed, `Tank` and, from 25 on, `Frame`.

**Nothing regular.** `web/horse/odd.ts`: slow curves of chance from the clock and the number of the horse change height, nod, swing and timing of each stride by about a tenth. For life each horse has a stiff side, one ear that wanders and one lazy hind foot. Now and then he trips over nothing or shakes a fly off his neck.

**Selene's tail** (`sways` in `web/horse/style-table.ts`, drawn in `ridden` in `life.ts`, `tests/gait/six.test.ts`, from riding 26 on). Of the six horses she had no habit of her own. A back that swings has a tail that swings with it: hers goes from hock to hock once in every stride of trot and canter. It hangs still in front of a fence, on a hard hand, and as soon as something has offended her, so from behind one sees whether she is content. Another horse has some of it if he is supple and not hot. By eye.

**The canter dies, the fence does not please him.** `web/horse/doubt.ts`. From version 27 on the core says about a stride before what goes wrong, `Wavers` (177) and `Doubts` (178), and takes it back when the rider saves it. Wavers: the back goes hollow, the long bound breaks into two flat short ones, one hip gives way deeper than the other, one ear asks the rider. Doubts: neck short and high, both ears on the fence, first one eye to it and then the other, short high steps, the quarters stay under him and will not push. In 25 and 26 nobody says so. There a canter below 4.65 and 4.80 m/s without a leg, away from a fence and not just struck off is shown as wavering, at a good half of the strength: about one in three of these ends in a trot within the next 1.25 s. Doubts are never guessed. `tests/horse/doubt.test.ts`. The doubt counts only for the fence he goes to (`DOUBT` in `gait-change.ts`): the core works it out for whatever he has in sight, and of about thirty in 32 rounds one was about the right fence. Where it counts it is made for the one who sits behind him, since a high neck and two ears are hidden by the rider: he sinks behind by up to 20 cm, falls out over one shoulder (`PAST`, the side of the fence he comes on), and head and ear stand beside the rider.

**Out of one gait into another.** `web/horse/gait-change.ts`. The core changes the gait from one tick to the next and at any speed: 25 lets go of the canter at 4.17 m/s and strikes off as fast as 4.7, 26 falls out of it below 5.2 when nobody carries him. So the pose goes by the seconds since the change: for .32 s the waves of the old gait run out, each on its own clock, while those of the new one come in. From 27 on the core says when it was (`Since` 175, `From` 176). Before that `watch()` sees it and keeps it with the ride, so that a replay and a step back show the same horse. After a leap into the first third of a second behind a change the old gait is missing until the next stride. It also keeps what the core said of a fence that he has just been taken away from (`stillThere`), which made the neck jump by 7° in one tick. When he falls out of the canter he goes over the front for a moment and catches himself. `tests/horse/aid-signs.test.ts` asks for all of it between 2.4 and 5.2 m/s, on 24 to 27.

**No corners.** `Frame`, the collection of `s[13]` and the wish for a gait turn round in the core from one tick to the next. The neck takes the mean of the last sixth of a second (`steady()` in `gait-change.ts`), and the poll makes 1.3 to 1.8 cm of a corner where it made 3.3.

`npx tsx tools/shoot/clay.ts OUT.png canter follow '{"rider":"paces","at":830,"stride":4,"aids":["","frame:.9","hang:-.8,against:.5"]}'` draws them beside each other on any ride.

## The tail

`web/horse/tail-ropes.ts` and `web/tail.ts`. Within 25 m of the camera the hair of each horse lies along nine ropes of twelve points (`web/physics/tail.ts`, in the wasm of the world): the heavy middle comes late, the ends whip, a stop throws it forward past the dock, a turn carries it outwards, a jump leaves it behind and the landing throws it up. The mood (carried, clamped, swishing, side wind) pushes the ropes and does not put them anywhere, but a clamped tail follows the line that is worked out for it. A third of his own wind goes along with him behind the quarters, and a dock that the canter carries already is lifted only a little more by pride: so the hair falls from it, 40 to 50° below level at 6 m/s, where it flew at 32° and now and then above the dock. After a leap in time the ropes ride up to the moment in a fixed number of steps, so that two leaps to one tick give the same tail: it lies 10 cm on average from the tail that was ridden there, 19 at worst. Farther away, with `LOW=1` and without `world.wasm` the wave of before stays. `tests/horse/tail-ropes.test.ts`.

## When it is over

`web/horse/afterwards.ts`. The ride goes on for some seconds after the last line and after a fall. The core slows him down, the horse says the rest. After a clear round trust, heat, what is left in the tank and the horse itself decide: of a hundred rounds about 28 end with a buck of joy, 42 with a tossed and shaken head, 31 with pricked ears and the tail up. A tired one lets the neck go down as soon as he need not canter, and blows. After rails on the ground nothing of this. A horse without a rider throws up its head, trots off high with the tail over the back, looks round for him on both sides and stands with its head up, blowing. All of it by eye. In a buck of joy the hind feet stay where the core has them, so it is a hump and a kick with the croup and no leap.

Whatever his joy was, once he walks again the rein goes long: from the fifth second on the neck stretches forward and down, at the sixth he blows out for a whole second, and then he chews.

He breathes once in every stride of the canter: in while he is off the ground and over the hind feet, out from the first forefoot on.

## Turns, changes of pace, and the country

**Half a ton starts and stops.** Out of the halt he gathers first (croup down, neck up), then leans: at .7 m/s the neck is 25° below where it stands at the walk instead of 12°, and one hind leg pushes. Into the trot he springs out of a round moment. When the canter has to stop at once he sits down on it, the croup 12 to 22 cm lower than without, the neck comes up, and after the last step it goes on down 8° past its place and he blows. By eye. The feet stay where they stand (0 cm of sliding in `trace.ts`).

`web/horse/pace-change.ts` and `web/horse/field-form.ts` lay this over the pose through the same numbers as the reactions (the mood). By eye, from photographs. Only the lean follows a formula. `npx tsx tools/shoot/trace.ts '{"rider":"paces","from":2040,"to":2280}'` prints withers, croup, neck and head tick by tick with and without it.

| | What the body does | Against the horse without it |
| --- | --- | --- |
| Turn | the line from the feet to the weight leans in by nearly all of atan(v²/(g r)) from riding 26 on, by three quarters of it before [JJ], trunk and legs together. The head goes in before the body, and at the next fence from 25 m on. On top of it the form of a turn, below | 15 to 16° where the turn asks for 18 to 20, it was 10 to 12 |
| Long, from 5.95 m/s on, full at 6.9 (`ring-form.ts`) | neck down and out, withers down, hind feet left behind, tail up off the croup. Not in the country, where the gallop has a body of its own | neck 6 to 12° lower |
| Short, from 5.7 m/s down, full at 4.7 | croup down and livelier, neck up, nose in | neck 3 to 5° higher, croup 3 cm lower |
| Strike-off | croup down, neck and withers up, from 3.75 to 5.85 m/s | croup 8 cm lower, poll 12 cm higher |
| Halt, down a gait | hind legs under, back round, neck up. After the last hoof has stopped he sits for another .7 s and lets go | croup 10 to 15 cm lower, poll 9 to 13 cm higher |
| Rein-back | croup low, nose in, as long as it is asked for | croup 7 cm lower |
| Change of lead | one higher moment, the hips go over, the tail swings | |
| Gallop | from 7.0 m/s on, full at 9.4: neck out, nose well ahead of it, both pump once in a stride, the loin folds and opens with it, tail streams | neck 11° lower than at the canter, face 20° farther ahead, hips through 25° in a stride instead of 17° |
| Uphill, 9 % | weight forward, neck low, the loin pushes | neck 11° lower |
| Downhill, 8 % | croup down, hocks under, neck up | croup lower, neck 3 to 5° higher and nose 9° farther ahead than on the level |
| Tired, from .64 of his strength down | the neck sinks, swings and goes out, he comes up more heavily, feet skim the ground, ears to the sides, tail down | neck 13° lower, withers 3.5 cm more up and down |
| In front of water | comes back and up, ears on it, from 24 m on | neck 15 to 25° higher |
| In the water | high knees and hocks, neck up, one ear back | |
| Lands lower than he took off | looks down, comes down with the neck up, folds in the first stride. Full at .42 m | neck 18° higher at the landing |
| Ditch | looks down into it, then long and flat with the neck out | |

Slope, drop, water and ditch are read from the course and its terrain, so nothing is asked of the core. The core has one clock less than needed: nothing tells how long a horse has stood. `way.went` keeps the last tick at which he was seen going, the only thing in this department that is remembered between two pictures.

**The same back for ninety seconds** (`web/horse/ring-form.ts`, from riding 26 on). The game follows him from behind for nearly all of a round, and there the canter of 5 m/s and the one of 7 looked alike: croup, withers and neck stood at the same height to within 3 cm, and the neck stood even higher at speed than on a short stride. A turn was a horse going round like a car. Now every speed has a shape and so has a turn. Measured on a round of Selene (`tests/gait/behind.test.ts`):

| What stands where | Before | Now |
| --- | --- | --- |
| Neck, a long stride against a short one | 3° higher | 13° lower |
| Croup to the inside, left turn that asks for 20° and right turn that asks for 18° | 33 and 28 cm | 42 and 37 cm |
| Poll to the inside | 51 and 59 cm | 68 and 74 cm |
| Hips rolled over to the inside | 5 and 10° | 9 and 14° |
| From the hand to the bit, longer and shorter on the straight | 39 cm | 28 to 30 cm, 12 of them in every stride |
| Croup up and down in a stride, drawn at 5.0 m/s and at 6.9, clear of every fence (Selene) | 20 and 19 cm | 21 and 17 cm |

- How long, how short and how hard the turn is go through lines of half a second (`LONG`, `SHORT` and the turn in `gait-change.ts`). The next fence comes into sight, goes a stride farther away and is gone again, each in one tick, and the neck went with it by 8° in the first draft.
- **The rein has a length** (`onTheRein`). Each sign of how he is ridden moves neck and head by itself, and together the mouth went to and fro like on a rubber band. What goes beyond a hand's reach the head gives back, a degree of it being .85 cm of rein, so a gathered horse has his nose a little farther out. He may take more from a hand that he fights.
- **Who is ridden well goes long as well.** The sign for a gathered horse (`round` in `aids.ts`) raised the neck by 18° at any speed, so the best ridden horse went fastest with the highest neck. At speed it raises it by 6.
- **A short stride bounces, a long one stays flat** (`bounceOf`). Clear of every fence the croup went through 19 to 20 cm at every pace. A real one has 16 to 24. (The 25 and 20 cm that stood here first had strides in them that came straight out of a landing.)
- `tools/gait/screen.ts` counts all of this where the player has it, in lines of a screen of 1080 behind the lens of the game. The croup goes through 56 to 66 of them in a stride and stands 28 deeper on a short one. The poll goes down by 26 on a long one, and is behind the rider there unless he turns.
- In a turn his back swings by a sixth less than on a straight line, or the lean would beat by 8.7° in every stride, where a horse does 7.8 at most.
- By eye, from photographs of show jumpers. Only the lean is measured on horses.

**Alive from in front and from the side** (`tests/gait/alive.test.ts`), from riding 26 on. In pictures a tenth of a second apart the ears stood forward in every one of them, and the back was a plank for the first second behind a fence.

- **Ears over a fence** (`ears-fence.ts`). All that he hears and feels is taken off him in the air, and his ears stood still with it. Now they go back while he pushes, forward as soon as he sees the landing, out to the sides while the forelegs take the weight, and then one is ahead and the other with his rider. Never both flat: that is a horse who is angry, and who gets a hand in his mouth there still shows it.
- **No ear leaps.** With a second rein the ear that listened changed sides within one tick (`softly` in `aids.ts`). It is the mean of ten ticks now, about as quick as a real one.
- **The first stride behind a fence** (`opens` in `ring-form.ts`). The loin opened by 4° there and by 9 in all the others. It is 12 now, and the hips go through 17° as in every stride.
- **Breath.** What a round costs was seen at the walk only. In the last third of it he fills himself deeper with every stride, and behind the finish the flank goes 75 times a minute, 2.4 cm to each side.
- By eye, from photographs.

**A leg that one sees from behind** (`answer` in `web/horse/aids.ts`, `tests/gait/leg.test.ts`, from riding 26 on). An ear and a round back are hidden by the rider, and the croup moved by 3 mm. On the beat it goes up by 2.4 cm now and the hind leg is set down farther under him, from the tick of the squeeze on and over within one stride. Off the beat the head comes up, the back goes hollow and nothing pushes. For a player who has not found the beat yet (`way.learns`, from `cfg.hasBeat`) it is twice as large, at the walk smaller, and before a fence it goes away. `"learns":1` with `"tap"` in `clay.ts` draws it. In the game itself nothing of it came at first, for since riding 26 the rider has two legs of his own (inputs 8 and 9) and `heard` went on waiting for the one old button. `pressed` counts them as `pressing()` in the core does: a leg is told when it lets go, or after .15 s. The rounds of the test riders have a leg in nearly every stride, and that is no news to him (`newsOf`): push, croup and the soft blowing fall to a fifth then, half of the ear stays, and it is all there again after 1.8 s without a leg. Only for a learner every leg counts in full. In front of a fence he does not lash or sulk about a leg either. The dressage keeps the look it has (`legs`).

**What a round costs him** (`wears` in `web/horse/ring-form.ts`, `tests/gait/worn.test.ts`, from riding 26 on). A Grand Prix takes four tenths of his strength (1.00 at the first fence, .61 at the last), and he cantered to both in the same way. Now the neck is 6° lower at the end and the nose ahead of it, the feet come up less and the ears go out to the sides. From behind the rider hides all of that. There the hips go over by 11.9° in a stride instead of 9.2, the croup up and down by 15.4 cm instead of 14.1, and the tail hangs. At the walk behind the finish he breathes 75 times a minute, and from behind, where the player is, his flanks are the edge of a wide belly that nobody sees go. There the croup rises and falls by 3 cm with every breath and the dock lifts with it (`ridden` in `web/horse/life.ts`). By eye.

**He steps his feet together** (`web/horse/feet-square.ts`, `tests/gait/square.test.ts`), from riding 26 on, not in the dressage court. The core leaves all four feet where he stopped. After a no out of the canter that was 35 and 42 cm behind the middle of him and 90 and 100 cm in front of it, and he stood like that, braced and crouched, until the rider rode on.

- A second and a half after the last hoof has stopped he takes one foot after the other to where it carries him: a forefoot, the hind foot across from it, the other two. Only feet that have more than 12 cm to go, .6 s for each. The weight goes over the other three first.
- The core knows nothing of it. The way that a foot has come stays with it when he is ridden on, and the foot gives it back in the air of its next step. No hoof slides, also when the rider goes on in the middle of one.
- The doubt before the fence (`unsure` in `doubt.ts`) held his croup down by 11 cm for as long as he stood there. Within three seconds of the halt his quarters come up from under him, and only his neck, his eyes and his ears stay with the fence.
- He cannot turn on the spot: the core turns him only while he walks. It is on the list for riding 34.

**Which fence his body is busy with** (`busyWith`, `facing` and `slowed` in `web/horse/gait-change.ts`), from riding 26 on. The core has one number for the fence in front of him (20) and one for the fence whose turn it is (24), and both change within a tick. To the picture the next fence is the one that he goes to: somebody who has lost his way jumps another one, for eight faults or the bell, and his horse gathers himself for it as for any other. Up to then the whole of him was thrown up by 14 cm at such a take-off, and his eyes stayed on the fence that he did not go to. A fence that comes into sight all at once, or that he goes by with the next one already in sight, comes in or lets go over a third of a second, in the air too. On the way round a turn he may see three of them within that time, and what is left of the first goes on letting go (`sights`). Where he changes his lead in the tick of the take-off, because the fence came in the middle of a stride, the last stride runs out on the old lead. The same holds for what the ground had bent: the height of his croup (`levelled`), the fold behind a drop (`country` in `field-form.ts`) and the lead of the tail run out in the air or behind the landing and do not end in the tick in which the core lets go of them. Across country a croup fell by 10 cm there and a tail went over by 29. `tests/gait/afield.test.ts` holds six such places of two rides.

## What is still wrong in the pose

1. Take-off. The quarters sit and the back rounds, but one hind foot leaves the ground a tenth of a second after the other began to push. A real horse has both down. The pose cannot repair it.
2. The spine has three pieces and no single vertebrae: the back bends in two soft places and not in one curve.
3. Over the rail the elbow shuts to about 58°. It was 30° before the blade turned on the ribs and the trunk was carried 5 cm higher over the folded forelegs. Photographs show 60 to 80°, and the elbow lower on the chest.
4. At a canter below 5 m/s and in the first 0.4 s after a landing the wave of the stride is still growing. On rides up to version 22 that hides a jump in the phase.

## What the simulation should change

Version 23 has the longer contact at canter, trot and gallop, the long walk, the higher canter at 7 m/s, the whole strides from trot to canter, the narrower hind feet and the hind feet under him in a halt. What is left, file `sim/ride.cpp`:

1. **The second forefoot of a landing** goes 25 cm forward in two ticks of the touch. `receiving` in `web/horse/gait-limb.ts` hides half of it. It should set out in the flight. On 25 the core no longer reaches out and puts it down 11 cm nearer; there the picture stretches it out early and draws it back before it lands.
2. **Take-off from both hind feet.** Real horses put both down almost together and push for 0.2 to 0.3 s [J].
3. **The swing of a forefoot** goes up to 1.49 m ahead and comes back to 1.34 m. No leg is so long. 1.36 would do, and `overshoot` could go.
4. **The strides to a fence** are counted anew by up to a whole stride in one tick (`St.Left`). The pose goes by metres because of that.

5. **At the boards of the dressage court** `sim/ride29.cpp` holds his place (`s.u=clamp(s.u,-10,10)`) and lets the pace be: he trots on the spot at 2.6 m/s and all four feet slide, for up to three seconds in a corner that is ridden too deep. The pace should end where the way does, or the horse turn away from the boards by himself, as any horse does.
6. **A slope counted twice.** Repaired in riding 30 (`groundFeet` in `sim/old/30/ride30.cpp`, `tests/physics/downhill.test.ts`). Ridings 26 to 29 keep the fault so that old rides replay as they were, and `twiceHill` in `web/horse/gait-limb.ts` takes it off the picture for them alone.
7. **The pirouette** goes at the beat of a collected canter, .65 s to a stride. Real ones take .88 [HH].

If you change the lift of the forefoot at the canter (`amp` .25), tell us. `swingLift` in `web/horse/gait-limb.ts` adds 60 to 72 % to it for the eye and must then go.

## How we measure

- Angles come from the joint centres of the skeleton, hoof slip from the skinned vertices at the toe, the heel and both edges of the sole. Trunk, pelvis, neck and head tilt against the horizon.
- A straight foreleg reads 162° at the knee in our skeleton and 180° in a laboratory. "Folds by" is counted from the straight leg on both sides, so that the two compare.
- Fetlock ranges compare as ranges only. Zero lies somewhere else in every study. Drops of the fetlock are counted from the standing horse, 17.8 cm from the ground to the middle of the joint.
- Phase 0 is the left hind at walk and trot and the first hind foot at the canter. Numbers are for the right lead. The left mirrors them.
- The gallop is measured on a level spot of the cross-country field, without a fence.
- The real horses were not ours: [A] was slower at the walk (1.06 m/s) and the trot (2.32 m/s), [E] and [I] are Thoroughbreds, [G] trotted and cantered on a circle without a rider. Where two sources disagree we aim between them.
- Our canter beside Muybridge's plate lies with the production pictures, not in the repository: `horse/motion/canter-muybridge.png`.

## Sources

| | Study | What was opened |
| --- | --- | --- |
| A | Dunbar and others 2008, stabilisation of head, neck and trunk in walk, trot and canter. *J Exp Biol* 211, 3889. PMC2768006 | The open text, first part up to and with the tables of tilt and height |
| B | St. George and others 2023, *Electromyographic and Kinematic Comparison of the Leading and Trailing Fore- and Hindlimbs of Horses during Canter*. *Animals* 13, 1755. PMC10252091 | Full text. Ridden, 4.41 m/s: forefeet stand 0.27 to 0.29 s, hind feet 0.32 s, stride 0.59 s |
| C | Rhodin and others 2022, *Timing of Vertical Head, Withers and Pelvis Movements Relative to the Footfalls in Different Equine Gaits and Breeds*. *Animals* 12, 3053. PMC9657284 | Full text. The numbers of the Warmbloods |
| D | Pagliara and others 2022, *Fetlock Joint Angle Pattern and Range of Motion Quantification…*. *Vet Sci* 9, 456. PMC9502055 | Full text. The sound horses |
| E | Takahashi and others 2023, *Effect of speed and leading or trailing limbs on surface muscle activities during canter in Thoroughbred horses*. *PLoS One* 18, e0286409. PMC10218737 | Full text. 7, 10 and 13 m/s on a treadmill |
| F | MacKechnie-Guire and others 2019, *The Effect of Tree Width on Thoracolumbar and Limb Kinematics…*. *Animals* 9, 842. PMC6827167 | Full text. Knee at most 92 ± 8° in the swing. The chapter says canter, the caption of the same table says trot |
| G | Egenvall and others 2023, *Back motion in unridden horses in walk, trot and canter on a circle*. *Vet Res Commun*. PMC10698108 | Full text, Table 2 and the curves of Figure 4. Circle of 9 m, canter at 3.7 m/s |
| H | Faber and others 2001, movement of the back at the canter. *Equine Vet J* 33, 145 | **Abstract only.** 7.3 m/s on a treadmill |
| I | Pfau, Witte and Wilson 2006, the trunk at the gallop. *J Exp Biol* 209, 3742 | **Parts of the text.** 11.2° and 185 mm at 7 m/s, 19.0° and 83 mm at 17 m/s. We draw a straight line between them |
| J | St. George and others 2021, *Muscle Function and Kinematics during Submaximal Equine Jumping*. *Animals* 11, 414. PMC7915507 | Full text. 1.0 m upright |
| K | Back and others 1997, leading and trailing limbs at 7 m/s. *Equine Vet J* | **Abstract only.** Leading legs reach farther and fold more, trailing fetlocks sink more. Our forelegs fold and sink the same way round |
| N | Hardeman and others 2020, *Range of motion and between-measurement variation of spinal kinematics in sound horses at trot on the straight line and on the lunge*. *PLoS One*. PMC7041811 | Full text. In hand on a straight line, 5, 50 and 95 % of the horses |
| R | Faber and others 2000, *Basic three-dimensional kinematics of the vertebral column of horses walking on a treadmill*. *Am J Vet Res* 61, 399 | **Abstract only.** Markers in the bone. Rotation about the long axis grows from 4° at the sixth thoracic vertebra to 13° at the hips |
| S | Byström and others 2009, *Basic kinematics of the saddle and rider in high-level dressage horses trotting on a treadmill*. *Equine Vet J* 41, 280 | **Abstract only.** The saddle tips up in front in the first half of a contact and down after it, and changes the side to which it rolls and turns as each diagonal lands |
| T | Faber and others 2001, the same at the trot. *Am J Vet Res* | **Abstract only.** 4.0 m/s. Rotation 4.6 to 5.8°, under the saddle 3.1 to 3.3° |
| U | Faber and others 2001, the same at the canter. *Equine Vet J* 33, 145, the study of [H] | **Abstract only.** Rotation at most 7.8 ± 1.2° |
| O | Horan and others 2026, *Differential rotational and translational movements along the thoraco-lumbo-sacral spine of load and non-load pulling military and police horses…*. *BMC Vet Res*. PMC13613595 | Full text. Travel to the side between points of the spine, in millimetres |
| P | Byström, Hardeman and others 2023, *Normal variation in pelvic roll motion pattern during straight-line trot in hand in warmblood horses*. *Sci Rep*. PMC10564842 | Full text. The formula of the roll, and which side sinks |
| Q | Eadweard Muybridge, *Animal Locomotion*, 1887, plates 637 and 638, a horse with rider jumping a hurdle. Wellcome Collection, works nujj4n9j and qm3jakbg, Public Domain Mark | Twelve pictures from the side beside ours, by eye |
| M | Eadweard Muybridge, *Animal Locomotion*, 1887, a clothed man riding a saddled horse. [Wellcome Collection b20110418](https://iiif.wellcomecollection.org/presentation/v2/b20110418), Public Domain Mark | Twelve pictures from the side, read by eye: tilt from croup and girth, height of the soles. One stride is about seven pictures, so a moment is known to a tenth of a stride |
| V | McGuigan 2001, as quoted with its numbers in a critique on veterinaryevidence.org: angle of the forelimb fetlock at walk, trot, leading and trailing canter and gallop | **Second hand.** The study itself was not opened |
| W | McGuigan and Wilson 2003, *The effect of gait and digital flexor muscle activation on limb compliance in the forelimb of the horse*. *J Exp Biol* 206, 1325 | **Abstract only.** The angle of the fetlock goes with the force on the foot |
| X | A study of 2023 on four horses over an oxer of 1.1 m, doi 10.1055/s-0043-1775617 | **Abstract only.** Fetlock and coffin joint open more in the trailing limb, and more at the landing |
| Y | Meershoek and others 2001, moments in the joints of the forelimbs at the landing. *Equine Vet J* | **Abstract only** |
| Z | Crevier-Denoix and others 2013, forces under the forelimbs at the landing | **Abstract only.** The leading one has the larger impulse |
| AA | Eadweard Muybridge, 1878, *The Horse in Motion*, "Sallie Gardner" at a 1:40 gait, about 16 m/s, and a second plate of a racehorse at the gallop. Wikimedia Commons, public domain | Measured on the lines behind the horse, 27 inches apart: 1.3 cm to a pixel, so each number is good to about 2 cm |
| BB | Johnson and Moore-Colyer 2009, the back at the canter and gallop on a treadmill, 6 to 8 m/s | **Abstract only.** The loin moves by 6.1, 6.3, 6.6 and 7.2° at 6, 6.5, 7 and 8 m/s |
| CC | Parsons, Pfau and Wilson 2008, galloping up a slope. *J Exp Biol* 211, 935 and 945 | **Parts of the text.** 8 to 12 %: 2.01 to 2.08 strides a second at 9.5 m/s, 2.10 to 2.17 at 12.5 |
| DD | A study of racehorses near the end of a race, PubMed 33993952, and a pilot study on a treadmill | **Abstracts only.** 2.34 to 2.21 strides a second; the trunk 3 cm more up and down |
| EE | Hobbs and Clayton 2019, *Collisional mechanics of the diagonal gaits of horses over a range of speeds*. *PeerJ* 7, e7689. PMC6753918 | Table 1. Three highly trained horses in piaffe, passage and slow trot |
| FF | Clayton and Hobbs 2019, *A Review of Biomechanical Gait Classification with Reference to Collected Trot, Passage and Piaffe in Dressage Horses*. *Animals* 9, 763. PMC6826507 | Full text, without its figures |
| GG | Clayton 1994, collected, working, medium and extended trot. *Equine Vet J* | **Abstract only.** 2.50, 2.73, 3.26 and 3.55 m |
| HH | Burns and Clayton 1997, the collected canter and the canter pirouette. *Equine Vet J* | **Abstract only.** .629 s and .879 s |
| II | Clayton 1995, collected, medium and extended walk. *Am J Vet Res* | **Abstract only.** 1.57 to 1.93 m, 1.159 to 1.064 s |
| JJ | Greve and Dyson 2016, *Body lean angle in sound dressage horses in-hand, on the lunge and ridden*. *Vet J*, PubMed 27810211 | **Abstract only.** Thirteen sound horses with a sensor on the croup. Up to six years they lean more than speed and radius ask for, from seven on and when they go well under a rider less. No difference between trot and canter or between the reins |

Not used: the recordings of the PFERD project. Their terms could not be read.

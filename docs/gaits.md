# How our horse moves, beside real horses

`npx tsx tools/gaits.ts` rides the real simulation, poses the real horse and measures it from its joints and its skin, as a gait laboratory would. It takes two seconds and prints the published range beside each number. `tools/shoot/stride.mjs` draws twelve pictures of one stride or one jump, or a film. Measure before and after every change to the way the horse moves.

`VIEW=behind`, `quarter` and `hocks` look from where the player does, `AT=` picks single moments of a jump, `FORM=` draws a bad one and `STYLE=` another horse. `tools/shoot/clay.ts` draws the same sheets as a clay model in two seconds, without a browser and without the render lock. Its `feel`, `look`, `tank`, `heat`, `hand` and `idle` show what a horse feels, `ride` draws moments of a recorded ride.

Letters in brackets are the [sources](#sources). A real range is the mean minus and plus one standard deviation. Two sources with different means give the range from the lower to the upper one.

## Ours, real, verdict

23 December 2026. "Before" is version 0.12.0.

### Canter at 5.83 m/s (350 m a minute, a show-jumping round)

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Trunk tilts | 5.0° | 8.0° | 7 to 9° [A] | right |
| Trunk is highest in front at | 0.43 of the stride | 0.11 | over the first hind foot [M], 0.1 to 0.2 | right. It rocked against the legs |
| Pelvis tilts | 2.2° | 14.7° | 15 to 16° [G] | right |
| Neck against trunk | about 22° | 8.0° | 8 to 16° [A] | right, at the quiet end. The neck pumped |
| Neck tilts | 23.1° | 11.7° | 5 to 11° [A] | 0.7° too much |
| Head tilts | 6.4° | 7.5° | 6 to 14° [A] | right |
| Poll up and down | 9.9 cm | 23.9 cm | 18 to 28 cm [A] | right |
| Withers up and down | 13.7 cm | 13.7 cm | 13 to 23 cm [A] | low end |
| Croup up and down | 18.1 cm | 19.7 cm | 16 to 24 cm [A] | right |
| Knee folds by | 62° | 82° | 80 to 96° [F] | right |
| Sole of the swinging forefoot | 19 cm up | 32 cm up | about 31 cm [M] | right |
| **Each foot stands** | **29 %** | **29 %** | **38 to 43 %** [B E, between two speeds] | **too short: simulation** |
| Stride | 0.60 s | 0.60 s | 0.55 to 0.61 s [B E] | right |
| Order of the feet | 0, 0.23 and 0.23, 0.47 | same | 0, a pair, one | right |
| Slip of the hoof | 6.5 mm | 6.5 mm | our own rule: below 10 mm | right |

### Fast canter at 7 m/s and gallop at 9.5 m/s

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Trunk tilts, 7 m/s | 5.0° | 8.4° | about 11° [I], 7 to 9° at 5.8 m/s [A] | a little low |
| Back between trunk and pelvis, 7 m/s | about 4° | 7.5° | up to 8.6° at the loin [H] | right |
| Withers up and down, 7 m/s | 13.7 cm | 13.8 cm | 18.5 cm [I] | **too flat: simulation** |
| Each foot stands, 7 m/s | 30 % | 30 % | 31 % [E] | right |
| Trunk tilts, 9.5 m/s | 5.0° | 13.2° | about 13° [I] | right |
| Withers up and down, 9.5 m/s | 13.7 cm | 16.0 cm | about 16 cm [I] | right |
| Each foot stands, 9.5 m/s | 22 % | 22 % | 26 to 27 % at 10 m/s [E] | too short: simulation |
| Stride, 9.5 m/s | 0.54 s | 0.54 s | 0.50 s at 10 m/s [E] | a little slow: simulation |

### Trot at 3.3 m/s

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| **Head** | **down once in a stride** | twice, alike | twice, alike | right. Once is what a vet looks for to find a lame forelimb |
| Poll up and down | 15.4 cm | 8.7 cm | 7 to 11 cm [A C] | right |
| Head is lowest at | – | 42 % of the time a forefoot stands | 46 to 47 % [C] | right |
| Withers, croup up and down | 10.0 cm | 10.0 cm | 8 to 10 cm [A C] | right |
| Neck, head tilt | 5.6°, 7.4° | 4.0°, 4.5° | 2 to 6°, 3 to 7° [A] | right |
| Trunk tilts | 0° | 0° | 1 to 3° [A] | open. No source for the moment |
| Fetlock moves, fore and hind | 79°, 77° | 79°, 78° | 76 to 89°, 84 to 94° [D] | right in front, 6° short behind |
| **Forefoot stands** | **40 %** | **40 %** | **46 to 52 %** [C] | **too short: simulation** |
| **All four in the air** | **20 %** | **20 %** | **4 %, 0 to 10** [C] | **too long: simulation** |

### Walk at 1.5 m/s

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| Trunk tilts | 0° | 6.1° | 4 to 8° [A] | right |
| **Head** | highest over the forefoot | lowest there | lowest at 46 % of the time a forefoot stands [C] | right. It nodded the wrong way round |
| Poll up and down | 11.5 cm | 7.4 cm | 8 to 16 cm [A C] | a little low |
| Withers, croup up and down | 4.8, 4.9 cm | 3.3, 5.2 cm | 3.3 and 7.9 cm [C], 7 and 10 cm [A] | croup a little low |
| Neck, head tilt | 7.4°, 10.0° | 12.2°, 10.7° | 7 to 13°, 5 to 13° [A] | right |
| Fetlock moves, fore and hind | 85°, 76° | 59°, 66° | 53 to 63°, 54 to 67° [D] | right |
| Each forefoot stands | 63 % | 63 % | 65 % [C] | right |
| **Stride** | **1.05 s, 1.58 m** | same | **1.3 s** [C] | **steps too short and quick: simulation** |

### From behind

What the player looks at for most of a ride. "Before" is the build of 23 December, noon, worked out from its formula for the pelvis: the quarters followed the feet and the back was one piece in front of the loin. The waves stand in `web/horse/gait-rear.ts`.

| | Before | Now | Real | Verdict |
| --- | --- | --- | --- | --- |
| **Walk** pelvis rolls | 4.0° | 8.4° | 8.5 to 10.5° [G] | right |
| pelvis turns | 4.7° | 6.0° | 7.7 to 9.7° [G] | 2° short |
| pelvis tips on the trunk | 2.0° | 7.2° | 6 to 8° [G] | right |
| back bends sideways, across the saddle | – | 5.5° | 10.5 to 13.5° [G] | half. From the shoulders to the pelvis it is 12.0° |
| loin moves against the croup | – | 54 mm | 30 to 33 mm [O] | too much, for the same reason |
| **Trot** pelvis rolls | 6.0° | 9.0° | 5.9 to 12.9° [N] | right |
| pelvis turns | 5.9° | 3.9° | 3.1 to 6.6° [N] | right |
| pelvis tips on the trunk | 1.1° | 5.7° | 5.0 to 10.5° [N] | right |
| back bends sideways, across the saddle | – | 3.7° | 6.0 to 8.6° [G N] | short. From the shoulders to the pelvis it is 7.9° |
| loin moves against the croup | – | 28 mm | 20 to 24 mm [O] | a little too much |
| **Canter** pelvis rolls | 5.7° | 7.4° | 7.0 to 9.5° [G] | right |
| pelvis turns | 5.5° | 6.9° | 5.2 to 7.2° [G] | right |
| back bends sideways, across the saddle | – | 3.2° | 8.0 to 10.6° [G] | short. From the shoulders to the pelvis it is 11.3° |
| body swings about its middle | – | 4.7° | 5.5 to 8.0° [G] | less on purpose: [G] cantered on a 9 m circle |
| **Hocks and hind feet apart** | 33 cm | 33 cm | no figure found | **too wide by eye: simulation** |

- **The saddle is why the bend is short in the middle.** What lies under it stays one stiff piece, so that saddle, girth and rider do not swim. The bend sits in front of it and behind it instead.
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

## How a leg hangs on the body

From version 22 on. No bone holds a foreleg to the trunk. The blade turns about its upper border on the ribs, so the point of the shoulder goes round on a circle: up and forward with the leg, down and back until the hoof leaves the ground (`glide` in `web/limb.ts`). Behind him the hoof rolls over its toe before it leaves the ground, 50° at the end (`rollOver` in `web/horse/gait-limb.ts`). The toe stays where the core has it. In front the core swings the forefoot up to 15 cm farther than where it will stand. The picture takes that off again (`overshoot`).

Before that the top of the leg was simply drawn towards the hoof. How far it is out of its place, in centimetres, on version 23, fore from the circle and hind from the socket (`npx tsx tools/shoot/trace.ts`):

| | Fore, before | now | Hind, before | now |
| --- | --- | --- | --- | --- |
| Walk | 12.1 | 5.4 | 5.8 | 3.3 |
| Trot | 13.2 | 7.7 | 6.9 | 3.3 |
| Canter, 6.4 m/s | 10.3 | 4.6 | 14.3 | 6.5 |
| Three jumps of a round | 14.5 | 9.1 | 20.2 | 9.9 |

What is left comes in the last hundredth of a second before a forefoot lands, and in the first stride of a canter.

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
| Refusal | sits on the hocks, hollow back, head high, jaw open | 1.7 s |
| Run-out | neck bent to the hand that holds, shoulder escapes the other way | until he is past or stopped |
| Rail, rattle | a flinch in the loin and the ears. The next jump is higher (`over`) | 0.6 s |
| Empty | neck low, on the forehand, flat steps, flanks heave | `St.Tank` below .46 |
| Hot | neck up, jaw set against the hand, tail lashes | `St.Heat` above .40, the jaw with `St.Hand` |

Rides from before revision 22 know only refusal, run-out and rail. `tests/horse/reactions.test.ts` holds every reaction to 13.5° a tick for any joint, elbows open to 38°, hocks to 60° and every hoof on the ground to the place the core has for it.

`web/horse/life.ts` is what it does when nothing happens: tail at flies and at the leg before some take-offs, an ear back for the rider, a snort, a shake of the head. A horse at leisure also yawns and rests a hind leg. After work it heaves at the walk and at the halt (`s[12]`, also in old rides). The clock and a number of the horse decide, so it can be reproduced.

At the landing the dock is thrown up over the quarters between the first forefoot and the first hind foot, as on Muybridge's plate 638. The hair runs after it and falls over last.

## When it is over

`web/horse/afterwards.ts`. The ride goes on for some seconds after the last line and after a fall. The core slows him down, the horse says the rest. After a clear round trust, heat, what is left in the tank and the horse itself decide: of a hundred rounds about 28 end with a buck of joy, 42 with a tossed and shaken head, 31 with pricked ears and the tail up. A tired one lets the neck go down as soon as he need not canter, and blows. After rails on the ground nothing of this. A horse without a rider throws up its head, trots off high with the tail over the back, looks round for him on both sides and stands with its head up, blowing. All of it by eye. In a buck of joy the hind feet stay where the core has them, so it is a hump and a kick with the croup and no leap.

He breathes once in every stride of the canter: in while he is off the ground and over the hind feet, out from the first forefoot on.

## Turns, changes of pace, and the country

`web/horse/pace-change.ts` and `web/horse/field-form.ts` lay this over the pose through the same numbers as the reactions (the mood). By eye, from photographs. Only the lean follows a formula. `npx tsx tools/shoot/trace.ts '{"rider":"paces","from":2040,"to":2280}'` prints withers, croup, neck and head tick by tick with and without it.

| | What the body does | Against the horse without it |
| --- | --- | --- |
| Turn | the line from the feet to the weight leans in by three quarters of atan(v²/(g r)), trunk and legs together. The head goes in before the body, and at the next fence from 25 m on | 15° in a circle of 12 m at 6.5 m/s, half of it was there before |
| Strike-off | croup down, neck and withers up, from 3.75 to 5.85 m/s | croup 8 cm lower, poll 12 cm higher |
| Halt, down a gait | hind legs under, back round, neck up. After the last hoof has stopped he sits for another .7 s and lets go | croup 10 to 15 cm lower, poll 9 to 13 cm higher |
| Rein-back | croup low, nose in, as long as it is asked for | croup 7 cm lower |
| Change of lead | one higher moment, the hips go over, the tail swings | |
| Gallop | from 7.0 m/s on, full at 9.4: neck out, nose ahead of it, the loin folds and opens with the stride, tail streams | neck 10° lower and through 22° in a stride instead of 16°, pelvis against trunk 18° instead of 7° |
| Uphill, 9 % | weight forward, neck low, the loin pushes | neck 19° lower |
| Downhill, 8 % | croup down, hocks under, neck up | croup 14 cm lower, neck 16° higher than on the level |
| In front of water | comes back and up, ears on it, from 24 m on | neck 15 to 25° higher |
| In the water | high knees and hocks, neck up, one ear back | |
| Lands lower than he took off | looks down, comes down with the neck up, folds in the first stride. Full at .42 m | neck 18° higher at the landing |
| Ditch | looks down into it, then long and flat with the neck out | |

Slope, drop, water and ditch are read from the course and its terrain, so nothing is asked of the core. The core has one clock less than needed: nothing tells how long a horse has stood. `way.went` keeps the last tick at which he was seen going, the only thing in this department that is remembered between two pictures.

## What is still wrong in the pose

1. Take-off. The quarters sit and the back rounds, but one hind foot leaves the ground a tenth of a second after the other began to push. A real horse has both down. The pose cannot repair it.
2. The back under the saddle is stiff, see above. The coming weights of the body (a chest and a longer loin in the file) will let it bend over a longer way.
3. The upper arm folds to about 30° at the elbow over the rail, where the core brings the forefeet closest to the chest. No real horse shuts it so far. The trunk would have to stay higher above the feet.
4. The hind fetlock at the trot opens 5° too little under load.
5. The trunk does not tilt at the trot, and the croup rises 3 cm too little at the walk.
6. At a canter below 5 m/s and in the first 0.4 s after a landing the wave of the stride is still growing. That hides a jump in the phase, see the last line of the next chapter.

## What the simulation should change

For the reactions: a slipping hoof should slide (`feet()`), now it stays and only the hip shows it. In a stop both hind feet should come under, now the left one stays far behind and he looks stretched. The ride ends with `Finish`, so there is no room for a buck of joy after a clear round.

For the riding department. File `sim/ride.cpp`, function `feet()`. All of it needs a new ride version, so that old rides keep their score. The hoof stays where it is in the pose, so nothing here can be repaired on our side.

1. **Longer contact at the canter.** `duty` is .295 up to 7.1 m/s and .22 from 7.86 on. Make it follow the speed: **.47 at 4.4 m/s, .40 at 5.8, .31 at 7, .265 at 10, .235 at 13** [B E]. `reach` is cut at 1.21 m. A foot that stands 40 % of a 3.5 m stride travels 1.41 m, so raise that cut in step or the hoof will slide. If the legs run out of length, .36 at 5.8 m/s is already half of the way.
2. **Longer contact in front at the trot:** .49 for the forefeet and .40 for the hind feet instead of .404 for all [C]. The horse then spends about 4 % of the stride in the air and not 20 %.
3. **Longer, slower steps at the walk:** rate .78 a second instead of .946 at 1.5 m/s, a stride of 1.9 m [C].
4. **Gallop:** rate 2.0 a second instead of 1.865 from 9.5 m/s on [E].
5. **Take-off from both hind feet.** The jump can begin at any moment of the stride, so the second hind foot stands for 92 ms before one fence and not at all before another. Real horses put both down almost together and push for 0.2 to 0.3 s [J]. The push in the new arc is the place for it.
6. **Height of the canter at 7 m/s:** 18 cm at the withers instead of 14 [I]. In `s.height` the factor .075 would become about .095 around 7 m/s and fall again to .08 at 9.5.
7. **The phase jumps** when a trot becomes a canter (to .24 or .485) and back (to .02 or .52). The pose hides it by fading each wave out at 4.32 m/s. If the phase ran through, the horse could strike off with a real first stride.

8. **Hind feet closer together.** All four feet stand 33 cm apart from side to side at every gait. From behind a horse goes narrower as it goes faster, and the hocks come nearly into one line at a working trot. We found no figure. By eye 22 to 26 cm behind at trot and canter would do, and what the feet had at the walk may stay.
9. **The last strides.** Real horses make the second to last stride longer and the last one shorter. The neck already does its part (`approachShape`), the feet keep an even canter up to the push.

If you change the lift of the forefoot at the canter (`amp` .25), tell us. `swingLift` in `web/horse/gait-limb.ts` adds 60 % to it for the eye and must then go.

## How we measure

- Angles come from the joint centres of the skeleton, hoof slip from the skinned vertices at the toe, the heel and both edges of the sole. Trunk, pelvis, neck and head tilt against the horizon.
- A straight foreleg reads 162° at the knee in our skeleton and 180° in a laboratory. "Folds by" is counted from the straight leg on both sides, so that the two compare.
- Fetlock ranges compare as ranges only. Zero lies somewhere else in every study.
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
| O | Horan and others 2026, *Differential rotational and translational movements along the thoraco-lumbo-sacral spine of load and non-load pulling military and police horses…*. *BMC Vet Res*. PMC13613595 | Full text. Travel to the side between points of the spine, in millimetres |
| P | Byström, Hardeman and others 2023, *Normal variation in pelvic roll motion pattern during straight-line trot in hand in warmblood horses*. *Sci Rep*. PMC10564842 | Full text. The formula of the roll, and which side sinks |
| Q | Eadweard Muybridge, *Animal Locomotion*, 1887, plates 637 and 638, a horse with rider jumping a hurdle. Wellcome Collection, works nujj4n9j and qm3jakbg, Public Domain Mark | Twelve pictures from the side beside ours, by eye |
| M | Eadweard Muybridge, *Animal Locomotion*, 1887, a clothed man riding a saddled horse. [Wellcome Collection b20110418](https://iiif.wellcomecollection.org/presentation/v2/b20110418), Public Domain Mark | Twelve pictures from the side, read by eye: tilt from croup and girth, height of the soles. One stride is about seven pictures, so a moment is known to a tenth of a stride |

Not used: the recordings of the PFERD project. Their terms could not be read.

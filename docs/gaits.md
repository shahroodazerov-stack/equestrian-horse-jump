# How our horse moves, beside real horses

`npx tsx tools/gaits.ts` rides the real simulation, poses the real horse and measures it from its joints and its skin, as a gait laboratory would. It takes two seconds and prints the published range beside each number. `tools/shoot/stride.mjs` draws twelve pictures of one stride or one jump, or a film. Measure before and after every change to the way the horse moves.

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

### Jump: the 0.95 m upright of the schooling round, at 6 m/s

Only the legs over the fence have a printed range here. Laboratories publish joint angles for a 1.0 m fence [J].

| | Ours | Real | Verdict |
| --- | --- | --- | --- |
| Knee folds by, at most | 121° | 117 to 131° [J] | right |
| Hind feet stand for the push | 208 and 92 ms, over the oxer 142 and 0 ms | both 0.2 to 0.3 s [J] | **the second hind foot hardly pushes: simulation** |
| Lands | trailing fore, 67 ms later leading fore, hind feet 375 and 517 ms | same order | right |
| Takes off before, lands behind | 2.74 m, 3.41 m | no source opened | – |
| Trunk | 21° up, 27° down | no source opened | – |
| Back between trunk and pelvis | −2 to 6°, before −2 to 3° | no source opened | by eye still stiff over the rail |
| Neck against trunk | −41 to 0° | no source opened | – |
| Biggest turn of a joint in 1/60 s | 26.7°, left knee just after take-off | – | fast, no jump |

## What is still wrong in the pose

1. Take-off. The quarters do not sit down before the push. Over the rail only the loin bends: the rib cage is one rigid bone from the withers to the last rib.
2. The hind fetlock at the trot opens 6° too little under load.
3. The trunk does not tilt at the trot, and the croup rises 2 cm too little at the walk.
4. At a canter below 5 m/s and in the first 0.4 s after a landing the wave of the stride is still growing. That hides a jump in the phase, see the last line of the next chapter.

## What the simulation should change

For the riding department. File `sim/ride.cpp`, function `feet()`. All of it needs a new ride version, so that old rides keep their score. The hoof stays where it is in the pose, so nothing here can be repaired on our side.

1. **Longer contact at the canter.** `duty` is .295 up to 7.1 m/s and .22 from 7.86 on. Make it follow the speed: **.47 at 4.4 m/s, .40 at 5.8, .31 at 7, .265 at 10, .235 at 13** [B E]. `reach` is cut at 1.21 m. A foot that stands 40 % of a 3.5 m stride travels 1.41 m, so raise that cut in step or the hoof will slide. If the legs run out of length, .36 at 5.8 m/s is already half of the way.
2. **Longer contact in front at the trot:** .49 for the forefeet and .40 for the hind feet instead of .404 for all [C]. The horse then spends about 4 % of the stride in the air and not 20 %.
3. **Longer, slower steps at the walk:** rate .78 a second instead of .946 at 1.5 m/s, a stride of 1.9 m [C].
4. **Gallop:** rate 2.0 a second instead of 1.865 from 9.5 m/s on [E].
5. **Take-off from both hind feet.** The jump can begin at any moment of the stride, so the second hind foot stands for 92 ms before one fence and not at all before another. Real horses put both down almost together and push for 0.2 to 0.3 s [J]. The push in the new arc is the place for it.
6. **Height of the canter at 7 m/s:** 18 cm at the withers instead of 14 [I]. In `s.height` the factor .075 would become about .095 around 7 m/s and fall again to .08 at 9.5.
7. **The phase jumps** when a trot becomes a canter (to .24 or .485) and back (to .02 or .52). The pose hides it by fading each wave out at 4.32 m/s. If the phase ran through, the horse could strike off with a real first stride.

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
| G | Egenvall and others 2023, *Back motion in unridden horses in walk, trot and canter on a circle*. *Vet Res Commun*. PMC10698108 | Full text. Canter at 3.7 m/s |
| H | Faber and others 2001, movement of the back at the canter. *Equine Vet J* 33, 145 | **Abstract only.** 7.3 m/s on a treadmill |
| I | Pfau, Witte and Wilson 2006, the trunk at the gallop. *J Exp Biol* 209, 3742 | **Parts of the text.** 11.2° and 185 mm at 7 m/s, 19.0° and 83 mm at 17 m/s. We draw a straight line between them |
| J | St. George and others 2021, *Muscle Function and Kinematics during Submaximal Equine Jumping*. *Animals* 11, 414. PMC7915507 | Full text. 1.0 m upright |
| K | Back and others 1997, leading and trailing limbs at 7 m/s. *Equine Vet J* | **Abstract only.** Leading legs reach farther and fold more, trailing fetlocks sink more. Our forelegs fold and sink the same way round |
| M | Eadweard Muybridge, *Animal Locomotion*, 1887, a clothed man riding a saddled horse. [Wellcome Collection b20110418](https://iiif.wellcomecollection.org/presentation/v2/b20110418), Public Domain Mark | Twelve pictures from the side, read by eye: tilt from croup and girth, height of the soles. One stride is about seven pictures, so a moment is known to a tenth of a stride |

Not used: the recordings of the PFERD project. Their terms could not be read.

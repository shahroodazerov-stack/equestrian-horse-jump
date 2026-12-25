# The rig of the horse

Names, frames and fixed points for everybody who puts something on the horse: rider, tack, care in the yard, cameras, sound. The table of points is also in code, in [`web/horse/rig-points.ts`](../web/horse/rig-points.ts). `tests/horse/rig.test.ts` keeps this page, the code and the skeleton in `public/horse/body.glb` in step.

**The names are a promise.** Warmblood, Thoroughbred and pony get the same 48 joints and the same points. A point may lie elsewhere on another body, so always ask for it by name. Never copy its numbers.

## Frame

- Metres. **+X to the nose, +Y up, +Z to the horse's right.** The origin lies on the ground under the middle of the horse.
- **L is the horse's left** and lies at negative Z. R is right.
- In the scene the horse is `actor.root`. Its position is (`s[1]`, `s[33]`, `−s[2]`) and it turns by `π/2 − s[3]` about Y.
- The horse stands square in the bind pose, 1.63 m at the withers.
- **Every joint rests at identity.** All 48, and the five that are added, are direct children of `Rig` and hold one matrix from the bind pose to the pose of this moment, in the frame of the horse. So a point of the bind pose goes to its place by `bone.matrix` alone, and to the world by `bone.matrixWorld`. "Parent" in the table is a parent in meaning only. A parent's matrix is already inside its child's.
- Never set a joint yourself. `articulate()` in `web/anatomy.ts` writes all of them on every frame. If you need another movement, ask the horse department for an input.

## Asking for a point

```ts
import {pointAt} from './horse/rig-points'
pointAt(actor.horse.skeleton,'withers',out)          // world space, metres
pointAt(actor.horse.skeleton,'bitL',out,'pony')      // another body, same name
```

Do it after `actor.pose(...)`. The function brings the parents up to date itself.

## The 48 joints

"Turns" are degrees from the bind pose. They hold what the horse does today over all gaits and fences and are the limits to design cloth and straps for. For the legs they are the bend of that joint, not the turn of the bone in space.

| Joint | Belongs to | Centre in the bind pose (x, y, z) | What it moves | Turns |
| --- | --- | --- | --- | --- |
| Spine | root | 0, 1.22, 0 | Rib cage, withers, back, saddle, girth | ±7 pitch in the gaits, −29 to 22 over a fence, ±10 roll |
| Loin | Spine | −.40, 1.36, 0 | Loin and flank. Half way between Spine and Pelvis | half of the Pelvis |
| Pelvis | Spine | −.495, 1.387, 0 | Croup, quarters, dock | ±5 pitch in the gaits, −5 to 11 over a fence, ±5 roll, ±5 yaw against Spine |
| NeckRoot | Spine | .575, 1.46, 0 | Base of the neck. Half way between Spine and Neck | half of the Neck |
| Neck | Spine | .575, 1.46, 0 | Neck and mane | −12 to 9 in the gaits, −44 to 12 over a fence, ±8 to the side |
| Nape | Neck | 1.08, 1.969, 0 | Throat and nape. Half way between Neck and Poll | half of the Poll |
| Poll | Neck | 1.08, 1.969, 0 | The whole head, bridle and bit | −26 to 25 against Neck |
| Jaw | Poll | 1.1409, 1.8475, 0 | Lower jaw, chin, lower lip | 0 to 4 open |
| LEar, REar | Poll | 1.1604, 2.0442, ∓.0893 | Ear | outward, swivel and tip up to 60 |
| LLid, RLid | Poll | 1.2594, 1.8473, ∓.1092 | Upper eyelid | 0 to 58 shut |
| LNostril, RNostril | Poll | 1.4336, 1.5135, ∓.0583 | Wing of the nostril | slides up to 6 mm |
| LRibs, RRibs | Spine | 0, 1.22, 0 | Side of the rib cage and belly | slides up to 13 mm with the breath |
| LFBlade, RFBlade | Spine | .41, 1.545, ∓.104 | Shoulder blade under the skin. Turns about its upper edge | −15 to 15, slides up to 10 cm |
| LFUpper, RFUpper | Blade | .690, 1.225, ∓.167 | Humerus: point of the shoulder to the elbow | −31 to 53 |
| LFElbow, RFElbow | Upper | .490, .950, ∓.167 | Skin of the elbow. Half way between Upper and Lower | half |
| LFLower, RFLower | Upper | .490, .950, ∓.167 | Forearm | 71 bent to 33 open |
| LFCarpus, RFCarpus | Lower | .620, .544, ∓.167 | Skin of the knee. Half way | half |
| LFCannon, RFCannon | Lower | .620, .544, ∓.167 | Fore cannon, boot | 121 bent to 7 open |
| LFFetlock, RFFetlock | Cannon | .620, .178, ∓.167 | Skin of the fetlock. Half way between Cannon and Pastern | half |
| LFFoot, RFFoot | Cannon | .620, .178, ∓.167 | Hoof and shoe up to the coronet. The ground sets it, not the leg | up to 47 against the pastern under load |
| LHHip, RHHip | Pelvis | −.735, 1.300, ∓.167 | Skin over the hip joint. Half way between Pelvis and Upper | half |
| LHUpper, RHUpper | Pelvis | −.735, 1.300, ∓.167 | Thigh | 54 back to 34 forward |
| LHStifle, RHStifle | Upper | −.510, .955, ∓.167 | Skin of the stifle. Half way | half |
| LHLower, RHLower | Upper | −.510, .955, ∓.167 | Gaskin | 58 bent to 44 open |
| LHHock, RHHock | Lower | −.845, .560, ∓.167 | Skin of the hock. Half way | half |
| LHCannon, RHCannon | Lower | −.845, .560, ∓.167 | Hind cannon, boot | 53 bent to 26 open |
| LHFetlock, RHFetlock | Cannon | −.784, .178, ∓.167 | Skin of the fetlock. Half way between Cannon and Pastern | half |
| LHFoot, RHFoot | Cannon | −.784, .178, ∓.167 | Hoof and shoe up to the coronet. The ground sets it, not the leg | up to 44 against the pastern under load |

The "half way" joints only fill the skin between two bones. Put rigid things (boots, bandages, a hand on the leg) on Upper, Lower, Cannon or Foot.

**LFPastern, RFPastern, LHPastern, RHPastern, joints that are not in the file.** `limber()` adds them too, and `supple()` hands them the skin between the fetlock and the coronet, with soft borders above and below. A pastern hangs from the fetlock (centre of `Foot` in the table) and ends in the coffin joint inside the hoof, at (.680, .066) in front and (−.728, .066) behind. Against the cannon it turns up to 69° down under load in front and 52° behind (at a landing and at take-off), and folds 92° and 78° in the swing. How far it gives is in `web/horse/fetlock.ts`, the numbers are in [gaits.md](gaits.md) under "The fetlocks".

What goes where: shoes, studs, hoof boots, mud and dust of the hoof on `Foot`. A pastern wrap, the bell of an over-reach boot above the coronet, or a hand round the pastern on `Pastern`. A sock, a scar or feathers that are part of the skin need nothing. Whoever measures from `Foot` up to the fetlock now measures from the hoof: ask `Pastern` or `Fetlock`. A horse without `limber()` has no `Pastern`, and `articulate()` then moves pastern and hoof in one piece as before.

**Chest, a joint that is not in the file.** `limber()` in `web/horse/rig-bend.ts` adds it when the pair is made, and `supple()` hands it the skin in front of the saddle: from x = .24 on more and more, from x = .50 on nearly all of it. It turns about (.30, 1.32, 0), up to 5° down over a fence and ±3° to the side in the gaits. Shoulders, breast and root of the neck hang on it. Behind the saddle the loin takes over from x = −.12 to −.46 in the same way. What lies between, saddle and girth, stays on Spine. Skin, cloth, straps and mane go through the same function, so what was skinned together moves together. `pointAt()` knows that the breast goes with the Chest. If you read the table of points by hand, expect up to 5 cm there over a fence.

The loin also rises by up to 34 mm over the rail, and the two Hip joints swell by up to 30 % where the quarter pushes. Both are inputs of `articulate()`.

The table names the left leg of each pair and its mirror. Hooves stand at x = .699 in front and −.710 behind.

## The fixed points

| Point | Joint | x | y | z | What it is |
| --- | --- | --- | --- | --- | --- |
| withers | Spine | 0.2605 | 1.6344 | 0 | Highest bone of the withers. Height of the horse |
| back | Spine | -0.0306 | 1.5642 | 0 | Lowest point of the bare back |
| croup | Pelvis | -0.5402 | 1.6208 | 0 | Highest point of the croup |
| dock | Pelvis | -0.7988 | 1.5679 | 0 | Root of the tail |
| girth | Spine | 0.355 | 0.888 | 0 | Girth under the chest, on the middle line |
| breast | Spine | 0.8414 | 1.2625 | 0 | Ring of the breastplate and martingale |
| crest | Neck | 0.7274 | 1.9142 | 0 | Crest half way up the neck |
| poll | Poll | 1.076 | 2.0831 | 0 | Highest point between the ears |
| shoulderL, shoulderR | LFBlade, RFBlade | 0.69 | 1.225 | ∓0.167 | Joint at the point of the shoulder |
| hipL, hipR | Pelvis | -0.735 | 1.3 | ∓0.167 | Hip joint |
| forehead | Poll | 1.3 | 1.955 | 0 | Forehead below the forelock |
| nose | Poll | 1.454 | 1.549 | 0 | Tip of the nose, for a stroking hand |
| chin | Jaw | 1.305 | 1.432 | 0 | Chin, moves with the lower jaw |
| eyeL, eyeR | Poll | 1.2594 | 1.8473 | ∓0.1092 | Centre of the eyeball |
| earL, earR | LEar, REar | 1.1604 | 2.0442 | ∓0.0893 | Root of the ear |
| nostrilL, nostrilR | LNostril, RNostril | 1.4336 | 1.5135 | ∓0.0583 | Nostril. Breath, foam, sound |
| mouthL, mouthR | Poll | 1.3271 | 1.504 | ∓0.0423 | Corner of the lips |
| bitL, bitR | Poll | 1.306 | 1.512 | ∓0.075 | Centre of the bit ring |
| reinL, reinR | Poll | 1.282 | 1.486 | ∓0.083 | Where the rein leaves the ring |
| gripL, gripR | Neck | 0.405 | 1.818 | ∓0.092 | The rider's hand on the rein, at rest |
| saddle | Spine | 0.05 | 1.653 | 0 | Deepest point of the seat, on the leather |
| pommel | Spine | 0.275 | 1.707 | 0 | Head of the saddle |
| cantle | Spine | -0.28 | 1.721 | 0 | Back edge of the saddle |
| seat | Spine | -0.034 | 1.733 | 0 | Middle of the rider's hips, sitting |
| stirrupBarL, stirrupBarR | Spine | 0.128 | 1.480 | ∓0.227 | Where the leather comes out under the skirt |
| ironL, ironR | Spine | 0.059 | 1.142 | ∓0.380 | The rider's ankle over the iron, for the first rider in jumping length |
| foreHoofL, foreHoofR | LFFoot, RFFoot | 0.699 | 0 | ∓0.167 | Middle of the front shoe, on the ground |
| hindHoofL, hindHoofR | LHFoot, RHFoot | -0.71 | 0 | ∓0.167 | Middle of the hind shoe, on the ground |

- **seat, grip and iron are places of rest, not of this moment.** The rider rises, gives and follows from there. What he does now stands in `actor.torso.position`, `actor.limbs[i].hand.position` and `actor.limbs[i].shoe.position` (0 left, 1 right).
- **The height of the iron depends on the leg.** `ironHeight(thigh + shin, hip, mode)` gives it for any rider. The eye of the iron lies in `person.eyelet`, in the frame of the shoe.
- Skin between two joints is blended. A point on one joint can stand up to 2 cm off the skin at breast, ear and corner of the mouth. For something that must lie on the skin there, take the weights of the nearest vertices, as `tools/assets/horse/tack.py` does.

## What may change

- New points may be added. None is renamed or removed.
- Joint centres belong to the body. They will differ for the pony. Read them through `landmarks()` in `web/anatomy.ts`.
- A change to the weights of the skin is announced in the horse department's thread before it is made.

**The mouth opens.** `mouth()` in `web/horse/mouth.ts` changes the shared body once, when the first horse is made: ahead of the corner (x > 1.304) every point of the lips goes wholly with Poll or with Jaw, and the triangles between the two lips are left out. Behind them lie palate, gums, teeth and tongue, skinned to the same two joints, so `jaw` in `flesh()` may open as far as a yawn. The light body for Performance keeps closed lips.

**Loose hair hangs from the skin.** `web/horse/mane-strands.ts` takes roots, rest shape and joints from the body of this horse and needs only `bone.matrix`, the clock and the speed. If a joint of the neck gets another name or a parent, nothing changes there. If joints stop resting at identity, it breaks together with `pointAt`.

**The skin folds where a joint closes.** `web/horse/creases.ts` reads seven places (throat, side of the neck, elbow, flank, chest, hocks, knees) from `bone.matrixWorld` in `onBeforeRender` and hands the coat how far each is closed. The standing horse gives exactly zero, because all joints rest at identity. A new rest pose would leave him wrinkled where he stands. `tests/horse/creases.test.ts` holds that.

**The hind quarters run out into the gaskin.** `tools/assets/horse/quarters.py BODY OUT LITE LITE-OUT` moved the skin behind and between the thighs and handed out its weights anew: from the seat bone down to the gaskin it goes over from Pelvis to Lower little by little, so that a point stays on the band of its muscle wherever the leg goes. No joint moved. It runs once (the file carries a mark, `extras.quarters`). To change it take the two bodies before it out of git (`git show 766c47d9:public/horse/body.glb`), then run `deep.py`, `lite.mjs`, `muscle.py` and `node tools/assets/compress.mjs horse/form`. Who had bound something to the skin between x = −.55 and −1, y = .62 and 1.25 has to take the weights again. `tests/horse/quarters.test.ts` guards it.

**`_DEEP` in `body.glb`.** Two numbers for each point of the skin: how shut-in it is (nostril, ear, mouth) and whether it lies on an edge. `tools/assets/horse/deep.py [BODY] [OUT]` casts them, then `node tools/assets/lite.mjs OUT`. Run it again whenever the points of the body change, after `face.py`.

**The mane feels reins and fists.** `web/horse/mane-strands.ts` looks for the meshes called `Rein` beside the mane and reads their `core` attribute, 21 rings from the bit to the hand. Without them the hair simply falls. So `setMane` must come after the reins in `pose`, as it does.

**The face follows the mood.** `web/horse/face-skin.ts` climbs from the drawn body to the first parent with `userData.way`, reads `way.mood` and gives the coat four numbers: worry, fight against the hand, loose lower lip, rest. How far the jaw is open comes from the joints Poll and Jaw. Up to a finger's breadth the lower lip reaches up and the mouth stays shut. A horse without `way` (the loose one in the yard) has the face it was built with. Whoever wants a mood there sets `userData.way={mood}` on any parent.

**Dirt grows with the ride.** `soiling()` in `web/horse/soil.ts` is called once in `pose` and works from the ground, the tick, the effort in `s[12]` and the events of `way.ride`. It keeps nothing from the last picture. Leather and boots ask the same numbers through `dirty()`.

**Work shows.** `sweated(s, course, out)` in `web/horse/sweat.ts` is called once in `pose` and turns what he has spent (`s[12]`), the usual warmth of the place in the month of its show and the sun into three numbers in `film.sweat`: wet, lather, blown. `warmth(course)` is .80 in a hall in winter, 1.07 in Dublin, 1.42 in Miami. It keeps nothing, so a seek shows the same horse. The coat (`web/hide.ts`) decides where it lies: first where skin rubs on skin or leather, then along the lay of the hair and downwards. A horse that nobody rides stays dry.

**A horse has its own marks.** `web/horse/marks.ts` ties them to the body: `buildOf(record)` in `web/horse/build.ts` gives them by the number of the horse, `marksFor(build,mount)` finds them again. A body that is copied loses them.

**He looks at things.** `gazing(course)` in `web/horse/gaze.ts` is asked once in `pose` (`gaze.see(s,t,way)`) and chooses from the clock and the state what the eyes rest on: the next fence, the landing, what the neck is bent round to, a lens that comes close, or something about him. `web/eyes.ts` turns both globes there when they are drawn, because only then it knows where the camera stands. The ear on that side goes first, and a long way costs a blink: both are written into `way.mood`. A horse without `way.follow` gets the eyes only. The loose horse in the yard turns its eyes itself and never calls `see`.

**How he was kept shows in the ring.** `careFrom(record)` in `web/horse/care.ts` reads `life.body.shine` and `life.body.dirt`, `buildOf(record)` ties the result to the body and `careOf(build)` finds it again, as the marks do. Coat, horn and tail take it from there. A record without a life changes nothing. Another place that draws a horse of the career passes `careOf(build)` as the last argument of `hide()`.

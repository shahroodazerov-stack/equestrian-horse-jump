# Movement from outside

Real movement of a horse, captured or made in another program, can later replace a gait or a jump. This page says what such a file must hold and where it goes in. Nothing of it is built yet. Everything here was agreed between the horse, the canter and the jump.

**The rule that makes it possible: the ride stays the ride.** Where the horse is, how fast he goes, when a hoof lands, how high he jumps and whether a rail falls comes from the simulation (`sim/`) and never from a file. A file only says what the body looks like on the way. So no score changes, old rides replay, and a file can be put in or taken out for one gait alone.

## What a file must hold

| | Gait | Jump |
| --- | --- | --- |
| One file for | walk, trot, canter on the right lead, canter on the left lead, each at two or three speeds. One lead is enough to start with, it is mirrored | one fence: upright or oxer, height, width, lead before and after |
| Length | four whole strides or more at even speed on a straight line | from two strides before the take-off to two strides after the landing |
| Pictures a second | 60 or more, 120 is best | 120 or more. A foreleg is loaded for less than a fifth of a second |
| Also needed | speed in m/s, the time at which each hoof touches and leaves | the same, and where the rail stands and how high it is |
| Worth having | a turn on both hands, slow and fast canter, change of lead, halt, strike-off | a refusal, a rail that is touched, a drop |

**Format.** GLB with one skeleton and one animation in each file. FBX or BVH will do, they are converted once. A film alone will not do: it needs the joints in three dimensions.

**Frame.** Metres, Y up, ground at 0, the horse goes along +X, his right is +Z. He really moves forward in the file, so that one can see that no hoof slides.

**Joints.** The skeleton may have its own names and proportions. It must have these places, left and right where there are two. A list that says which joint is which belongs to the file.

- Trunk: withers, middle of the back, loin, point of the croup, root of the tail
- Neck and head: base of the neck, middle of the neck, poll, nose
- Foreleg: upper edge of the shoulder blade, point of the shoulder, elbow, knee, fetlock, coronet, toe
- Hind leg: point of the hip, hip joint, stifle, hock, fetlock, coronet, toe

Tail, ears, mane, skin, muscles, breath, rider, reins and tack are not needed. The game makes them, and they follow the body by themselves.

**Rights.** The file must allow a game that is sold and a public repository, and the licence goes with it. Studies often allow neither.

## What is made of it

A tool, once, on a computer and not in the game:

1. Bring it to our proportions: angles for trunk, neck and head, and paths of the hooves in lengths of the leg. A path and not angles, because then a hoof that stands really stands.
2. Cut it into one stride from phase 0 to 1. Phase 0 is the left hind hoof at walk and trot and the first hind hoof at the canter, as in [gaits.md](gaits.md). The mean of all strides is taken, and what is left over is kept as a small second layer, so that no two strides are the same.
3. A jump is not cut by phase but by time: `incoming`, the seconds to the first forefoot on the ground, and before the take-off the seconds since the last hind hoof left.
4. Written as a small table in `public/horse/`, a few dozen kilobytes for each gait.

## Where it goes in

One place in `web/pair.ts`, in `pose()`, in two steps:

- **Trunk, neck, pelvis:** where the waves of `gait-trunk.ts` and `gait-rear.ts` are added up, and the `Shape` of `jump-form.ts` over a fence. The table gives the same numbers instead.
- **Legs:** the place of each hoof (`toe.x`, `toe.y`, `flex`) before `placeLeg`, which works out knee, hock and fetlock as today and keeps a standing hoof on the ground.

Each has a weight from 0 to 1. At 0 it is today's horse. On top of it, as today, come the rider's hand and leg, his weight, the turn, tiredness, mood, the ground and the horse's own way of going. So an outside canter is still collected, long, heavy or against the hand, and the player still reads it.

## How we know that it is better

- `tests/horse/` as it is: nothing leaps from one tick to the next, hooves stand, hands stay at the reins, the tail stays outside the legs.
- `tools/gait/body.ts` for roll, pitch and height beside the numbers from studies in [gaits.md](gaits.md).
- A film at full speed, before and after, from the follow camera and from the side. If it is not better there, it stays out.

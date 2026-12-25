# Dressage

A new dressage test is ridden on revision 29: `sim/ride29.cpp`, built by `bash tools/compile-ride29.sh` (clang only). It shares the body of the horse with the jumping, `sim/world/horse.h`. There a trait, `school`, is 0 for the horse who jumps and 1 for the schooled one, and nothing that the schooled one can do changes a number of the other. The career and the championships ride revision 21, on which their rivals were measured.

## What a figure is made of

There is no key for piaffe. The figures are what the horse does when the aids come together, so each of them can be nearly right, too fast, or forced.

| Figure | What the rider does | What the horse does |
| --- | --- | --- |
| Collection | Legs in the beat, into a hand that holds | The work of the hind legs goes up instead of ahead. The stride is shorter and hardly slower |
| Passage, piaffe | More of both, and deeper in the saddle | `lofty` grows. With enough spring he trots nearly on the spot |
| Extension | Legs, and the reins let go | Longer strides |
| Shoulder-in | Inner leg, outer rein, eyes along the track | He bends round the leg and moves away from it |
| Half-pass | Outer leg, weight and eyes to where he goes | The whole horse goes sideways, legs crossing |
| Pirouette | Collected canter, both legs, both reins, eyes round | The canter turns about the inner hind foot |
| Flying change | The hip (X) in the moment no foot is down | Without spring he changes in front only, and the judge sees it |
| Down into another gait | Hand and seat, and the legs quiet | A leg that goes on driving holds him where he is |

A leg that never lets go makes him wild and he stops minding it. In the Grand Prix that costs more than half of the marks.

## The judge

`web/ride/figures.ts` reads the quality of a figure off the horse alone: the length of the strides, spring, bend, the angle to the track. Which key was pressed is not known there. `Judge` in `web/dressage.ts` uses it from its fourth revision on. That revision also has half-passes as steep as a horse can go, judges a pirouette by how far he has turned, and puts the track 80 cm inside the rail.

## Help

Guided, the player steers nothing and asks for the figures with the keys of the older tests (hold Space, V or Z), and the simulation rides the aids. With Club the turns are ridden for him and his seat is safe. With Expert everything is his. `web/interface/court-cue.ts` names the aids of a figure as long as the horse does not do it, and is silent when he does.

## Riders who test it

    npx tsx tools/riding/dressage.ts asks         # asks for the figures, as with Guided
    npx tsx tools/riding/dressage.ts aids gp      # eyes, reins, legs, weight and hip. A line for each movement
    npx tsx tools/riding/dressage.ts keys gp      # the same rider tapping keys

`tests/riding/dressage29.test.ts` rides all five tests with the first two and the Grand Prix with the keys, keeps the rides, plays them again and compares good aids with bad ones.

| Test | asks | aids | keys |
| --- | --- | --- | --- |
| Halt at X | 79 % | 89 % | 87 % |
| Eventing | 77 % | 89 % | 80 % |
| Grand Prix | 73 % | 86 % | 76 % |
| Special | 73 % | 84 % | 76 % |
| Freestyle | 68 % | 80 % | 72 % |

The judge asks who rides (revision 5 of the judging, `ownShare` in `web/dressage.ts`). With every help on, a figure is worth 16 % less, with Club 3 %, and a halt always counts in full. Without this a guided ride without a fault stood level with somebody who rode all of it. A test from before keeps the marks it had.

The championships of the main menu have moved to 29 with a field set beside these riders, see `tests/career/dressage.test.ts`. The career, and a championship begun before, stay on 21.

# Dressage

A new dressage test is ridden on revision 31: `sim/ride31.cpp`, built by `bash tools/compile-ride31.sh` (clang only). The body of the horse is the one of the jumping with a few lines of its own, `sim/court/horse.h`. There a trait, `school`, is 0 for the horse who jumps and 1 for the schooled one, and nothing that the schooled one can do changes a number of the other. The career and the championships ride revision 21, on which their rivals were measured.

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

`tests/riding/dressage31.test.ts` rides all five tests with the first two and the Grand Prix with the keys, keeps the rides, plays them again and compares good aids with bad ones.

| Test | asks | aids | keys |
| --- | --- | --- | --- |
| Halt at X | 79 % | 89 % | 87 % |
| Eventing | 77 % | 89 % | 80 % |
| Grand Prix | 73 % | 86 % | 76 % |
| Special | 73 % | 84 % | 76 % |
| Freestyle | 68 % | 80 % | 72 % |

The judge asks who rides (revision 5 of the judging, `ownShare` in `web/dressage.ts`). With every help on, a figure is worth 16 % less, with Club 3 %, and a halt always counts in full. Without this a guided ride without a fault stood level with somebody who rode all of it. A test from before keeps the marks it had.

The championships of the main menu have moved to 31 with a field set beside these riders, see `tests/career/dressage.test.ts`. The career, and a championship begun before, stay on 21.

## The boards, and the pirouette

Revision 29 lies finished in `sim/old/29`. Two things are different on 31.

- **He does not run into the boards.** 29 held his place there and not his pace, so he trotted on the spot with sliding feet, in the hard case of the test for nine seconds. Now `boards()` looks at how tightly he would have to turn to stay inside. While the rider can still do it himself nothing happens. After that the horse turns away as tightly as he can, to the side where he is looking or where the rider clearly wants him, and goes slower where that is not enough. What the boards take from his way they take from his pace. The entrance is closed once he is through it.
- **A canter pirouette takes its time.** .82 to .87 s to a stride instead of .65, real ones .88. A leg lasts for as many strides as before, so it asks no more of the rider, and the beat comes back as soon as he looks out of the turn.

From judging 5 on the diagonal of the freestyle to B runs into the circle. Before, it ended at the boards and he had to turn round by 150 degrees on the spot. A rider with small errors came to between 57 and 79 % there and now comes to between 73 and 82.

## Somebody who does what the page says

    npx tsx tools/riding/obeys.ts gp say

`tools/riding/obeys.ts` is a rider at the keyboard who has never seen a test and presses what the page names, nothing else. Where he is stuck, or is sent from one order to the next and back, the page is wrong and not he. He came to 48 % in the Grand Prix before, and now rides all five tests to the end with 70 to 87 %.

- **One order at a time.** `Coach` keeps an order until it is met or no longer fits, and does not go back to the one before within two seconds. In the extended walk that is the left and right leg in turn with long reins, from beginning to end.
- **The halt stays on the page once it has been shown** (`Halting`), and it is asked for as early as he needs from the pace he is in.
- **A halt in the wrong place costs marks and the test goes on.** From judging 5 on a halt counts wherever he stands, whoever rides past the letter goes on after 16 m, and no figure waits for ever.
- **A leg at the halt moves him** although a rein is still held. For 1.2 s the hand gives way, then it is the rider's again.
- **The note says what was behind in this figure**, measured against what a good ride has there. Before, 30 of 35 lines were "Straighten the line".

`tests/riding/obeys.test.ts` keeps all of it.

## What once was luck

Clean rides of the same rider came to between 65 and 85 % in the Special. Four things decided that and none of them was the rider:

- **A figure was over only when he came within 1.8 m of its last letter.** Three metres beside it the test waited for ten seconds, he rode on, and the next six figures were too far away as well. From judging 5 on it is over when he comes past the letter, with the mark that its line is worth.
- **A light leg in the walk made him trot.** After a halt or a trot he crept along at .3 m/s, the leg that should give him a walk gave a trot, the hand took him back, and so on for eighty seconds. A light leg now only makes the walk longer. For the trot he wants a new firm one, or one that stays on (`Aids::walks`, `w.sent`). In 48 rides he fell into the trot 15 times instead of 384, and the walks have 8.2 on the average instead of 6.7.
- **In a slow canter he changed in front only.** The limit was 3.4 m/s, above the pace of a real collected canter. Now 3.1.
- **The hand of a rider out of a pirouette** still costs him a line of figures in two rides of sixteen: full legs, a horse on the right lead, and eyes to the left.

A rider who always holds a little too firmly now loses 3 points and not 10. The rest were figures that he had lost for the reasons above.

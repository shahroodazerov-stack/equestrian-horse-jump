# Distances that ride

A horse at a working canter lands, takes a whole number of strides and leaves the ground again. From the back rail of one fence to the front rail of the next that makes about 7.6 m for one stride, 11 m for two, 14.5 m for three, and 3.5 m more for each further one. A line that falls halfway between two of these can't be ridden well by anybody.

The layouts of Masters, Classic, Sprint and Challenge were drawn before the horse had a real stride. On version 23 a third of their lines fell between two strides, and half of those in Challenge. `content/distances.ts` now sets the fences: each one moves along its line as little as possible, never nearer to the turn before the first fence and never to a place where the way comes by twice. The way itself, the numbers, the heights and the kinds of fences stay. Combinations keep their one or two strides.

What is left is the question of the course: a short line asks the rider to collect, a long one to go on. The shorter the line, the less can be left over, because there are fewer strides to change.

| | lines | between two strides before | now |
| --- | --- | --- | --- |
| all four courses of 32 venues, straight lines under 29.6 m | 1304 | about a third | 10 |

- Rides saved before that carry their own course and play as they were. `content/before.ts` builds the courses as they were drawn, so that a save with such a ride in it is still accepted: a save is taken whole or not at all. `tests/riding/before.test.ts` keeps that.
- Five fences of the 22 newer venues start half a metre further on (`nudges` in `content/world.ts`), because the full help did not clear the course otherwise.
- Eight tests of the way a horse moves know the landings of the old Challenge courses to the tick. They ride `tests/fixtures/earlier/challenge.ts`.
- `tests/riding/distances.test.ts` counts the lines. `tools/riding/unfair.ts` rides them and says which ones cost a rail for no fault of the rider.
- After a change of the plans run `tools/courses/jumpoffs.ts`: a jump-off is made of the same fences.

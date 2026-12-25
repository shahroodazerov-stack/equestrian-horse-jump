# An evening as it is broadcast

Every picture of a round that is not the picture he rides with: who films it, when it is cut, and what stands on it. While he rides nothing is cut. The player keeps his own camera from the bell to the finish.

## Before the bell

A Grand Prix, a jump-off, a final, a championship and a nations' cup begin in the lane behind the gate. All other classes begin with the flight from the page before the ride, or beside the gate.

| Shot | Seconds | File |
|---|---|---|
| Their two faces in the dark lane, from a camera that walks backwards | 2.4 | `web/show/entrance.ts`, `before` |
| From behind, and the hall opens round them | 6 | `behind` |
| In the ring: he trots out of what the place is known for, halts, greets the jury, and the operator goes in on the rider | 6.3, and 7.7 on a horse with a body of his own | `web/show/opening/greet.ts` |
| The bell, and the cut behind the horse | | `entered` |

The name card comes 0.6 seconds after the first picture in the ring and stands for five. Before that the picture is alone, only the captions stay: `web/show/shot.ts`.

In the jump-off he has greeted them already. There the lens beside the gate takes over from the lane. Whoever tries the same course again begins nearer to the gate, and a restart has no opening at all.

One press goes from the lane into the ring, a second one into the saddle. Any aid goes into the saddle at once.

## After the finish

| Shot | Seconds | File |
|---|---|---|
| The camera he rode with goes along through the line | 0.85 | `web/show/away.ts` |
| His face, through a long lens from far down the ring | 2.45 | `web/show/finish/rider.ts` |
| The two of them go by, from the side | 2.5 | `web/show/way-out.ts` |
| The fence that decided the round, once more | | `web/show/again.ts` |

The side view takes the place where what the ring is known for stands behind the horse, in Paris the golden staircase. The result comes on the screen after 5.8 seconds, when the pictures have been seen (`comes` in `web/interface/finish.ts`).

A long lens that follows a horse makes the background run. `web/show/pan.ts` measures how fast the lens turns and gives the picture its streaks, here, at the greeting and at the prize-giving.

## The place in front of the jury

`web/show/opening/mark.ts` looks for it on every course: free ground for eleven metres of trot, a lens that sees all of it, few fences in the picture, and behind the rider what the place is known for, as tall as the picture allows. `tests/show/opening.test.ts` tries it at every show ground.

What a place is known for is one line in `web/show/opening/sights.ts`: where it stands, how tall and how wide it is. Paris has the golden staircase. A place without a line has the stand on its long side behind him.

The trot, the halt and the hooves are a ride of their own in the simulation (`arrive.ts`), over a ring without fences. The ride that is scored knows nothing of it, and he stands where he always stood when the reins are his.

## Sound

`gate.word`, `gate.call` and `gate.bell` in `web/show/entrance.ts` are filled in by `web/show/feature.ts`: the trainer in the lane, the loudspeakers, the bell. `app.audio.bow()` is asked for when he halts, and the stand goes quiet while he bows.

After the finish and in the replay see [the replay](replay.md), at the prize-giving see [the honour](honour.md).

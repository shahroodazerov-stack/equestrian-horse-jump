# An evening as it is broadcast

Every picture of a round that is not the picture he rides with: who films it, when it is cut, and what stands on it. While he rides nothing is cut. The player keeps his own camera from the bell to the finish.

## Arriving

Whoever opens a show for the first time sees the place before the letters of the page come: three takes of twelve seconds together, and any key ends them. `web/show/arrival/play.ts` has the clock, `takes.ts` the lenses.

| Take | Seconds | What it shows |
|---|---|---|
| `fence` | 3.6 | A fence of this course from near, sharp first, and then what the place is known for behind it |
| `known` | 3.2 | What it is known for: `arenas.ts` for a town, `country.ts` for a landscape. Without a line it is the stand or the first water |
| `rise` | 5.4 | Up from behind your own horse, to the very place where the crane of the page stands |

A thing that lies far behind the stands comes near in a long lens (`knownTake`): the lens slides or rises, and the rows in front go past it. The measures in `arenas.ts` were read out of the built scenes.

Each take is searched for on this course: no fence, tree or tent may stand in front of the lens (`clear`). The grass, the fences and the sharp shadows are drawn round the horse, so in the first two takes he stands behind the lens (`behind`). It comes once for each show and each evening, and never with reduced motion or without a graphics card. `score` takes the music and the sound of the place.

## Before the bell

A Grand Prix, a jump-off, a final, a championship and a nations' cup begin in the lane behind the gate. All other classes begin with the flight from the page before the ride, or beside the gate.

| Shot | Seconds | File |
|---|---|---|
| Their two faces in the dark lane, from a camera that walks backwards | 2.4 | `web/show/entrance.ts`, `before` |
| From behind, and the hall opens round them | 6 | `behind` |
| In the ring: he trots out of what the place is known for, halts, greets the jury, and the operator goes in on the rider | 6.9, and 8.3 on a horse with a body of his own | `web/show/opening/greet.ts` |
| The bell, and the cut behind the horse | | `entered` |

After RIDE the screen is black until the first picture of the lane is drawn (`dark` in `web/show/shot.ts`). Nothing of the page may stand there.

The groom runs beside the horse and the trainer waits further on (`web/people/cast-lane.ts`). `hers.at` and `hers.long` tell her when her voice begins. The rider strokes the neck, looks up to the light and salutes: `moment` of `web/people/ride-moments.ts`, called before each picture. After the bell he takes up the reins and looks for the first fence, until he moves off (`web/show/opening/ready.ts`).

The name card comes 0.6 seconds after the first picture in the ring and stands for five. Before that the picture is alone, only the captions stay: `web/show/shot.ts`.

In the jump-off he has greeted them already, and it begins with the face of whoever leads: `web/show/opening/rival.ts`. They wait on horseback in the mouth of the lane with the hall behind them, three seconds with name and time, and they still stand there as you ride by. `post.ts` says where a lane is wide enough for it, which so far is Paris. After the lane a lens in the ring takes over, and he rides towards it (`meets` in `ride-in.ts`). Whoever tries the same course again begins nearer to the gate, and a restart has no opening at all.

One press goes from the lane into the ring, a second one into the saddle. Any aid goes into the saddle at once.

## After the finish

| Shot | Seconds | File |
|---|---|---|
| The camera he rode with goes along through the line | 0.85 | `web/show/away.ts` |
| His face, through a long lens from far down the ring | 2.45 | `web/show/finish/rider.ts` |
| The two of them go by, from the side | 2.5 | `web/show/way-out.ts` |
| The fence that decided the round, once more | | `web/show/again.ts` |

After a clear round the shortest turn may be the reason. Then the replay begins with the turn: `bendOf` in `web/show/replay/decisive.ts` finds where it begins, where it is tightest and where it ends, and the lens stands inside it (`bend` in `replay/shots.ts`). It counts only if it is less than four seconds before the fence, so that both fit into eight seconds. What was good is shown again without a red word beside it.

The groom comes with the rug when the horse walks (`meet` in `web/people/cast-lane.ts`). He takes the side on which he does not hide the horse from this lens, `covers` measures it, and that is mostly the far one: over the neck one sees his face when he looks up.

In the country the lens that goes along beside the horse passes the flags of every fence. `web/view/above-flags.ts` takes it over them in time.

Trees, posts and people at work stand in the way of a lens. `open` in `web/show/ground.ts` knows the trees and the people, `sight` in `replay/shots.ts` the fences and `posted` the posts of start and finish.

The side view takes the place where what the ring is known for stands behind the horse, in Paris the golden staircase. The result comes on the screen after 5.8 seconds, when the pictures have been seen (`comes` in `web/interface/finish.ts`).

In the country he gallops through the line and comes back to a walk on the way to the start, about sixty metres on (`web/show/finish/country.ts`):

| Shot | Seconds | What it shows |
|---|---|---|
| The camera he rode with goes along through the line | 0.85 | |
| `countryLens` | 2.65 | He comes towards a long lens, and one sees what five minutes of it were like |
| `countryCrane` | 5.7 | From the height of his shoulder nine metres up, until he walks small into the land under the sky |

Some forty people wait behind the line, on both sides of the way on which he pulls up (`web/people/crowd-field.ts`), and clap. Two of his own stand further on, and when he is past them they come in from the side and go along at his shoulder. Where he comes out of the sun a soft lamp beside the long lens opens his face (`web/show/soft.ts`).

The crane stands where one sees far, and best where one of the sights of `country.ts` lies behind him. Both stay on mown ground, so no tree stands before them. The page with the result comes after 8.8 seconds.

A long lens that follows a horse makes the background run. `web/show/pan.ts` measures how fast the lens turns and gives the picture its streaks, here, at the greeting and at the prize-giving.

## The last one to go

After your own round somebody may still pass you. You see the end of that round before your place (`web/career/watch/play.ts`). Every lens stands on the sand and mostly at the side of the horse, never behind for long and never high above (`cuts(film,true)` in `web/director.ts`), and from the last fence to the line it goes along beside. Your time stands over the strap, and the two at the microphone speak over it (`web/show/last.ts`).

1.1 seconds after the line it cuts to you, on horseback in the mouth of the lane (`web/show/finish/verdict.ts`). For three quarters of a second you look at the board and hold your breath, and then one sees in your face what it says.

## The place in front of the jury

`web/show/opening/mark.ts` looks for it on every course: free ground for eleven metres of trot, a lens that sees all of it, few fences in the picture, and behind the rider what the place is known for, as tall as the picture allows. `tests/show/opening.test.ts` tries it at every show ground.

What a place is known for is one line in `web/show/opening/sights.ts`: where it stands, how tall and how wide it is. Paris has the golden staircase. A place without a line has the stand on its long side behind him.

The trot, the halt and the hooves are a ride of their own in the simulation (`arrive.ts`), over a ring without fences. The ride that is scored knows nothing of it, and he stands where he always stood when the reins are his.

## What the public is told

`web/show/scene.ts` says which part of the show is on and for how long: `lane`, `enters`, `named`, `bows`, `names`, `hymn`, `lap`, and when the player last greeted. The entrance and the prize-giving write it, and `web/people/crowd-mood.ts` reads it: hands when he comes into the light, more after his name, none during the salute, everybody on their feet for the hymn, and clapping in time on the lap.

## Sound

`gate.word`, `gate.call` and `gate.bell` in `web/show/entrance.ts` are filled in by `web/show/feature.ts`: the trainer in the lane, the loudspeakers, the bell. `app.audio.bow()` is asked for when he halts, and the stand goes quiet while he bows.

After the finish and in the replay see [the replay](replay.md), at the prize-giving see [the honour](honour.md).

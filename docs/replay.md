# The replay

A replay is a ride seen again, cut the way an outside broadcast does it. After the finish it goes back to the one fence that decided the round and explains it. This page says how a cut is chosen, how the reason is found, and how to add to either.

A replay never changes a ride. It runs the stored ride through the same simulation, reads it, and draws over the picture. Every number on the screen is measured in that ride. There is no text that says more than was measured.

## What the player can do

| | |
|---|---|
| Decisive fence | Button beside the moments, `D`, or the right shoulder button. Once more, and the round goes on. |
| A moment in the list, a fence on the result sheet | The same picture for that fence. |
| Speed | `Slow motion` is the pace of the picture itself. Any other speed takes it over until `Slow motion` is chosen again. |
| Camera (`C`) | From the director to the cameras of the game and back. |
| Drag | Walks the camera round what it looks at, until the next cut. |
| Play after the last picture | The round from its start, or the fence again. |

The bar with the buttons goes away after 2.8 seconds in which nobody touches anything, and the picture takes its place. Any key, the mouse, the pad or a finger brings it back. The first touch only wakes it.

With little motion chosen in the settings there is no wipe, one speed (0.25), one camera beside the fence, no fence after the round, and the bar stays.

## Which fence decided the round

`web/show/replay/decisive.ts` has the list `rules`. It is read from the top. The first kind that happened gives the fence, and `best` picks one when it happened at several.

| Kind | When | Which of them |
|---|---|---|
| out | The round ended at a refusal | That one |
| rail | A rail fell | The one with the clearest reason: the largest cause stands furthest above the next |
| water | A foot in the water | The first |
| stop | A refusal, and the round went on | The first |
| lost | No faults, and the leader was quicker by 0.3 s or more on the way to a fence (`against.ts`) | Where the most time went |
| touch | Touched, and it stayed up | The hardest |
| bold | A stride left out, or a take-off far out, and no time lost there against the leader | The most |
| turn | A turn on less than 16 m, more than 0.8 m shorter in radius than the track, and no time lost there against the leader | The shortest against the track |
| last | None of these | The last fence |

A finished round with exactly one rail always gives that rail. The test rides over a hundred rounds to hold it to that.

## How the reason is found

The simulation adds up the trouble of a take-off from seven parts and lets the hind legs hang by that much (`launch` in `sim/ride.cpp`). `parts` in `web/show/replay/why.ts` takes the same sum apart from what the ride has stored: distance, aid, balance, line, angle, pace, and tiredness, which it leaves to the ride to name. The largest part is the reason. The test adds the parts up again and compares them with what the simulation took.

- A ride that names its cause itself (`report.cause`, revision 22 and later) is believed.
- Lost balance after a turn of more than 60° on less than 13 m is put down to the turn.
- A take-off within 10 cm of the best spot is right. Below that nobody could see a difference.
- A refusal has the reason that the run noted at that moment.

The sentence has up to three parts, and each comes when the picture shows it: the distance at the take-off (`spotWords`), the reason on the way up (`causeWords`), and what became of it at the rail (`endWords`). In `spotWords` and `endWords` the first row whose question is answered with yes gives its words.

**To add a reason:** a row in `causeWords` under its name. For a cause that rides do not name, add its part to `parts` as well, with the same factor as in the simulation. **To add a kind of decisive fence:** a row in `rules` at its place in the order, and its name in `names`. If it is something that went well, say what it gained in `gained`. Then run the test with `SAY=1` and read every sentence it prints.

The texts go through `content/text`, so they can be translated like the rest.

## How the round is cut

`cuts` in `web/director.ts`. All times are ticks, 120 a second.

- No cut in the last three strides before a take-off (`calm`, 216) and none before the canter is back (`settle`, 30). Fences that stand closer together than that share one picture.
- No picture is shorter than two seconds (`least`), except the last one. Between two fences none lasts longer than eight seconds (`most`).
- Two pictures of the same look never follow each other. The looks are behind, side, front, high, close and wide.
- A camera from which a fence hides the horse is not used. `sight` measures by how much the line of sight clears every fence and wing, and `shows` says how much of a stretch a camera really shows.

The round opens with a wide picture at the entrance. For each fence the first row of `table` that fits gives the pictures to try, in that order:

| Fence | Pictures |
|---|---|
| The biggest oxer | on the grass behind the wing if it stands alone, low, head on |
| A combination | the whole row from the side, trackside, from the stand |
| A line | the 400 mm lens from the edge of the ring, trackside, head on, stand, follow |
| Something happened | side, trackside, stand |
| The last fence | head on, low, side |
| Any other | the one longest unseen |

The way to the last fence and the fence itself belong to the lens on the cable, from four seconds before the take-off on, unless a rail fell there or it is the biggest oxer.

Between two fences there is time for a corner, the 400 mm lens, the carriage at the outside rail, a wide picture, or one of the cameras of the game, again the one longest unseen. The carriage is only asked while the horse goes along the long side.

Four of these lenses belong to Light and lens (`web/view/tv.ts`, table `live` in the director). They have no `eye`: the game draws them by their number. `shows` asks them all the same, in the order of the pictures, because they take their place in the first one.

**To add a picture:** a function in `web/show/replay/shots.ts` that gives a list of places, best first, to `place`, which takes the first that is free and sees everything it has to. It returns a `Shot` with its look and an `eye` that says for every position of the horse where the lens stands, where it points and how long it is. Give it a name in `make`, and put that name in a row of `table`, or in `single` or `between`. The test then judges it over some 2,000 pictures.

Dressage, cross-country and little motion keep the simple rule `plain`.

## The pace of a fence

`web/show/replay/pace.ts` is a table of ticks and speeds: from full speed to a fifth at the take-off, slowest at the tick in which the hoof is at the rail (0.075), a last moment to read the lines just before the landing, and back to full speed. When a rail falls the way back is slower, and the camera stands behind the fence and stays on it until the rail is on the ground. The speeds are joined by their ratio and no two ticks differ by a quarter or more, so the eye sees time stretch and no gear change. The picture is drawn between two ticks, so it stays smooth at any speed. Sound plays at full speed only.

## The lines

`web/show/replay/lines.ts`. White is what was ridden, gold is what was right or what the course asked for, red is what went wrong. Every line lies on a darker one, so it reads on sand and on grass. After the finish at a show there is only the measure: white from the fence to where the take-off belonged, red from there to where the hind feet were, and the difference in metres on a red plate.

- The take-off: a bar where the hind feet stood, a dashed gold one at the best spot, and the metres to the fence.
- The arc of the body with its highest point, and how far that lies from the middle of the fence.
- The path of the hoof that touched, or came closest, with a ring in the tick it happened and the centimetres.
- After a short turn, the way that was ridden and the line of the track.

## Shown again after the finish

At a show the fence that decided the round comes again by itself, about five seconds after the finish and in slow motion, before the page with the result. `web/show/again.ts` decides whether there is one and plays it: the same reason and cameras as on the replay page. The cut to it is a hard one: a plate with the number of the fence fills the picture (`wipe.ts`) and shrinks into the label at the lower left (`label.ts`), on the line of the plates before it: at the highest point of a jump the head of the rider is in the upper half of the picture, which has the number, what went wrong, the sentence and *Replay*. That is all the writing there is. The film is ready because `web/show/replay/live.ts` keeps it while the round is ridden. Enter, Space or a click goes on to the page.

A bold take-off (`bold`) has a lens of its own there: `spring` in `shots.ts`, 75 cm above the ground beside the place where he leaves it, from the last stride to the landing. It is slowed down once, at the take-off, and the metres from there to the fence lie on the ground with the number beside them.

Nothing is praised where the horse jumped without the rider. A long take-off, a short turn or the last fence counts only if the two were together over it (`together` in `decisive.ts`, with the limits of `web/interface/verdict.ts`). Otherwise the next best fence comes. If there was none in the whole round, there is no replay.

There is none for a second try, a rehearsal, a lesson, at home, with little motion or on a computer without a graphics card. While it runs, the clock of the commentary goes on (`extra()` in `web/show/away.ts`), so that the two at the microphone can speak over it. Their words for it are in `web/show/lines/en/again.ts`, chosen by the reason that stands in the picture.

## Both horses in one picture

After a jump-off in which nobody touched a pole, no fence decided the round: the clock did. Then the leader's horse comes back beside yours for one stretch of the course, from the same take-off, and the picture shows where the time was won. Name and line on the sand have the colours of the two coats (`web/interface/team.ts`), with a bar at every stride. A coat too close to yours in colour gets white.

`web/show/both/where.ts` looks for that stretch: two fences one after the other, between which the one who came out ahead won at least 0.22 s. Its reason is a stride less, a shorter way or a higher pace, and that is the sentence over the picture. Three cameras follow each other: from the front at the first fence, from the crane on the way, from the side at the last fence, where the second horse arrives later by exactly what the clock says.

The two of them rode in different minutes, so the leader is moved sideways where they would go through each other (`web/view/beside.ts`), 2.2 m at most and never past the end of a rail. The leader's line moves along.

In the crane shot two of the course crew stand at the lower edge with their backs to the lens (`web/show/foreground.ts`), as in every broadcast from a real ring. They stand where the lens goes past them, never before a horse, and where there is no such place there is nobody.

The leader's ride is no recording. `web/show/both/lead.ts` finds one with the time on the scoreboard while you ride, a few ticks in every picture, the same way as the gap at the clock (`web/interface/gap.ts`). Where none was found in time, where one of you had a pole down or where the difference was too small, the deciding fence is shown as before. Everything heavy, a second horse with its rider, the two films and the cameras, is made behind the closed bars. The page after it names the same two fences and the same seconds (`toldOf` in `lead.ts`), and the report takes the leader's times at every fence from that ride.

### The last picture is of the other one

Whoever led when you rode in has waited in the mouth of the lane. When the replay is over the plate comes with that name on it, and the lens has the face while the news arrives in it (`web/show/finish/at-gate.ts`, the faces in `news.ts`).

| Your round | Somebody still to go | One sees |
| --- | --- | --- |
| better than theirs | yes or no | a breath, a nod, half a smile. The strap has their time and what they are behind you |
| worse than theirs | no | the one who has won |
| worse than theirs | yes | nothing, they go on waiting |

The body is asked for at the finish. If it has not come by the end of the replay, the page comes at once.

## Files

| File | What it does |
|---|---|
| `web/director.ts` | The cut of a round and of a fence |
| `web/show/replay/stock.ts` | One pass over a ride: every jump and refusal, and where body and hoofs were in each tick |
| `web/show/replay/decisive.ts` | Which fence |
| `web/show/replay/against.ts` | The seconds from fence to fence, yours and the leader's |
| `web/show/replay/why.ts` | The reason and its words |
| `web/show/replay/pace.ts` | The speed |
| `web/show/replay/shots.ts` | The cameras and what stands in their way |
| `web/show/replay/lines.ts`, `wipe.ts`, `replay.css` | What is drawn over the picture |
| `web/show/replay/film.ts` | Plays it all: the only file that keeps a state |
| `web/show/both/where.ts` | The stretch that decided a jump-off, its reason and words, how far the one is behind the other |
| `web/show/both/lens.ts` | The three cameras for two horses |
| `web/show/both/lead.ts` | The leader's ride, found while you ride |
| `web/show/both/scene.ts`, `trail.ts`, `names.ts` | Plays it, the lines on the sand, the names over the horses |

## Checks

```
npx tsx tests/show/both.test.ts                                        # both horses: the stretch, the gap, the cameras
npx tsx tests/show/replay.test.ts                                      # the fence, words, pace, cut; SAY=1 prints the words
CHROME=/opt/pw-browsers/chromium node tests/show/replay-ui.mjs         # buttons, key, pad, touch, little motion
npx tsx tests/show/replay-sheet.ts OUT.jpg fence|round SITE COURSE SEED NUMBER   # pictures from the real game
```

# The prize-giving

After a class in which you won a rosette, the horses come back in. The order after a ride is: finish, the horse going away, the prize-giving, the page of the result. It comes once for each ride, and any key, click or button goes on. After a Grand Prix or a nations' cup it is 13 seconds of names, 11.6 of the hymn, 4.4 in which the winner lifts the cup, and then a lap round the ring that the player rides, up to 44 seconds. Other classes have the names and the lap. All of that is for whoever has won. If you took any other place it lasts about 14 seconds (`short` in `calls.ts`): your own picture with the rosette, then all of them beside the winner, and the page of the result with the next ride on it. Everything lies in `web/show/honour`.

## When

`when.ts` answers from the outcome of the class and nothing else. A rosette goes to the first three, and to the fourth, fifth and sixth by the rule of the stable door (`placed` in `web/interface/rosette-won.ts`): at least the first five of a class, one in four of a longer one, and nobody for coming last. There is no ceremony without one, for a class that waits for its jump-off, for a training ride, a lesson, a course outside a ring, or after a fall. A class for nations brings in three riders of one team. The two sentences on the plate use only numbers that the list of results has, so a single class, which pays nothing, names no money.

`ended(id)` is told when a ride is over, `takes(id)` gives the ceremony away once. A second look at the page brings no second prize.

## The shots

| Shot | Seconds | What it shows |
| --- | --- | --- |
| `line` | 4.4 | All of them in front of what the place is known for, or of the fullest stand, with their names |
| `you` | 4.0 | Head, rosette and rider, whichever place you took |
| `salute` | 4.6, longer where the winner is somebody else | All of them salute with the right hand. Then the winner's name is out, an arm goes up for the stand, and the second thanks the mare and has a word for the winner (`roar` and `honours` in `stage.ts`). Where you have won the cup comes right after it, and there is no time for both: the second begins at once, you lay a hand on the heart and give it back, and the third waves up to the last row |
| `given` | 9.8 | Only before a hymn: the president takes the cup off its table, carries it across and hands it up to the winner |
| `honoured` | 5.6 | The hymn: a long lens goes from the ribbon up to the winner's face |
| `hall` | 6.0 | The whole place, and down to the three until the last chord |
| `lift` | 4.4 | The last chord has rung, and the winner lifts the cup over his head. The lens falls back with it, and the stand answers |
| `post` | 4.6 | The first picture of the lap, from a tripod inside the ring |
| `off` | 5.4 | The way round begins: a lens beside the track lets the first go by and keeps the others |
| `lead` | 3.4 | You from the front, low, with whoever rides behind you |
| `ride` | up to 30 | The lap, and the reins are yours. Up to 44 where it has no last picture |
| `together` | 7.5 | The last picture: side by side before the stand, from the front |

These are the times without voices. With them the announcer leads (`calls.ts`): he calls from the third to the first, a name comes on the screen when he says it, and the change to the next shot follows him. The time before the lap is 13 seconds where the lap has no music of its own, because the piece goes over then. Before a hymn or a lap that you ride, your own picture gets 5.2 seconds (`slowly`), so that the rosette and the hand of the president have their time, and the last shot waits until the stand has cheered for the winner. If you have not won, he calls you first, in a picture of your own, and then the winner, when the picture of all of them comes.

The hymn comes only where `Honour.grand` says so (`when.ts`). Its two shots are as long as the music: everybody comes in at 5.6 seconds, and that is the cut, and the last chord stands at 11.6. `web/music/feature.ts` puts the hymn and the music of the lap into `pieces` of `stage.ts`.

The cup is handed over in `given` (`web/people/handing.ts`). The three who pinned the rosette stand at a table with a cloth to the ground. He bends, takes it by the bowl, lifts it with one hand under the foot, turns and carries it three metres to the winner's knee. It hangs still while he walks. He raises it, the winner leans down, and for seven tenths of a second four hands are on it. The seconds are `given` in `web/people/ride-moments.ts`, and the hands of the rider follow the two ears of the cup wherever it is. They clap when she has it, and hands are down again before the first note of the hymn. If the three could not be fetched, the winner simply has the cup. `tests/people/handing.test.ts` walks through all of it.

The horses in the row are horses of their own (`named` in `web/horse/feature.ts`): the name decides who fidgets. `Way.row` tells each how much more the day is than an ordinary one, when the stand last went up, and for the winner's horse where the cup is, so that it turns its head to it.

The cup (`cup.ts`, 15,000 triangles in three draws) stands before the winner on the saddle from the first note of the hymn, with an ear in each hand, and only a player who has won sees it. Nothing says where it is. It lies between the two hands of the actor and is worked out after them, inside the picture that is drawn, so it is never late. What the arms do is the moment `cup` in `web/people/ride-moments.ts`: seven tenths of a second into `lift` he breathes in, it sinks a little and goes up, first he looks up at it and then along the stand. When it is over his head the stand gets its applause for a winner (`upAt`). `tests/show/honour-cup.test.ts` has all six riders lift it: the hands stay on the ears, and it does not touch the helmet or the saddle.

There is no black card before it. While the pair canters out (`web/show/away.ts`), the first of the other two horses is made and stays unseen. Then the two bars of `web/show/replay/wipe.ts` close over the running picture, the white one says in which town the prize-giving is and which class it was, the rest is made behind them, and they open on the first shot. With reduced motion there are no bars: the last picture stands until the next one is ready.

The words stand at the lower left on black boards, as on television, your own row on a white one with a red edge. The horses have the rest of the picture.

The table is `cuts.ts`. A slow machine gets the two pictures that stand still, nine seconds. With reduced motion it is one picture of you, seven seconds.

## Who hands it over

A lady of the committee, the president of the show and a young steward with the tray have walked up to your horse when your picture begins: `web/people/givers.ts`, called from `stage.ts`. She pins on the rosette after 1.1 seconds, and the rider leans down to the hand after 2.3. The lens stands on her side. They have left the ring when the canter begins, and they come only on a machine with a graphics card. They are fetched on the page before the ride (`entrance.ts`). Where they are still under way behind the title, they come in with your own picture (`hosts`).

In the picture of all of them the lens goes in on whoever is called, a second before the name, and from the third to the second it widens, because the winner stands between them (`names` in `stage.ts`). The follow spot comes from the roof and leaves the eyes under a helmet in the dark. So every picture has a soft lamp beside the lens, as strong as `lamps` says. `web/show/soft.ts` adds no light for it: what comes to the pairs from all sides comes a little more from one, and nothing behind them turns pale.

With the rosette on, a photograph is taken for the evening (`takeSoon` in `web/interface/taken.ts`). It stands behind the page of the show and behind the name of the winner until the ring is there.

## The lap

You ride it with the keys, the pad or the finger, as in the round, and the horse does the rest. He knows the way and keeps the canter, so whoever does nothing is carried round. `Reins` in `lap.ts` moves the way sideways, up to 2.8 metres, as far as you ask and as far as there is room, and brings him back before a hedge or a fence. The pace is yours too, between the one in front and the bend ahead. Nobody passes the winner. Space, or a tap on the picture, greets the stand: a lens in front of him has him for 2.9 seconds, the arm goes up, he strokes the neck, and the stand behind him gets up and roars. He can do it again after 6.4 seconds. The winner has an arm up once as the lap is led off. Enter goes on to the result.

Whoever leaves the stand alone is not left alone by it: after 6 seconds he greets it by himself, and again whenever 13 seconds have gone by. In the last 4.5 seconds the one before you sits down and lets you come up to 4.2 metres.

Then comes the last picture of the evening (`together.ts`). It begins with a cut, so they are where the ring has room for it: the first straight piece of the way with 45 metres of free ground for two or three horses side by side, 2.3 metres from one to the next, and for the lens before them. The second rides beside the winner, the winner has the second beside him, and the third has both. Where there is no room for three it is you and the one before you, and on an upright screen as well. Such a place exists in 54 of the 67 cases of the test, a course in each of 32 rings, and in every class in Paris. Without one the lap ends as before. The one who was better has his hand on his heart and gives it to you, you clap your horse and show him to the stand, and after 4.75 seconds all of them have an arm up and the stand answers. They go on ways of their own, and nobody comes nearer to the other than 1.3 metres. Now and then a horse has an idea of his own there and runs on or falls to a side. The hand holds him then, and his nose comes back to the way, so from second 3 on nobody is more than 1.8 metres before or behind the other.

The lens rides over your shoulder on the inside, so that the stand is on the other side of you, and in a bend it looks where you are going. `C` changes to the cameras of the round and back.

`round.ts` looks for the way. It goes along the boards with 2.9 metres between, takes the corners on 17 or 13 metres, and goes round whatever stands there: a search over every two metres of the way and every hand's breadth across. How large the ring is comes from the map of the free ground. A way counts only when three horses fit through: 1.35 metres on both sides, more in a bend and for ten metres behind it, because a horse goes wide there. About half of all courses have one. On most of the others the crew opens one, see below, and on the rest the lap is the long side in front of the stand. The search takes a tenth of a second and is done while the ring is loaded (`lookAhead` in `web/show/way-out.ts`).

The horse answers a rein after four tenths of a second. `Reins` looks from the place and the direction he will have by then, or he swings out of every bend. At the slowest canter he comes round in a bend of seven and a half metres. Where the fences ask for a tighter one the crew opens the track, and he goes slowly until he is out of it. On 329 of 352 courses there is a way all round, and three horses with three ways to pull stay 0.72 m or more from every fence.

## The crew

Where the fences leave no way round, the crew opens one, as at a real show. `crew.ts` takes the way beside the boards and lifts away whatever stands on it: at most six fences, with their flowers, or none at all if that isn't enough. The ground before and behind the three horses is cleared as well, so that nothing stands in front of a lens. With the crew 112 of the 118 courses that were counted have a lap, and all of Paris.

`carry.ts` takes the things out of the picture behind the title, and puts them back when the ceremony is over, for the replay and the next ride. The sand is raked where a fence has stood. The course itself is not touched: the ceremony has one of its own (`without` in `web/show/ground.ts`), with its own map of the free ground.

## The ground

`place.ts` is plain geometry. The lane was tried on all 352 courses, and the test takes every ninth. The line stands in front of what the place is known for (`web/show/opening/sights.ts`), and otherwise at the place with the most room before the fullest stand. The lane of the long side follows the boards and bends in where a fence or a box of flowers stands in the way. It has 1.4 m of free ground on 347 courses and more than 1 m on four others. On the last one, a challenge at Spruce Meadows, there is no way for three horses, and the ceremony ends with the salute. Where the flowers stand is worked out by the rule of `web/borders.ts`, so whoever changes that rule changes `beds` in `place.ts` too. The tripod stands where no fence hides a horse and few are in front of it, and the crew takes those few away with the others (`infront`, `also` in `crew.ts`).

## The horses

Each of them is a ride of its own in the simulation, over a course without fences (`march.ts`), so the legs are true. On the way round they keep 7.8 metres from nose to nose, and 10.5 behind you, because your lens is there. The scored ride is not touched. The others are built like your own pair, with a coat, a kit and a body that follow from the name (`company.ts`). Their hairs and stitches are hidden, and the rest is drawn with fewer triangles over the same vertices. The coats come from different families.

They cost about 30 draws and 39,000 triangles each while the ceremony runs, and nothing before and after it. They are made while you canter out and behind the bars, and dropped when the page opens.

## Rosette and rug

The rosette (`rosette.ts`) is pleated geometry on the bone of the head, at the left end of the browband. The tails hang from it and point to the ground. The colours are those of the ribbons on the stable door, red, blue, yellow, green, orange and pink, because it is the same rosette that hangs there in the evening.

The rug (`rug.ts`) is cut from the outline of the horse that wears it, 24 mm away from the coat, and goes with the pelvis. The hem ends above the stifle, so the thigh moves under it. The class and the city are written on it.

## Sound

The ring announcer speaks through the horns around the ring (`web/show/ring`, `docs/voices.md`), and the two at the microphone are quiet. `app.audio.farewell` gives the applause after each name. `setAnthem(play)` in `stage.ts` is the music under the names: `play` gets the seconds and gives back how to end it early. Then come the hymn and the music of the lap, whose last bar begins 1.9 seconds before the end. `app.audio.greet` is the answer of the stand.

The big screen in the ring has the place and the name of whoever is called, and from the hymn on the winner (`billed`). The paper from the rail and the lights of the telephones have one clock for the whole ceremony: it begins with the first picture, again when the cup is up, and with each greeting on the lap, and nothing flies during the hymn.

## To look at it

`trial` in `stage.ts` holds the clock and shows any moment: `trial.hold(true)` before the page opens, then `trial.to(12.5)`.

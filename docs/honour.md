# The prize-giving

After a class in which you came first, second or third, the horses come back in. The order after a ride is: finish, the horse going away, the prize-giving, the page of the result. It takes 26.6 seconds in six shots, any key, click or button goes on, and it comes once for each ride. Everything lies in `web/show/honour`.

## When

`when.ts` answers from the outcome of the class and nothing else. There is no ceremony without a place in the first three, for a class that waits for its jump-off, for a training ride, a lesson, a course outside a ring, or after a fall. A class for nations brings in three riders of one team. The two sentences on the plate use only numbers that the list of results has, so a single class, which pays nothing, names no money.

`ended(id)` is told when a ride is over, `takes(id)` gives the ceremony away once. A second look at the page brings no second prize.

## The shots

| Shot | Seconds | What it shows |
| --- | --- | --- |
| `line` | 4.4 | All three in front of the fullest stand, with their names |
| `you` | 4.0 | Head, rosette and rider, whichever place you took |
| `salute` | 4.6 | The first salutes with the right hand, and who won by how much |
| `post` | 4.8 | The lap from a tripod inside the ring, and what it is worth |
| `lead` | 4.2 | Low in front of you at the canter |
| `shoulder` | 4.6 | Over your shoulder towards the stand |

There is no black card before it. While the pair canters out (`web/show/away.ts`), the first of the other two horses is made and stays unseen. Then the two bars of `web/show/replay/wipe.ts` close over the running picture, the white one says which class it is, the rest is made behind them, and they open on the first shot. With reduced motion there are no bars: the last picture stands until the next one is ready.

The words stand on the picture itself, at the left, and the horses have the rest. `tone()` in `stage.ts` looks once for each shot at what lies under them and makes the letters white or black. Only your own row lies on a white board.

The table is `cuts.ts`. A slow machine gets the two pictures that stand still, nine seconds. With reduced motion it is one picture of you, seven seconds.

## The ground

`place.ts` is plain geometry. The lane was tried on all 352 courses, and the test takes every ninth. The fences stay where they are. The line stands at the place with the most room before the fullest stand. The lane of the lap follows the boards and bends in where a fence or a box of flowers stands in the way. It has 1.4 m of free ground on 347 courses and more than 1 m on four others. On the last one, a challenge at Spruce Meadows, there is no way for three horses, and the ceremony ends with the salute. Where the flowers stand is worked out by the rule of `web/borders.ts`, so whoever changes that rule changes `beds` in `place.ts` too. The tripod stands where no fence hides a horse and few are in front of it.

## The horses

Each of the three is a ride of its own in the simulation, over a course without fences (`march.ts`), so the legs are true. The scored ride is not touched. The other two are built like your own pair, with a coat, a kit and a body that follow from the name (`company.ts`). Their hairs and stitches are hidden, and the rest is drawn with fewer triangles over the same vertices. The coats of the three come from different families.

They cost about 30 draws and 39,000 triangles each while the ceremony runs, and nothing before and after it. They are made while you canter out and behind the bars, and dropped when the page opens.

## Rosette and rug

The rosette (`rosette.ts`) is pleated geometry on the bone of the head, at the left end of the browband. The tails hang from it and point to the ground. Its colours follow the country of the show: the first prize is blue in the United States and red in Great Britain, Ireland, Canada and Italy. Where no custom is written down it is gold, silver and red.

The rug (`rug.ts`) is cut from the outline of the horse that wears it, 24 mm away from the coat, and goes with the pelvis. The hem ends above the stifle, so the thigh moves under it. The class and the city are written on it.

## Sound

`app.audio.farewell` gives the applause, once at the line and once at the start of the lap. `setAnthem(play)` in `stage.ts` is the one place for music: `play` gets the seconds and gives back how to end it early.

## To look at it

`trial` in `stage.ts` holds the clock and shows any moment: `trial.hold(true)` before the page opens, then `trial.to(12.5)`.

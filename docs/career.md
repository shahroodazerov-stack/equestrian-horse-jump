# The career

A season has 47 weeks, from the winter shows in January to the World Final in December. `content/season-plan.ts` holds the calendar: 181 shows at the 32 venues and the eight landscapes, from national shows to five stars. Each week offers two to five of them. The world list, the start lists and every result are computed from the seed of the career, so a week that was ridden once cannot be drawn again.

## The rules

- **Entry.** National shows are open. Three good rounds at 1.30 m, four faults at most, give the international licence for one-star shows. The world ranking opens the rest: 190 for 2*, 120 for 3*, 70 for 4*, 35 for 5*. An invitation opens one show. The first four of a nation ride in the Nations Trophy and at the Championship, on a horse that is ready for the height.
- **World ranking.** The best twenty results of the last 52 weeks count. Points come from the level of the show, the class and the place.
- **Tours.** Bronze (national and 1* Grands Prix), Silver (2* and 3*) and Gold (twelve 5* Grands Prix). The best eight, eight and seven results count, and the first 20, 20 and 16 ride the finals. All three finals lie in the last weeks of the year: Bronze in week 46, so that a first season has an end worth riding for.
- **Entries.** The page of a show names its best riders before the journey is paid, so a rider can choose the weaker field. The list is the one that rides.
- **Classes.** Speed class, two phases, clear round against the clock, jump-off class, Grand Prix with a jump-off, derby, six bars, two-round final, team class over two rounds, three-day championship, cross-country, and dressage with cross-country. A jump-off keeps the draw. Finals and championships start in reverse order of standing, and the start list only shows the results of those who have gone.
- **Money.** Every price and prize is in `content/money.ts` with its source. A win in a small class brings 230, 380 or 600 euros, so at a show nearby it pays for the lorry and the box, and a weekend without a place costs a few hundred. What a weekend brings above €2 000 is taxed on Monday (`M.taxOf`), and a horse worth more than €60 000 is insured for what it is worth (`K.dearOf`). A weekend that was begun before these prizes ends on the old ones (`pay` of the visit, `former` in `web/contest.ts`). A national show has a box and small fees and pays little, abroad one entry for each horse covers everything. Lessons are given every week, half as many with a show in it. Each week the yard is paid line by line (`K.billsOf`): wages, feed, farrier, vet, lease, insurance and repairs, below nothing as well. The bank stops at −€6 000. What somebody without money can do is `K.ways`: a week at the dealer's, a second horse sold, half of the only one, or a younger one for it. A neighbour takes along whoever can't pay for the lorry, and beyond 900 km for a share of the diesel, so no career ends for want of money. The account of a year adds up to the last euro (`K.accounts`, names of its lines in `content/season-ledger.ts`). A career from before these prices keeps its account, its horses and what was built, changes over with its next week, and hears it once (`K.newPrices`). A debt below the new limit is waited for.

## The plan of a year

181 shows are a lot to read for somebody who rides a dozen. `web/career/plan.ts` proposes ten to fourteen of them for this rider and these horses, in the five chapters of `content/season-shape.ts` (winter, spring, summer, autumn, the final), with one aim for each chapter and at least one reason for each show. Every number in a reason was counted from the career. The rider adds, drops and swaps, and `price()` says what that costs: money at the end of the year, the tiredest start, starts for a tour, water that would come without practice. Nothing is bound to the plan, and weeks without a show pass together. `npx tsx tools/career/calendar.ts fair 7 0 de` prints one.

## What a career remembers

`web/career/facts.ts` says what is remembered, `web/career/notice.ts` makes those facts out of rides, classes and weeks, and `web/career/desk.ts` is the one place that the pages call: each function does one thing by the rules of `web/career.ts` and writes down what it changed. `web/career/saved.ts` reads the memory and the plan back out of a save. A memory that can't be read is left out and costs nothing else.

`npx tsx tools/career/money.ts sum 5 4,7,9 100` rides five seasons with a weak, a fair and a strong rider and prints the account. At 100, three careers each: the weak one ends its years between −1,004 and 2,222 euros and spends twenty weeks a year at the dealer's, the fair one goes from 3,200 to 55,000, the strong one from 14,000 to 215,000 with more left to want than that.

`npx tsx tools/career/worth.ts` rides twelve careers of a level against others at 50, for six nations, and prints this. First the shows of the first ten weeks by the best result of the weekend, then the account at the end of the years, before and after 25 December 2026:

| | cost of the weekend | prizes before | prizes now | paid for by the prizes |
| --- | --- | --- | --- | --- |
| Fair, a win | 688 | 159 | 743 | 60 % |
| Fair, second or third | 1,027 | 109 | 518 | 0 % |
| Fair, a small place | 381 | 10 | 30 | 0 % |
| Strong, a win | 766 | 179 | 840 | 64 % |
| Weak, a win | 731 | 130 | 615 | 33 % |

| Account in thousands | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Weak, before | 5.9 | 8.0 | 12.5 | 20.7 | 18.8 |
| Weak, now | 9.4 | 15.5 | 11.9 | 18.2 | 13.8 |
| Fair, before | 17 | 40 | 66 | 158 | 235 |
| Fair, now | 15 | 32 | 41 | 85 | 154 |
| Strong, before | 17 | 42 | 123 | 277 | 364 |
| Strong, now | 18 | 42 | 83 | 150 | 231 |

## What others want of a season

`web/career/wishes.ts` holds the rules, `content/season-wishes.ts` the words. The federation, the owner of a horse in your yard (Philippa, from her second season with you) and the first firm that pays you each want one thing. Whoever comes later asks for what stands against an earlier wish: another show in the same week, or the same horse often that somebody else wants to see seldom. With all three of them there was such a pair in each of fifteen seasons that the test asks for. In a season with only the federation in it nothing stands against anything.

| Who | Wants | Fulfilled | Missed |
| --- | --- | --- | --- |
| Federation | a clear first round at one show, or a start for the country | €200 to €1,700, and until the end of next season a quarter of every journey to an international show | the seat in the squad at the end of the year |
| Firm | a place in the first five at one show, or one horse at many shows | three weeks' pay at once and another year | the contract ends in the same week |
| Owner | her horse at one show, or at few shows | half of its prizes instead of a third, and a second horse if there is a box for it | a quarter of its prizes, and the second time the horse goes home |

`wishes(career)` gives the list for a page, `told(career)` what came of it last week. A rider or a horse who is hurt that week ends a wish without anybody being cross. What happened is a fact (`wish`), and Philippa's warmth counts it. She never takes the last horse, nor one she has your word on (an open `vow`). Half of the way instead of a quarter kept the weak rider of `tools/career/play.ts` away from the dealer for good, so it is a quarter.

## What money can buy after the third year

- **A second groom** (`works.groom`): a month in advance, then €530 a week ([gehalt.de](https://www.gehalt.de/beruf/pferdepfleger-pferdepflegerin), lower quartile of grooms in Germany). A horse comes home from a show with twenty points of freshness instead of ten, and each night there gives five instead of three. It can go to the next show a week earlier. Who falls into the red has no second groom the week after.
- **Half of a horse** (`K.halfOf`, `desk.share`): from €60,000 on and for a rider among the first 120. Half of the price, half of the prizes and of a sale, and the other half for the same money whenever you have it (`K.ways`, `rest`). Decided: no public price for such a share was found.
- **A horse that is ready for 1.60 m today**, eleven or twelve years old, in three markets of five for the first seventy of the world. It costs what `valueOf` says, €350,000 to €700,000. Decided: a search for asking prices at that height found none that a seller had published.
- **The dealer rings** (`y.again`, `desk.giveBack`) once about each horse that he sold you: when it jumps ten centimetres more than then and twenty weeks have gone by, for 95 % of what it is worth where others pay 82, or for 60 % of the price when something has come out that he had not said.
- **A breeder asks for a young horse** in your field (`y.again` with `k:"young"`, the same button): a year old at least and with a name, for its full value, where the yard's own sale brings 85 %. It comes in about three markets of ten and changes whether you wait for it to be four.

Three careers of a strong rider at 100, the account in thousands at the end of years one to five: before 22, 46, 123, 272, 286, now 23, 43, 96, 146, 179. The fair one ends its fifth year with 62. The strong rider still wins 18 to 22 classes a year. (`npx tsx tools/career/money.ts sum 5 4,7,9 100`)

## How many evenings a season has

`npx tsx tools/career/evening.ts 3 4,7`, two careers each, mean of three years. Minutes of one show with its pages, its warm-ups (one for each horse and day) and the ride itself. An evening has two hours.

| | shows | rounds | warm-ups | minutes a show | of it riding | of it warm-up | evenings a season |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fair, only the Grand Prix | 16 | 25 | 17 | 6.3 | 2.8 | 1.7 | 1.2 |
| Fair, the main classes | 16 | 39 | 28 | 10.1 | 4.5 | 3.1 | 1.6 |
| Fair, everything | 15 | 50 | 41 | 13.8 | 5.7 | 4.8 | 2.0 |
| Strong, only the Grand Prix | 15 | 27 | 16 | 6.7 | 3.2 | 1.8 | 1.2 |
| Strong, the main classes | 16 | 43 | 26 | 10.1 | 4.8 | 2.9 | 1.6 |
| Strong, everything | 16 | 55 | 39 | 13.1 | 5.6 | 4.4 | 2.1 |

This is somebody who reads a third of each page, never rides a round again, and does nothing in the yard. Scenes, the yard, the market, a walk over the course and rounds in between are not in it. `tools/career/season.ts` counts those as well. So a season with everything in it lies below three to five evenings and not above, and no show has to go. What is too much is the warm-up: with everything it takes nearly as long as the rounds, because a horse with one class on each of three days gets three of them. One for each horse and show, before the class that matters, would take about two and a half minutes off each show, and the time would be better spent on the day that counts.

## Who speaks

Six people have something to do with you: Hanneke the trainer, Tomek the groom, Philippa who owns a horse, Valentin who deals in them, and two riders who start in your classes, Halvard Nesset and Luana Prates. How warmly each of them speaks is worked out from what happened and is never stored.

- **Scenes** are rare and have a reason that goes back: a fence that a horse stopped at twice, a promise, a rival beaten by two tenths. `content/story/scenes.ts` says when one fits, `content/story/en` and `de` hold the words, `web/career/story.ts` chooses, `web/career/talk.ts` draws it, keeps it open until it is answered and carries out what was agreed.
- **The rail** speaks after every round, in one breath and only about that round (`web/career/rail.ts`, `content/story/*/rail.ts`). A scene goes first where there is one. Of the sentences that fit, the one that was heard the longest time ago is said.
- **What you ride for** stands on the page of the week: the next thing, this year, one day (`web/career/aims.ts`). Above it stands the thread of the season, beside it what those who pay want, and two wishes that exclude each other stand together (`web/career/pages/stake.ts`). Both show nothing when there is nothing.
- **What decides is seen without scrolling** in every wide window, with up to five horses: the show and its reason, who is fresh, what you ride there, the journey. What is only good to know stands below.

## A show is a weekend

`web/career/weekend.ts` holds the rules, `web/career/showday.ts` what the pages call, `content/season-weekend.ts` the words. Each part gives something to the next, and leaving one out costs nothing but that.

- **How much of it.** On arrival: only the Grand Prix, the main classes, or everything. `K.onward` passes over the rest.
- **Warm-up**, before the first class of a day, once for each horse. The short track that the venue has for its jump-offs, mirrored and lower than the class. Hanneke sets two or three goals out of what this horse got wrong in its last eight rounds, what kind of horse it is and what the course is made of. They are counted from the events of the ride. Each goal met is worth two points of trust that day, and three points of temper less for a horse above 50. It costs no strength. Measured with the riding of revision 22, 264 rounds each at 1.40 m with the good rider of `tools/riding`: a hot, shy horse is clear in 15 % of its rounds, after three goals in 24 %, and in 29 % when it has been in the ring before. A steady horse goes from 44 to 48 %.
- **Opening class.** The horse has seen the ring and has five points more courage for the rest of the show. You see which fence most had down, what it asks, and which fence of the big course asks the same. That is true for your round as well: `web/career/ring.ts` spreads the rails of the others over the course by what was measured in 21,000 fences of the new riding. A fence three or four strides after another came down 1.5 to 1.8 times as often as the average, the last one 1.8 to 2.4 times.
- **Qualifier.** The class before the big one, on an earlier day, decides the order of start. Those who did not ride it go first, the best go last and know what has to be beaten. The order changes nobody's round.

## The jump-off

A jump-off is the course that was just ridden with fences taken out. `content/jumpoff.ts` cuts it, `content/jumpoffs.json` holds which fences stay and the way between them for all 64 courses, and `npx tsx tools/courses/jumpoffs.ts` looks for them again after a course has changed. A cut is only kept if a horse has ridden it clear three times. National shows end with a Small Grand Prix at 1.20 m, open to horses up to 1.25 m, so that a first show has a Sunday.

Its course is one of its own. `content/sunday.ts` takes the big course of the venue and leaves nine to twelve efforts of it standing, without water and without a treble, lowers the cups and numbers them again. Where the big course leaves no good way round it takes the derby. Nobody else rides that ground plan at the show, and it has its own jump-off. `content/sundays.json` holds which fences stay, and `npx tsx tools/courses/sundays.ts [picture.svg]` looks for them again. A course is only kept if the good rider of `tools/riding` finishes it three times on the riding of today with two rails at most, and clear at least twice.

## What makes the next weekend

Four things, each a file of rules with its words beside it. All of them are decided by the seed, nothing in them asks for the clock of the real world, and nothing is lost by leaving one out.

- **The rival** (`web/career/rival.ts`): one rider at a time whose results are closest to yours. Before anybody has seen you ride it is Luana, from the yard next door. After that `chances()` works out for every rider how often you would have been in front of them in your last fourteen classes, with the rule that gives them their rails, and corrects it by what really happened between you. Halvard, Luana and Valentin go first when they are within 15 points of one in two. The rival goes to your show unless the ranking, a team or an injury keeps them away, starts in each class that you ride, and before you where only the lot decides. Their rounds are drawn with the dice they always had, and nobody else's change (`tests/career/rival.test.ts`). They are replaced when you have won seven of the last eight meetings, or they six of them.
- **Three horizons** (`web/career/horizons.ts`, `content/season-horizons.ts`): this round, this weekend, this season. Nothing is stored. The one that is nearest to being reached is shown, and what was ridden before counts for the next.
- **What a result opened** (`web/career/opened.ts`). The page after a class and Sunday evening say one thing before any money: the licence, an invitation, the shows of the next stars, a height, places in the world, a part of the way for the horse, in that order. If nothing came of it, the line says what is one result away. It compares with `visit.was`, kept on arrival, and with next Monday, worked out in a copy, so the place it names is the one that stands there on Monday.
- **Sunday evening belongs to the next show**: its picture and town, the day, and how it stands with whoever rides there. Then this weekend, and the euros last and small. The page after a class has the round and the people beside you, the prize-giving has the horse, the prize money and its year.
- **The line before Sunday** (`web/career/cut.ts`, `seats` in `web/contest.ts`): at a star show without a team class 18 to 27 riders start in the Grand Prix, by the better of their two places on the days before. The others ride the consolation class on Sunday, over the small course of the venue. How many is decided: the sport takes more of them out of longer lists. `K.sunday(career)` says how it stands. A visit from before there was a line ends as it began.
- **A week at home is one ride** (`web/career/training.ts`, `content/season-training.ts`): one of the trainer's eight exercises in `content/exercises.ts`, one skill and five tries in a minute and a quarter, chosen by the worst thing that happened to this horse at its last show. Rails at oxers bring the oxers, rails in a combination the doubles, rails at uprights the counted strides, rails on the way home the short ones, a stop the narrow fences or the water, lost time the forward strides or the tight turns. The player rides the aid himself that the exercise is about. Once a week, and only with a reason. They are ridden on 30 like the show, over the wider rails that Riding set for a horse with a body. Reached, the horse has some points more of one trait at its next show. Not reached, one sentence says what went wrong most.
- **The weeks between two shows** (`web/career/home/`, `content/home-line.ts`, `content/home-duel.ts`): the week after a show has the trainer's ride. In the middle somebody comes for one jump-off over five or six low fences, about every second time: Luana, Valentin or a rider of your own nation who is about as good as you, never the one who came the last time. A scripted rider rides it in the simulation first, and that ride is in the ring beside yours. The loser pays the entry of the next show or puts the poles away, and one more try each is ridden if less than half a second lies between you. The week before the show has its hardest related line, four times, with the ground and the numbers of the fences there. `tests/career/home.test.ts` holds both against the course of the show. A strip on the page of the week shows what is next, one press rides it, and nothing is lost by leaving it out: a ride costs a little freshness and brings nothing. Where the fences stand is one line in `content/home-ring.ts`.
- **What nobody saw coming** (`web/career/sudden.ts`, `content/season-sudden.ts`): six things, never one of them twice in a season. A rider is hurt and the horse needs one, the ring is under water, a shoe is lost at the gate, a place is free one level up, the rival has no groom, somebody offers for a horse. Each answer has its price on it, and some come back: the horse is offered to you in spring, a journey is shared, a hoof hurts, the rival rides the horse you left.

`npx tsx tools/career/weeks.ts 4 1 weak 50 pace` rides the weeks at home on 30, the player by turns at two paces, the others at 50, where a new career begins. The weak player lies between two scripts: one keeps his hands and legs still under all the helps, one disturbs the horse. 15 to 26 guests a column, so ten to thirteen points either way:

| | weak, still | weak, disturbs | fair | strong |
|---|---|---|---|---|
| You win at home | 38 % | 38 % | 36 % | 70 % |
| Rails, yours and the guest's | 1.2, 0.1 | 1.0, 0.2 | 0, 0.1 | 0, 0 |
| Decided by less than 1.5 s | 28 % | 31 % | 44 % | 85 % |

In the small ring at home nobody can hold the leg down all the way round: at full pace the horse runs past a fence on three of the eight courses.

`npx tsx tools/career/pull.ts 3 2,5,8` counts it over nine careers of three seasons on 26 against a field of 99, about 420 shows (weak, fair, strong rider):

| | weak | fair | strong |
|---|---|---|---|
| The rival is at the show | 89 % | 86 % | 81 % |
| The rival is beaten | 40 % | 49 % | 58 % |
| Out of the Grand Prix at the line | 39 % | 13 % | 5 % |
| In by less than five places | 27 % | 11 % | 10 % |
| Something nobody saw coming, of all shows | 23 % | 26 % | 21 % |
| A ride at home, of all weeks | 29 % | 35 % | 35 % |
| The ride at home is reached | 93 % | 84 % | 97 % |

Over six careers of six years, about 1,200 meetings a cell, the rival is beaten in 43, 50 and 53 % against 99, and in 50, 53 and 63 % against 50, where a new career begins. The weak rider at 99 stays under one in two because hardly anybody who goes to his shows is as weak. What a ride at home is worth was ridden on version 25 by the scripted beginner over 120 courses of 1.40 m: 1.11 rails a round become 0.80 after the oxers, the doubles, turns, narrow fences and counted strides, and 0.78 after the forward ones, where the rails of the last third fall from 0.61 to 0.33. After the water and the short strides the horse looks at 0.3 and 0.8 fences a round and no longer at 2.3. With half as much again a weak rider gets rich in the first years. `npx tsx tools/career/drills.ts 120` says it again, `npx tsx tools/riding/exercises.ts n=10 tall=130` how many of the five tries each scripted rider gets right: on 26 the good one between 4.1 (forward in five) and 4.9, the nearly perfect one between 4.2 and 5. The beginner, who disturbs the horse, gets 3.6 of the counted strides, about 2.3 of the oxers and the water, 1 of the turns and none of the narrow fences: for him most weeks at home end without a gift.

## What a horse is in the game

A horse has a height it is ready for, a height it can reach, freshness and fitness, and a character: the record of `content/horse.ts` with power, care, courage, temper, stamina and stride. The height is an entry rule. The character is what a ride feels: `K.bodyOf(state,horse)` is the `Mount` that goes into it, with whatever has come to light about that horse. Up to revision 21 the simulation reads only the build and the fatigue at the start; from revision 22 it reads all of it. Each point of freshness that is missing puts 0.8 points of fatigue on the start. Fitness decides how much a round costs and how fast a horse recovers.

**Which riding.** `web/career/riding.ts` names it: 30 for show jumping, everything at home (`measured`) and the country (`galloped`), 25 for the championships of the main menu (`rated`), 21 for dressage. The number is written into the class at the start (`live.v`), so a class that was begun on 21, 25, 26 or 27 is finished on it, and the next class of the same weekend is ridden on the new one. The career does not follow the newest riding by itself, because the other riders are measured against one of them. When the next one comes: ride `tools/career/balance.ts` and `tools/career/country.ts` on it (`VERSION=31`, or the number as a word of the second), refit `skills` in `tools/career/play.ts`, set `clock`, `rough` and `content/strength.ts` with `tools/career/won.ts`, look for the others with `tools/career/watch.ts` (`saddle` in `web/career/watch/find.ts`), ride `tools/career/weeks.ts` (`small` in `web/career/home/weeks.ts`), then raise `measured`. `strain` turns the fatigue of the career into that of the ride: 0.1 becomes 0.03, 0.3 becomes 0.16. On 30 a good rider feels nothing up to 0.08 and has twice the faults at 0.16.

**Across the country.** On 21 whoever galloped flat out and pressed Space anywhere was clear and won half of the classes. From 27 on (`byTheClock`) two rules of eventing count. Of two with the same score the one nearer to the time allowed is in front (USEF EV106, the British riding clubs say the same). To halt, walk or circle between the last fence and the finish costs 20 (wilful delay, USEF for the lower levels; `waited` in `web/contest.ts` takes less than 3.2 m/s on average for it). The seconds off the time are the fourth number of such a round. A class without that number, begun before, still goes to the faster one. The strength of the career counts here as well (`afield` in `web/rivals.ts`). Measured on 30 with `npx tsx tools/career/country.ts`, 72 rounds each over the eight countries in the weather of the day, among five worlds, in %:

| Rider | home | clear | at 50: wins, first three, first eight | at 100 |
|---|---|---|---|---|
| Flat out, Space 4 to 12 m before the fence | 56 to 74 | 50 to 64 | 2 to 4, 23 to 30, 50 to 64 | 2 to 4, 12 to 17, 50 to 64 |
| Flat out, and waits for the clock | 64 | 0 | 0, 0, 0 | 0, 0, 0 |
| Beginner, straight way | 67 | 47 | 3, 21, 47 | 2, 11, 47 |
| Beginner, longer way | 100 | 94 | 7, 43, 95 | 5, 24, 95 |
| Good, minds the clock | 90 | 54 | 14, 36, 73 | 9, 26, 70 |
| Nearly perfect | 99 | 88 | 20, 60, 93 | 15, 45, 93 |
| Nearly perfect, minds the clock | 99 | 83 | 34, 67, 89 | 22, 57, 89 |

**What an age may do** (`ripe`): 1.20 m at five, 1.30 at six, 1.40 at seven and eight, 1.45 at nine, 1.55 at ten, 1.65 from eleven. The first three are close to what the championships of young horses ask. `web/yard/growth.ts` has the same steps, and its test holds the two together. The Yard proposed 1.50 m at eight and 1.60 at ten. With that the fair rider had 113,000 € of prizes in the second year and the strong one half a million in the bank after five, so the middle years stay lower.

**The market.** Five horses, a sixth for a rider among the first 120, for four weeks. Horses for sale have a stronger character than one drawn by chance. The character moves the price by a quarter down to a third up: care counts most, then courage, stamina, a quiet head. The second and the third horse of the list are always the same age, can and could jump the same, cost the same within two per cent, and are as unlike each other as twelve tries allow.

`web/career/market.ts` holds the rest. The advert (`sight`) names the two best sides and what the horse is ready for. It is true, and it leaves out the worst side; the line under it says what somebody who has read many would ask. About three horses in ten hide something: legs, wind, a sedative, a height it never passed, two years, or fear of new places. Families and breeders less often than dealers. Of 64 such horses, asking found 24, the papers 18, both and the small vet (€200) 45, both and the large one (€900) 60. The vet costs the same if nothing is found. A trial (`trial`, `tried`) is three fences below its height with the horse as it is, two horses a week, and it shows character, never the hidden thing. `offer` bargains: a twentieth below the asking price at least, a fifth if the seller has no time, and the advert says why there is none. Three bad offers and the horse is no longer for sale. What was hidden comes out in May, or after a quarter of a year; a sedative after two weeks. From then on it is in the ride, in the price, and a fact (`found`). What you found before buying lowers the price before, and what you ask when you sell.

## When something goes wrong

`web/career/harm.ts` holds the rules, `web/career/setback.ts` what a page shows, `content/season-setback.ts` the words. Nobody has to load an older save, and the career never ends.

- **A fall** ends the class and the day. The doctor lets the rider start again on the next one; one fall in five costs two to six weeks. Then every show says in which week you are back, the lessons go on from the ground and Hanneke rides the horses. The horse has nine points less courage and trust until it has finished one round with a rail at most.
- **A horse that is hurt** (a knock, a strain, a tendon) misses one to sixteen weeks. Sound horses lose 3.4 % of their weeks, three times as many if they always start tired. Real show jumpers of the top sport lost 6.0 % of 39,028 days (Egenvall and others 2013, read as a search result). `h.hurt.until` is the first week in which it can start.
- **A horse that never jumps again**: 0.3 % of sound horses in a year, more of the old and of those with bad legs. It leaves the sport, is in no pain, and carries children on Thursdays for €40 a week.
- **Nobody to ride**: if none of your own horses can start within three weeks, Valentin lends one (`K.ways` with `loan`). If the last one has just gone, he does it in the same week. He pays the box and keeps two thirds of the prizes, and the horse goes home when one of yours can start.
- **What came out in May** can be treated (legs €650, wind €3,200, once), or gets better with every finished round (hot, shy), or is something to live with, or lowers the price.

`setback(career,plan)` gives what happened and the ways on from there, each with its week, its show or its price. The test plays 470 weeks of reckless riders and finds one in every week in which something is wrong.

## The last show of a horse

From seventeen on, after a bad injury, or once a horse has been to twenty shows with you, it may have a last show. Tomek or Hanneke bring it up once, with something that stands in the memory. You pick the show, or the horse goes on. `web/career/last/when.ts` holds the rules, `words.ts` every sentence. After the last class of that show the ring belongs to the two of them for 54 seconds: `shots.ts` finds the places in any ring, `stage.ts` says who does what and when, `play.ts` runs it in the game. Then it stands in the field at home and its name on the stable board. `node tools/career/farewell.mjs` photographs any second in any ring, `tools/career/farewell-game.mjs` does it in the running game, and `tools/career/farewells.ts` measures what it costs.

## The other riders

`web/rivals.ts` keeps about 310 fictional riders with strength, form, a liking for grass or sand, nerves, speed in the jump-off, age and up to three horses. Every winter some retire and young ones arrive. `round()` rides one of them over the real course of the class, each with dice of their own. Rails fall more often above the height at which a pair is at home, and a few fall at every height. The field is measured against the stride of the horse it meets, so no build is a handicap.

### One number for their strength

`content/strength.ts` holds one number from 0 to 110. It changes the other riders in the classes you ride and nothing else: not your horse, not the fences, not the prizes, and not the results of all the shows where you are not, which are always ridden at 100. 20 is for first shows, 50 national, 80 international, 100 the sport as it is, and at 110 every one of them has the best day of the year. A smooth curve gives two factors, rails and pace. The same rider on the same day is better or worse, so whoever is clear at 50 is clear at 100 too.

Clear first rounds, all classes of a height, `npx tsx tools/career/strength.ts`:

| | 1.10 | 1.20 | 1.30 | 1.35 | 1.40 | 1.50 | 1.60 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Real | 53 % | 52 % | 47 % | 48 % | 31 % | 25 % | 24 % |
| At 100 | 61 % | 51 % | 36 % | 44 % | 32 % | 35 % | 18 % |
| At 80 | 54 % | 45 % | 28 % | 37 % | 25 % | 28 % | 14 % |
| At 50 | 42 % | 33 % | 18 % | 25 % | 15 % | 18 % | 7 % |

Real, 1.10 to 1.50 m: 2,958 starts in 67 classes of two South African shows, counted from the lists of [SA Showjumping](https://sashowjumping.co.za/results) on 23 December 2026 (a national field; elimination and retirement count as a start). Real, 1.60 m: between [18 % at La Baule since 2015](https://news.equiratings.com/stories/rolex-grand-prix-of-la-baule-2026-the-favourite-the-form-horse-and-the-field) and the 30 % of the courses that one of the best horses met in 2021 ([Horse & Hound on EquiRatings](https://www.horseandhound.co.uk/?p=774402), read only as a search result). Our 1.50 m is mostly the Saturday class of five-star shows with its better riders. The Grand Prix at 1.50 m has 19 %.

**The step from 80 to 100** was a cliff once. Mean place of somebody who is clear twice, with 6.3 m/s in the jump-off, at 0, 20, 50, 80, 100 and 110: 1.1, 1.3, 1.8, 3.7, 5.3, 8.2 (`npx tsx tools/career/strength.ts even`).

**Against the scripted riders** of `tools/riding`, each round ridden on 30 with a horse of the yard for that height, `npx tsx tools/career/balance.ts`. In per cent: clear in the first round, and wins at 50, 80 and 100. Thirty to 40 rides a cell in most rows.

| | pace | beginner | prompted | good | practised | near |
| --- | --- | --- | --- | --- | --- | --- |
| National Grand Prix | 43: 17, 7, 3 | 52: 27, 8, 2 | 79: 32, 13, 4 | 93: 40, 10, 2 | 93: 63, 25, 8 | 83: 74, 65, 54 |
| 1* Grand Prix | 20: 13, 4, 3 | 53: 24, 5, 3 | 75: 43, 15, 6 | 60: 38, 13, 4 | 88: 69, 33, 18 | 88: 83, 69, 63 |
| 2* Grand Prix | 0: 0, 0, 0 | 8: 4, 1, 1 | 45: 31, 8, 4 | 43: 31, 13, 6 | 90: 79, 44, 19 | 63: 60, 51, 44 |
| 3* Grand Prix | 0: 0, 0, 0 | 5: 3, 0, 0 | 63: 33, 7, 3 | 48: 30, 7, 4 | 75: 59, 16, 9 | 48: 47, 31, 24 |
| 4* Grand Prix | 0: 0, 0, 0 | 8: 1, 0, 0 | 68: 19, 5, 3 | 43: 14, 5, 2 | 75: 40, 10, 4 | 65: 59, 37, 27 |
| 5* Grand Prix | 0: 0, 0, 0 | 3: 2, 0, 0 | 37: 13, 3, 2 | 43: 15, 5, 2 | 77: 45, 12, 4 | 60: 41, 29, 24 |
| First month, against the clock | 79: 53, 32, 24 | 83: 44, 9, 3 | 79: 55, 34, 17 | 83: 20, 0, 0 | 92: 48, 11, 2 | 96: 89, 70, 54 |
| First month, with a jump-off | 70: 33, 18, 11 | 50: 21, 7, 0 | 50: 23, 5, 0 | 87: 19, 3, 1 | 83: 51, 19, 8 | 80: 68, 58, 49 |

`pace` has all the helps, holds a quarter of the leg and does nothing else. `prompted` has the same helps and gives a leg when the page asks for one. `good` and `practised` ride with the help of the club, `near` with none and almost without a mistake. On 26 `pace` won more Grands Prix than anybody who rides, and the horse had to take less care of its legs under the leg help (`led`, gone with 30). On 30 a big fence needs the player's own leg, so `pace` wins nothing from two stars on, and whoever listens to the page does.

A round with a fault more for every second begun over the time, as in the sport since 2022, for the others as for the player. The quickest of them are quicker than on 26 (`clock`), because the player is: `near` rides a jump-off at 6.7 m/s, `practised` at 6.3. At the top it is a bend and no wall (`eased`), so two of them seldom stand on the same hundredth: 24 of 5,036 clear rounds at 50, before 52.

**How much is won**, `npx tsx tools/career/won.ts 50 8 6`, eight careers of six years a level with the riders of `play.ts`, which are set beside the table above: a weak rider wins 8 % of the classes at 50, a fair one 20, a strong one 41. The rival is beaten in 54, 58 and 64 %. At 80 it is 4, 11 and 24 %, at 100 it is 5, 8 and 18 %. The scripted beginner, with every help and at all four speeds, wins something at the first show of a career in 35 % of all worlds, `prompted` in 48. Who rides quietly seldom does (6 and 10 %), who asks for half a metre a second more does (56 and 73 %).

**Where there is no jump-off**: the championship, the Nations Trophy and the finals, still the numbers of 25, `npx tsx tools/career/medals.ts`. Twenty rides a cell and four worlds. In per cent, all rounds clear, and wins at 50, 80 and 100. A round before it costs the others 60 % more rails in the next one (`rough.tired` in `web/rivals.ts`). It was set here and is not from a source: with 40 % a good rider won the championship in 4 % of all tries at 80, with 80 % in 25 %.

| | pace | beginner | good | practised | near |
| --- | --- | --- | --- | --- | --- |
| Nations Trophy 4* | 0: 0, 0, 0 | 10: 3, 0, 0 | 30: 5, 5, 5 | 55: 28, 24, 23 | 80: 70, 66, 65 |
| Nations Trophy 5* | 0: 0, 0, 0 | 0: 0, 0, 0 | 5: 1, 1, 0 | 25: 29, 29, 24 | 60: 51, 50, 41 |
| The Championship | 0: 0, 0, 0 | 0: 0, 0, 0 | 0: 16, 0, 0 | 5: 70, 39, 19 | 50: 98, 91, 75 |
| Nations Trophy Final | 0: 0, 0, 0 | 20: 20, 10, 5 | 20: 18, 10, 10 | 60: 55, 19, 19 | 80: 94, 88, 88 |
| Bronze Tour Final | 0: 0, 0, 0 | 20: 45, 23, 14 | 5: 35, 23, 19 | 40: 70, 50, 40 | 90: 100, 93, 89 |
| Silver Tour Final | 0: 0, 0, 0 | 5: 18, 6, 1 | 5: 21, 10, 5 | 40: 63, 34, 18 | 70: 91, 76, 70 |
| World Final | 0: 0, 0, 0 | 5: 9, 8, 5 | 0: 6, 4, 0 | 10: 34, 23, 10 | 55: 81, 70, 51 |

The championships of the main menu have a field of their own (`web/competition.ts`), measured the same way with `medals.ts menu`: the long one is won by `pace` in 0 %, by a good rider in 3, by a practised one in 9 and by a nearly perfect one in 26 %, the short one in 0, 3, 12 and 24 %. On 23 these were 0, 9, 31, 42 and 0, 9, 25, 43 %: on 25 the player has leg, reins and weight in his own hands and is clear less often, so the field on 25 has rails of its own (`others` there). A championship carries the riding it was begun on (`v`). One from before has none and is finished on 21, against the rivals of 21. Its dressage and its country are ridden on 21 until Riding says that they may move.

An older save has Forgiving, True to life or Hard. They are 77, 99 and 110: measured over 1,686 classes, by clear rounds and by the speed of the winner together. `web/career/level.ts` looks at the last ten results and proposes another number with its reason, or says nothing.

Three more ride among them and belong to the story: Halvard, Luana and Valentin. `plant()` adds them to a new world or to an old save, once. They draw from dice of their own, here and in `web/contest.ts`, and start as extra riders, so nobody else rides otherwise because they are there. Luana stands in a yard near the player's and goes to what is close and open to her. Halvard and Valentin ride the big shows and bring a young horse to a small one nearby in a third of their free weeks. No result is bent for them or against them.

## The names on the board

Every show has a board of winners beside the gate: fifteen years, the rider, the horse and the nation. One board belongs to one show of the calendar, so Paris has another in January than in March. `web/career/walls.ts` answers for all of them.

- **Before the first season** the winners are thrown with the dice of the career out of the riders of its world as they were in those years, and out of seventy who had stopped by then. Who is at home there and whose level it is wins more often. The same career has always had the same past. Halvard Nesset and Nattergal have won in nine countries, Hanneke Boswinkel once in Rotterdam in 1997, George Adeyemi once at the national show in Hickstead.
- **From the first season on** `finish()` writes who won, and your own wins are read from the log as well. An older save opens without boards and has your wins from the log.
- **A national show has two winners a year**, the Grand Prix and the Small Grand Prix over 1.20 m. That is where a name goes up in a first year: ridden by script at the strength that the game suggests to a weak rider, six careers of eight had one on a board after a season, and at strength 50 a fair rider had two or three.
- **Where it is seen.** At the arrival the shot at the gate shows the board, and the horse comes in beside it. On the evening of a win the pair stands next to it with the new name on top. The page of the show has the last lines, the page of the class says who won a year ago and whether they ride again, the start list marks them, the announcer names them. The record counts the rings with your name, n of 32.
- **The four.** Paris in March, Aachen, Calgary and Geneva count together, as the four majors of the real sport do. Two in a row pay 100,000 €, the third and the fourth 200,000 € each, a fifth of the real sums like all our purses. Whoever has won the last one has a place in the next whatever the ranking says. It goes on over the winter and on any horse (`web/career/four.ts`).
- **The first of the world wears a band on the left arm**, you and every rival whose round is watched (`web/career/armband.ts`). The real one is green and gold and carries a sponsor, ours is white with red edges.

## Ratings

`web/career/ratings.ts` gives riders precision, speed, nerve and experience, and horses power, care, courage, stamina and rideability, from 0 to 99. `tests/career/ratings.test.ts` holds each of them to its name: the same classes with the same dice, only the one number changed. For that every horse of the world list now has a nature of its own around its quality (`natureOf` in `web/rivals.ts`), and riders who have seen more have fewer stops. The five numbers of a horse add up to its quality, so the shares of clear rounds stayed where they were.

Your own numbers are read off your last thirty rounds with the rule that lets the others have rails down, turned round. A rider of the list whose number is known is read back within nine points on average (30 rounds, thirty tries each). `moved()` says which number the newest rounds changed and why. Your rating never changes a ride.

What a trait does in the riding of revision 22, 198 rounds each at 1.40 m with the good rider of `tools/riding`, the trait 20 below and 20 above that of a plain horse for that height:

| | clear | rails a round | what else |
| --- | --- | --- | --- |
| Power | 20 / 64 % | 1.51 / 0.41 | |
| Care | 31 / 71 % | 1.22 / 0.35 | |
| Courage | 36 / 52 % | 1.09 / 0.71 | 8.3 / 3.0 fences it looks at |
| Stamina | 32 / 59 % | 1.25 / 0.54 | rails on the last two fences in five 0.83 / 0.19 |
| Temper (hot is high) | 50 / 42 % | 0.66 / 0.96 | |
| Scope | 41 / 45 % | 0.90 / 0.80 | |
| Stride | 45 / 49 % | 0.95 / 0.67 | |
| Trust | 33 / 46 % | 1.01 / 0.75 | 7.7 / 5.6 fences it looks at |

## Where things are

| File | Holds |
| --- | --- |
| `content/season-plan.ts` | places, weeks, levels, tours, distances |
| `content/people.ts` | nations, names, seeded dice |
| `content/classes.ts` | heights and variants of the real courses, six bars |
| `web/contest.ts` | classes of a show, fields, standings, prizes, points |
| `web/rivals.ts` | the world list and the rounds of its riders |
| `web/career/last/*` | the last show of a horse: when, the words, the farewell in the ring, the stable board |
| `web/career/riding.ts` | which riding a class is ridden on, and how tired a horse starts |
| `content/sunday.ts`, `content/sundays.json` | the course of the Small Grand Prix |
| `content/strength.ts`, `web/career/level.ts` | how strong the others ride, and what the last results say about it |
| `web/career/weekend.ts`, `showday.ts`, `ring.ts`, `content/season-weekend.ts` | the weekend: warm-up, what the ring shows, order of start |
| `web/career/rival.ts`, `horizons.ts`, `cut.ts`, `training.ts`, `sudden.ts` | the rival, the goals in sight, the line before Sunday, the ride at home, what nobody saw coming |
| `web/career/opened.ts` | what a result opened or what is missing, Monday in a copy, the next meeting |
| `tools/career/worth.ts`, `tools/career/contrast.mjs` | what a weekend is worth and what is left after years; whether every line of the pages can be read on a photograph |
| `web/career/wishes.ts`, `content/season-wishes.ts` | what the owner, the federation and a firm want this season |
| `web/career/walls.ts`, `four.ts`, `armband.ts`, `arrival/board.ts`, `pages/wall.ts`, `content/season-walls.ts` | the boards of winners, the four Grands Prix that count together, the band of the first of the world |
| `web/career/ratings.ts`, `content/season-ratings.ts` | ratings of riders, horses and yourself |
| `web/career/market.ts`, `content/season-market.ts` | adverts, questions, the vet, the trial, bargaining, what comes out in May |
| `web/career/harm.ts`, `setback.ts`, `content/season-setback.ts` | falls, injuries, a horse on loan, what is left to do |
| `content/season-shape.ts`, `web/career/plan.ts` | the five chapters, the plan and its reasons |
| `content/money.ts`, `content/season-ledger.ts` | prices and prizes with sources, the lines of the account in words |
| `web/career.ts` | horses, week, entry rules, money, goals, winter, checks of a save |
| `web/career-pages.ts`, `web/career.css` | the pages and what every button does |
| `web/career/pages/*` | one file for each page with a shape of its own: prize-giving, horse and notebook, year, strength, setback, market, plan, and what is at stake this season |

The pages change a career only through `web/career/desk.ts`, so everything that happens is remembered. A page that asks again before it does something keeps the button in `sure`. The warm-up and the three fences with a horse for sale are rides without a class: `warming` and `trying` hold them, and `after()` gives the report a title of its own.

`disk.career` keeps `season`, `cash`, `places` and `owned` as before and adds `state`, which carries its own version. Older saves load unchanged. Up to three more careers wait in `disk.parked`. The class in progress is saved before every round, so a crash costs the round and nothing else.

`tests/career-ui.mjs` opens every page at three sizes, enters a class, retires and reloads. `tests/career.ts` checks the calendar, the courses, ranking, standings, order of start, entry rules, money over many seasons with a weak, a fair and a strong model of a rider, and saves. `tests/career/season.test.ts` checks facts against real rides, the three riders, the plans of thirty careers, the table of money and the memory in a save. `tests/career/story.test.ts` holds what is said in ten careers against the rules, `market.test.ts` buys, asks, bargains and waits for May, `setback.test.ts` falls off and looks for the way on, `rail.test.ts` says every sentence of the rail once, `jumpoff.test.ts` rides every jump-off and every course of a Sunday, and `riding.test.ts` holds a class to the riding it was begun on. `tools/career/play.ts` plays seasons without a screen, `tools/career/season.ts` prints how many hours a season takes and how often the three are met. `tools/career/balance.ts` rides the Grands Prix with scripted riders and sets them against the field.

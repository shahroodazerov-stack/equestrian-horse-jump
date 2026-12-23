# The career

A season has 47 weeks, from the winter shows in January to the World Final in December. `content/season-plan.ts` holds the calendar: 181 shows at the 32 venues and the eight landscapes, from national shows to five stars. Each week offers two to five of them. The world list, the start lists and every result are computed from the seed of the career, so a week that was ridden once cannot be drawn again.

## The rules

- **Entry.** National shows are open. Three good rounds at 1.30 m, four faults at most, give the international licence for one-star shows. The world ranking opens the rest: 190 for 2*, 120 for 3*, 70 for 4*, 35 for 5*. An invitation opens one show. The first four of a nation ride in the Nations Trophy and at the Championship, on a horse that is ready for the height.
- **World ranking.** The best twenty results of the last 52 weeks count. Points come from the level of the show, the class and the place.
- **Tours.** Bronze (national and 1* Grands Prix), Silver (2* and 3*) and Gold (twelve 5* Grands Prix). The best eight, eight and seven results count, and the first 20, 20 and 16 ride the finals. All three finals lie in the last weeks of the year: Bronze in week 46, so that a first season has an end worth riding for.
- **Entries.** The page of a show names its best riders before the journey is paid, so a rider can choose the weaker field. The list is the one that rides.
- **Classes.** Speed class, two phases, clear round against the clock, jump-off class, Grand Prix with a jump-off, derby, six bars, two-round final, team class over two rounds, three-day championship, cross-country, and dressage with cross-country. A jump-off keeps the draw. Finals and championships start in reverse order of standing, and the start list only shows the results of those who have gone.
- **Money.** Entry fees, travel by distance, upkeep of the yard, prize money for twelve places, lessons given in a week at home, goals of the trainer, and supporters. The overdraft ends at −€12 000. A rider who cannot pay for the journey to a national show is taken along, and one who has reached the end of the overdraft starts there without a fee, so no career ends for want of money. The accounts of each season are on the Record page and in the review. What was spent in the stable on equipment shows there as the rest. The single rides of the main menu pay nothing.

## The plan of a year

181 shows are a lot to read for somebody who rides a dozen. `web/career/plan.ts` proposes ten to fourteen of them for this rider and these horses, in the five chapters of `content/season-shape.ts` (winter, spring, summer, autumn, the final), with one aim for each chapter and at least one reason for each show. Every number in a reason was counted from the career. The rider adds, drops and swaps, and `price()` says what that costs: money at the end of the year, the tiredest start, starts for a tour, water that would come without practice. Nothing is bound to the plan, and weeks without a show pass together. `npx tsx tools/career/calendar.ts fair 7 0 de` prints one.

## What a career remembers

`web/career/facts.ts` says what is remembered, `web/career/notice.ts` makes those facts out of rides, classes and weeks, and `web/career/desk.ts` is the one place that the pages call: each function does one thing by the rules of `web/career.ts` and writes down what it changed. `web/career/saved.ts` reads the memory and the plan back out of a save. A memory that can't be read is left out and costs nothing else.

`content/money.ts` is a table of prices and prizes with its sources for the next version of the money rules. Nothing in the game uses it yet. `npx tsx tools/career/money.ts sum` rides the same careers with today's rules and with the table.

## Who speaks

Six people have something to do with you: Hanneke the trainer, Tomek the groom, Philippa who owns a horse, Valentin who deals in them, and two riders who start in your classes, Halvard Nesset and Luana Prates. How warmly each of them speaks is worked out from what happened and is never stored.

- **Scenes** are rare and have a reason that goes back: a fence that a horse stopped at twice, a promise, a rival beaten by two tenths. `content/story/scenes.ts` says when one fits, `content/story/en` and `de` hold the words, `web/career/story.ts` chooses, `web/career/talk.ts` draws it, keeps it open until it is answered and carries out what was agreed.
- **The rail** speaks after every round, in one breath and only about that round (`web/career/rail.ts`, `content/story/*/rail.ts`). A scene goes first where there is one. Of the sentences that fit, the one that was heard the longest time ago is said.
- **What you ride for** stands on the page of the week: the next thing, this year, one day (`web/career/aims.ts`).

## The jump-off

A jump-off is the course that was just ridden with fences taken out. `content/jumpoff.ts` cuts it, `content/jumpoffs.json` holds which fences stay and the way between them for all 64 courses, and `npx tsx tools/courses/jumpoffs.ts` looks for them again after a course has changed. A cut is only kept if a horse has ridden it clear three times. National shows end with a Small Grand Prix at 1.20 m, open to horses up to 1.25 m, so that a first show has a Sunday.

## What a horse is in the game

The simulation knows two things about a horse, and the career uses only these: the build (even, long or short stride) and the fatigue at the start. Each point of freshness that is missing puts 0.8 points of fatigue on the start. Fitness decides how much a round costs and how fast a horse recovers. The height a horse is ready for is an entry rule and not a change to the way it jumps. The pages say so in the same words.

## The other riders

`web/rivals.ts` keeps about 310 fictional riders with strength, form, a liking for grass or sand, nerves, speed in the jump-off, age and up to three horses. Every winter some retire and young ones arrive. `round()` rides one of them over the real course of the class. Rails fall more often above the height at which a pair is at home, which leaves these shares of clear first rounds: 1.30 m about 46 %, 1.40 m 31 %, 1.50 m 22 %, 1.60 m 19 %. The field is measured against the stride of the horse it meets, so no build is a handicap.

Three more ride among them and belong to the story: Halvard, Luana and Valentin. `plant()` adds them to a new world or to an old save, once. They draw from dice of their own, here and in `web/contest.ts`, and start as extra riders, so nobody else rides otherwise because they are there. Luana stands in a yard near the player's and goes to what is close and open to her. Halvard and Valentin ride the big shows and bring a young horse to a small one nearby in a third of their free weeks. No result is bent for them or against them.

## Where things are

| File | Holds |
| --- | --- |
| `content/season-plan.ts` | places, weeks, levels, tours, distances |
| `content/people.ts` | nations, names, seeded dice |
| `content/classes.ts` | heights and variants of the real courses, six bars |
| `web/contest.ts` | classes of a show, fields, standings, prizes, points |
| `web/rivals.ts` | the world list and the rounds of its riders |
| `content/season-shape.ts`, `web/career/plan.ts` | the five chapters, the plan and its reasons |
| `content/money.ts` | prices and prizes for the next version, with sources |
| `web/career.ts` | horses, week, entry rules, money, goals, winter, checks of a save |
| `web/career-pages.ts`, `web/career.css` | the pages |

`disk.career` keeps `season`, `cash`, `places` and `owned` as before and adds `state`, which carries its own version. Older saves load unchanged. Up to three more careers wait in `disk.parked`. The class in progress is saved before every round, so a crash costs the round and nothing else.

`tests/career-ui.mjs` opens every page at three sizes, enters a class, retires and reloads. `tests/career.ts` checks the calendar, the courses, ranking, standings, order of start, entry rules, money over many seasons with a weak, a fair and a strong model of a rider, and saves. `tests/career/season.test.ts` checks facts against real rides, the three riders, the plans of thirty careers, the table of money and the memory in a save. `tests/career/story.test.ts` holds what is said in ten careers against the rules, `rail.test.ts` says every sentence of the rail once, and `jumpoff.test.ts` rides every jump-off. `tools/career/play.ts` plays seasons without a screen, `tools/career/season.ts` prints how many hours a season takes and how often the three are met.

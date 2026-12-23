# The career

A season has 47 weeks, from the winter shows in January to the World Final in December. `content/season-plan.ts` holds the calendar: 181 shows at the 32 venues and the eight landscapes, from national shows to five stars. Each week offers two to five of them. The world list, the start lists and every result are computed from the seed of the career, so a week that was ridden once cannot be drawn again.

## The rules

- **Entry.** National shows are open. Three good rounds at 1.30 m, four faults at most, give the international licence for one-star shows. The world ranking opens the rest: 190 for 2*, 120 for 3*, 70 for 4*, 35 for 5*. An invitation opens one show. The first four of a nation ride in the Nations Trophy and at the Championship, on a horse that is ready for the height.
- **World ranking.** The best twenty results of the last 52 weeks count. Points come from the level of the show, the class and the place.
- **Tours.** Bronze (national and 1* Grands Prix), Silver (2* and 3*) and Gold (twelve 5* Grands Prix). The best eight, eight and seven results count, and the first 20, 20 and 16 ride the finals.
- **Entries.** The page of a show names its best riders before the journey is paid, so a rider can choose the weaker field. The list is the one that rides.
- **Classes.** Speed class, two phases, clear round against the clock, jump-off class, Grand Prix with a jump-off, derby, six bars, two-round final, team class over two rounds, three-day championship, cross-country, and dressage with cross-country. A jump-off keeps the draw. Finals and championships start in reverse order of standing, and the start list only shows the results of those who have gone.
- **Money.** Entry fees, travel by distance, upkeep of the yard, prize money for twelve places, lessons given in a week at home, goals of the trainer, and supporters. The overdraft ends at −€12 000. A rider who cannot pay for the journey to a national show is taken along, and one who has reached the end of the overdraft starts there without a fee, so no career ends for want of money. The accounts of each season are on the Record page and in the review. What was spent in the stable on equipment shows there as the rest. The single rides of the main menu pay nothing.

## What a horse is in the game

The simulation knows two things about a horse, and the career uses only these: the build (even, long or short stride) and the fatigue at the start. Each point of freshness that is missing puts 0.8 points of fatigue on the start. Fitness decides how much a round costs and how fast a horse recovers. The height a horse is ready for is an entry rule and not a change to the way it jumps. The pages say so in the same words.

## The other riders

`web/rivals.ts` keeps about 310 fictional riders with strength, form, a liking for grass or sand, nerves, speed in the jump-off, age and up to three horses. Every winter some retire and young ones arrive. `round()` rides one of them over the real course of the class. Rails fall more often above the height at which a pair is at home, which leaves these shares of clear first rounds: 1.30 m about 46 %, 1.40 m 31 %, 1.50 m 22 %, 1.60 m 19 %. The field is measured against the stride of the horse it meets, so no build is a handicap.

## Where things are

| File | Holds |
| --- | --- |
| `content/season-plan.ts` | places, weeks, levels, tours, distances |
| `content/people.ts` | nations, names, seeded dice |
| `content/classes.ts` | heights and variants of the real courses, six bars |
| `web/contest.ts` | classes of a show, fields, standings, prizes, points |
| `web/rivals.ts` | the world list and the rounds of its riders |
| `web/career.ts` | horses, week, entry rules, money, goals, winter, checks of a save |
| `web/career-pages.ts`, `web/career.css` | the pages |

`disk.career` keeps `season`, `cash`, `places` and `owned` as before and adds `state`, which carries its own version. Older saves load unchanged. Up to three more careers wait in `disk.parked`. The class in progress is saved before every round, so a crash costs the round and nothing else.

`tests/career-ui.mjs` opens every page at three sizes, enters a class, retires and reloads. `tests/career.ts` checks the calendar, the courses, ranking, standings, order of start, entry rules, money over many seasons with a weak, a fair and a strong model of a rider, and saves.

# The commentary

Two people sit at the microphone. Fergal Dunmore calls what happens. Isolde Farrant rode at this level and says why it happened. Both are invented, and no line names a real rider, horse, company or federation.

Every sentence is a row in a table. Nothing is made up during a ride: a sentence can only be chosen when all its conditions are known and true, and what is not known stays unsaid. That is the first rule of the whole thing.

## How a sentence is chosen

1. `web/show/moments.ts` turns a ride into moments: the start, four strides out, take-off, a rail, a landing, a refusal, the finish.
2. The caller of the commentary gives it a `Situation`, which is plain data: the show, the class, the board so far, the rider, the horse. Everything in it that is optional may be left out.
3. `web/show/facts.ts` works out about two hundred facts from the course, the situation and the moments. Examples: `why` (the reason of the last fault), `nusual` (the strides most of them rode there today), `left` (jumps to go).
4. `web/show/commentary.ts` decides if there is time, and for what, and picks a line by weight, by the number of its conditions and by dice. The seed, the situation, the memory and the moments always give the same words, whether the moments arrive tick by tick or all at once.

`talk.hear(moments, tick)` is all that a ride needs. `talk.enter(seconds, from, called)` is the walk in (`called` means that the loudspeakers have just given the names), `talk.after(seconds)` the pause after the finish, `talk.open(seconds)` the first words of a class. `talk.said` holds every sentence with its first and last tick.

## When nobody speaks

- From half a second before the take-off to the landing. A sentence that would run into it is not begun, or is cut when the pace has changed.
- When the moment has passed. A word about a landing comes at once or not at all.
- In the last line of a clear round.
- When enough has been said. An ordinary round has speech in 35 to 50 percent of its time, a clear one in less.

A refusal, a fall and the finish interrupt. A rail does not: it is said in the first gap, and if two fell in one combination they are said together. A slip or a spook does not push it away.

In the newest riding a pole rocks in its cups and may fall up to half a second after the landing. `jump.rocks` says that nobody knows yet, `jump.fell` is the tick when it was down. The caller waits for half a second before he says that it stays, and if it rolls off later than that he takes it back.

## Never twice

`Memory` goes from round to round. In one class no line comes twice. Two lines are free of that, the plain result with only a name and a number (weight `plain`): they come when every other line for the end has been used, because the result is never left out. In one round no topic comes twice, and a topic with `!` comes once in a class and one with `!!` once in an evening. The first two words of a sentence are blocked for three and a half minutes. `nextClass(memory)` starts a new class and remembers the last 600 lines, which then come only when nothing fresher fits.

A replay says the same words only when it gets the memory as it was before that round. Keep a `structuredClone` of it, or keep `talk.said`.

## How they talk

Two people who call live sport. They did not write it down first, so a line must not sound as if somebody had.

- What happened, with a number or a name: "Four faults, 3." "Down at 11, so no jump-off for Lane." "Six up on the time."
- Half sentences, and lengths that differ. One word is a line. So is a longer one that starts over: "Nice horse, this. Really nice."
- Isolde finishes her sentences. She says "It’s the turn more than the fence, isn’t it" and not "It’s the turn. Not the fence." Two short sentences of which the second turns the first round are allowed in two lines of a hundred, and the test counts them. What Fergal calls is different: a name, a number or a result may stand alone.
- Contractions, always: it’s, he’s, that’s, didn’t.
- The expert says what she saw and one plain detail. "Bit too quick round the corner." She does not explain the sport, except to somebody new, see below.
- They leave gaps. In a round somebody speaks for a little over a third of the time.
- Nothing polished: no comparison with something outside the ring, no saying, no moral, no "not this but that", no two halves that answer each other, no fence, clock or rail that wants something, no three things in a row for the sound of it.
- No exclamation mark, dash or ellipsis. The voice does that.
- Read it aloud. If you would be proud of it, cut it.

## Somebody who has never watched this

`Situation.learner` says that whoever listens has ridden fewer than six rounds of this kind. Then the call of the first pole, the first stop and the first touch carries its price ("Pole down, and that’s four faults."), and Isolde says what a thing costs at the moment when it happens: how the class is won in the walk in, what the next fence asks, what a clear round is at the end. The words are those of somebody who talks to a friend at the ring, without terms that need a second explanation. There are some forty of these sentences in `web/show/lines/en/newcomer.ts`, in the groups `cost` and `rule`.

No more than five come in one round, and their topics end with `!!`, which means once in an evening. After the sixth round nobody hears them again. `tests/show/newcomer.test.ts` rides 32 rounds and checks each of them against the ride. `npx tsx tools/show/read.ts beginner 0 3 new` prints a few to read.

## After the third pole

A player with three poles down and four fences left hears what is still worth riding for: Isolde asks for three fences in a row that stay up (`dare`). If they come, one of the two says so at once (`dared`), and when nothing has fallen for four fences at the end, her last word is about that. The lines that send somebody home, that he might as well pull up, are for the other riders (`you:false`). `tests/show/from-here.test.ts`.

## Against the leader

Where the display shows the gap to the leader (`web/interface/gap.ts`, two to four fences of a course), the landing gets the same number as `gap`, and in a jump-off or a class against the clock the caller says it first (`split`): how much, to whom, and whether it is more or less than at the last such fence. After a pole the display turns to somebody with as many faults, or to whoever has more, and he names that rider (`foe`). `tests/show/split.test.ts` compares the words with the number.

## How to add a line

Lines live in `web/show/lines/en/`. Find the group and add a row:

```ts
...expert('why',{
 t99:['{She} asked for a stride that was not there, and {he} did it anyway.',{...down,why:'early'},'early'],
})
```

The row holds the text, the conditions, the topic and, seldom, a weight. The key has to be new in its group, because the id (`why.et99`) is what the memory keeps and what a recorded voice will be named after. Never give an old id to a new sentence.

- **Conditions** are facts. A number wants that number, `[2,5]` a range with both ends, a list of words one of them. `is:f=>…` is for everything else. Whatever the sentence claims needs a condition, also when it seems obvious.
- **Slots.** `{Strides}` says the number as a word and with a capital, `{pos:th}` makes it third, `{up:one}` keeps one decimal, `{leadBy:gap}` brings its own unit. An open slot makes the line impossible, so a slot is a condition too.
- **People.** `{she} {her} {hers} {herself}` is always the rider and `{he} {him} {his} {himself}` always the horse. The words follow the pronoun of the rider and the sex of the horse. `{she} know{s}` gives they know. `web/show/pronouns.ts` holds the first names, and a name that is not in it gives they.
- **Two voices.** ` | ` hands over to the other one. Both halves are one unit and need one gap. In the walk in it has to fit into seven seconds.
- **Topic.** Lines that tell the same thing share a topic, also across groups. Without one, a horse is nine years old three times in one round.

What a sentence should sound like: somebody who has ridden, talking to somebody who has watched before. No stacked adjectives, no exclamation marks, no puns, nothing that could be said about tennis. Some lines have two words.

After that run the tests below. If the sentence makes a new kind of claim, write a rule for it in `tests/show/rules.ts`.

## The other rounds

The table in `lines/en.ts` is for a class in a ring. What kind of round it is stands in `class.stage`:

| Stage | Classes | Lines |
| --- | --- | --- |
| `first`, `jumpoff` | Grand Prix, jump-off class | most of the table |
| `only` | speed, against the clock, derby | `lines/en/single.ts`: a place for every clear round |
| `second` | teams, two phases, six bars, finals, championship | `lines/en/rounds.ts`: placed later, so nobody speaks of a lead or a place |

A ride across the country has a table of its own, `en.woods`, from `lines/en/woods.ts`: long gaps, fences by their names, the clock in minutes, the longer way. `web/show/from-trail.ts` makes its situation. Before the ride there is one sentence, and then somebody with a watch counts you out of the start box (`web/show/ring/box.ts`). He stops at once when you set off, and he does not count again when you start over.

When the deciding fence is shown again after the finish, one of them has a sentence for it, from `lines/en/again.ts`. The conditions there are what the fence is shown for (`look`) and the reason that the picture gives (`why`). They speak in the present tense and point at what can be seen, and nothing else is said while it runs.

The championships of the main menu and the single rounds beside them are ridden in Athens (`web/show/from-program.ts`). Until 25 December nobody spoke there. In a championship no round is won by itself, so the lines are those of `rounds.ts`, and `program.ts` has what only several rounds have: the faults somebody brings, the place before this round, how much room the leader has, and what the new faults add up to. `npx tsx tools/show/program.ts jump near 4` prints a whole one, and `tests/show/program.test.ts` holds every such sentence against the standings. The old course in Attica has no names for its fences, so `jumpName` calls them the log, the timber rails, the brush fence, the bank, the ditch and the water.

## Two riders on one computer

When two play one after the other (`app.duel`) nobody has won before both have ridden. The lines are in `lines/en/duo.ts` and
hang on the fact `duo`, 1 for the first to ride and 2 for the second. The board comes first after such a round: how it can be beaten, or who takes it.
`tests/show/duo.test.ts` rides 84 pairs and checks every winner that is named.

## The dressage tests

A test has no fences and no clock, so it has a commentator of its own, `web/show/court/talk.ts`, with the sentences in `court/words.ts`.
It says what comes next, says something about a mark when there is a reason to, never talks through a halt,
and is silent for at least half of the test. At the end come the percentage and what it was made of. `SAY=1 npx tsx tests/show/court.test.ts` prints five whole tests.

## A stop

After a stop inside a combination the next fence is its first part again (`next`), while `stood` and, across the country,
`sfence` say where he stopped.

## A second language

A language is an object of the type `Tongue`: its lines, the names of its voices, how it says numbers and fences, its pronouns and the words per second. German gets its own lines with its own ids. The engine asks for nothing in English.

## Captions

`web/show/captions.ts` shows the sentence above the name strap at the lower left, with the name of the voice, in pages of two rows that stay long enough to be read. It looks only at `talk.said` and at the tick, so a replay may jump. Screen readers get the introduction, faults, stops and the result, never more than one in five seconds.

## Where things are

| File | Holds |
| --- | --- |
| `web/show/commentary.ts` | the engine, the types of a line and of a language |
| `web/show/facts.ts` | every fact, and `logOf`, which keeps of a round what later rounds are compared with |
| `web/show/situation.ts` | what has to be known from outside |
| `web/show/from-career.ts`, `from-single.ts`, `from-trail.ts`, `from-program.ts` | the situation of your own round in a career, in a single class, across the country and in a championship |
| `web/show/lines/en.ts`, `lines/en/` | English: words and numbers, and the lines by subject |
| `web/show/pronouns.ts` | she, he or they for the first names of the world list |
| `web/show/captions.ts`, `captions.css`, `reading.ts` | the caption and its timing |

## Tests

- `npx tsx tests/show/commentary.test.ts` rides three Grands Prix with forty riders and a jump-off and checks every sentence. `FULL=1` rides five, `SAY=1` prints how often each rule had something to check. Each class is judged a second time with other faults, because the riders in these tests always make the same ones.
- `tests/show/rules.ts` holds about 230 rules. They read the finished English and look at the ride themselves, never at the conditions of the lines.
- `npx tsx tests/show/career.test.ts` does the same with a career, in every kind of class.
- `npx tsx tests/show/woods.test.ts` rides the eight courses across the country ten times each and checks the names, the clock and what is left. `box.test.ts` listens to the start box.
- `node tests/show/captions.mjs` looks at the caption in a browser at eleven sizes and settings. It needs a dev server on port 5182.
- `npx tsx tests/show/rolls.test.ts` rides nine rounds of the newest riding and checks that no pole is missed or called too early.
- `npx tsx tools/show/read.ts keyboard 0 6` prints whole rounds of the newest riding with what happened in them. Read a few after every change of the riding, as a listener would. That is how the calls for a pole that fell too late were found.
- `npx tsx tests/show/print-class.ts 1 11 out.txt 10` prints ten rounds as a script, with the site, the seed, the file and the number of rounds. `IDS=1` adds the ids.

## The end of a clear round, and a horse beside its line

`home` belongs to the last three fences of a clear jump-off (the last two elsewhere). When nobody has spoken for 3.2 seconds, one short sentence comes between two fences, each fence once. Many of them are two or three words long, because fences in a line leave no more room. `lag` is the last gap to the leader, as long as the faults have not changed. `tests/show/home.test.ts` measures the longest silence.

`lost` comes when the horse rides beside its line (`web/show/beside.ts`): one kind sentence, and until he is back nothing about how well it goes. Rails, stops and everything that happens is still called.

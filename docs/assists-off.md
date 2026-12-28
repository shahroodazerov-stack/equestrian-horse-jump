# With every assist off

What a rider's decision is worth when nothing is ridden for him, measured on revision 32 with the nature switch on.

    npx tsx tools/riding/decide.ts n=60 height=160            # what each decision is worth
    npx tsx tools/riding/decide.ts n=100 what=luck who=master # what differs for a faultless rider

A strong rider rides a round, and then the same round again with one thing done otherwise at one fence. Paris, a horse of the top class, 60 fences.

| Done otherwise at one fence | Nearer to the poles, 1.40 m | More faults there, 1.40 m | Nearer, 1.60 m | More faults, 1.60 m |
| --- | --- | --- | --- | --- |
| Leg on the wrong beat | 13 cm | 32 % | 30 cm | 58 % |
| A pull in the last stride | 13 cm | 78 % | 13 cm | 85 % |
| Leans back over it | 12 cm | 77 % | 12 cm | 72 % |
| Stays sitting over it | 12 cm | 77 % | 12 cm | 72 % |
| A hard hand to the fence | 9 cm | 38 % | 9 cm | 48 % |
| Up two strides early | 7 cm | 10 % | 11 cm | 40 % |
| Holds on over it | 8 cm | 2 % | 8 cm | 3 % |
| Quicker by leg | 1 cm | 12 % | 6 cm | 22 % |
| No leg in the last strides | 0 | 2 %, and .6 s | 2 cm | 7 %, and .7 s |
| Does nothing for a second after landing | 0 | .8 s | 0 | .4 s |

## What was repaired

- **The hand in the air.** From take-off to landing the hand stood still in the simulation, so holding on or giving the rein changed nothing. Now what the hand holds over the fence is felt.
- **The pull as he leaves the ground** and **a rider who stays sitting** cost height over the fence.
- Only without help for hand and seat, and only in rides with the nature switch. Revision 30 stays as it was. What came new with 32: who never folds pays more than before, and who folds and is thrown back all the same pays only for how far he hangs behind.

## What looked like luck and is none

A faultless rider had 10 poles down in 1500 fences, and 8 of them at the same one: the second part of the double, 8.6 m behind the first. He came into it at anything between 4.8 and 7.2 m/s, and at 5.7 it rides by itself. In the worst of ten rounds he hit it untouched, and no leg between the two parts, or half a halt, left it up. So a double is decided by the pace into it, and there is one stride to put it right.

## What a master can do that a good player cannot yet

Clear rounds out of 16, on three courses in Paris, still on revision 30:

| | 1.20 m | 1.40 m | 1.60 m |
| --- | --- | --- | --- |
| Good | 8 | 5 | 6 |
| Strong | 12 | 14 | 5 |
| Faultless | 14 | 13 | 10 |

Sixteen rounds are few, a difference of two or three says nothing. What holds is that the faultless rider is ahead at the greatest height, and that the good one is behind at every height. In order of what it is worth:

1. **He has the leg on the beat**, just before the hind feet come under. It is the most expensive thing to get wrong and it cannot be seen, only felt.
2. **He is finished with his hand before the last stride.** What has to be put right is put right four strides out.
3. **He goes with the horse and gives the rein**, neither early nor late.
4. **He rides the double at the first part**, and still has an answer in the one stride between.
5. **He sits right as the horse lands.** Before a long way to the next fence it heals by itself: a second later the horse has 40 % of his power under a rider who is still up, 89 % under one who sat down, and both are back in time. In the double there is no such time. Faults at the second part in 24 rounds:

   | From the landing on, for .45 s | 1.40 m | 1.60 m |
   | --- | --- | --- |
   | Comes back with the horse | 1 | 9 |
   | Drops into the saddle | 15 | 19 |
   | Stays up | 7 | 19 |
6. **He rides on at once behind the fence.** A second of doing nothing costs about half a second.
7. **He buys time where it is cheap.** Leg to the fence saves half a second at 1.60 m and costs a pole 22 % more often.

## His own turns against the help

The best scripted hands at riding 32, every help off, and the same with only the help for turns.

| | Every help off | With the help for turns |
| --- | --- | --- |
| Clear at 1.40 m, keys, 240 rounds | 58 % | 75 % |
| Clear at 1.40 m, controller, 240 rounds | 65 % | 76 % |
| Rounds of these that don't get home | 7 % | none |
| Wins against the clock at 1.30 m, keys, 120 rounds | 72 % | 28 % |
| Wins against the clock at 1.30 m, controller, 120 rounds | 74 % | 26 % |

Where only a clear round counts, the help is safer: a thumb misses a line now and then, and he comes to the fence beside it.
Over the fences that he does reach, his own turns cost no more poles. Where the time decides, his own turns win: if both are
clear, he is 2 to 5 seconds quicker (`K=stick FAST=.8 npx tsx tools/riding/against.ts`).

Better balance for a horse that is bent round his rider's own inner leg was tried and brought nothing over 240 rounds.

## The six horses with the club's helps

Seat and turns ridden for him, legs and hands his own. The Grand Prix of Paris at 1.40 m on riding 32, a good rider and one
on the keyboard, 12 rounds each (`W=good/club tools/riding/six.ts`).

| | Clear | Faults | Time | Rounds in which he goes against the hand | Pace won in the .8 s after a landing |
| --- | --- | --- | --- | --- | --- |
| Thalia | 75 % | 1.2 | 76.4 | none of 24 | .41 m/s |
| Orion | 46 % | 2.8 | 76.9 | none | .35 |
| Sienna, who pulls | 55 % | 3.0 | 73.4 | 21 | .86 |
| Selene, who waits | 8 % | 5.0 | 80.9 | none | .36 |
| Mistral, large and quick | 59 % | 8.7 | 77.9 | 9 | .67 |
| Vesper, who looks | 50 % | 2.5 | 76.4 | none, but 4 fences a round are looked at | .41 |

Selene isn't unfair, she wants a leg that means it. Over 32 rounds each with the club's helps, a good rider is clear in 22 % with his
usual leg, in 41 % when every press is a full one, and in 6 % with a soft one. On the keyboard it is 13, 19 and 0 %. With every help
off a full leg at every stride is too much: 3 % against 59.

## On riding 33

- **The help for turns lets him go on.** Who sends his horse on with his own leg, in the beat, keeps most of that pace in a turn. A horse that runs away by himself is still taken back. With the club's helps at 1.30 m a near-perfect rider is 1.3 s a round quicker, a practised one 1.4, a good one 1.2, and somebody whose legs are beside the beat .4 (60 rounds each, `W=good tools/riding/club.ts`). Own turns still win 69 % of the duels against the help.
- **Only for a rider who also has a hand.** The horse is let go in a turn when his rider has taken him back with his own hand within the last ten seconds or so. With the leg alone nothing changes. At first the leg was enough, and beginners from the lessons got round their first class in 41 of 48 rides instead of 47 and clear in 6 instead of 16. Now it is 47 and 15.
- **The step down from a bank** is taken out of a trot too. Who stops up there is asked again for that step, and not for the first part, which he cannot reach from the top.
- **The last leg before the take-off** rounds him over the fence: without it he comes 2 cm nearer to the poles at 1.20 m, half a centimetre at 1.40 m and none at 1.60 m, where he gives all he has anyway.
- **A later part of a combination** that he only comes past on his way back to the first counts as no stop.
- With every help on nothing has changed: 60 rounds of three newcomers are the same to the hundredth of a second.

## Free on purpose

- **A line beside the middle.** With the fence up to 0.9 m to the side of his line he clears it by about as much as in the middle (8 and 10 cm against 9, 105 jumps at 1.40 m, no rail). Poles lie equally high along their whole length. What it costs is courage near the wing, and what it buys is a shorter turn. The angle to the poles does count.

## On riding 34

A horse goes the way he is ridden. `web/career/hand` reads it out of every round, `saddle.ts` hands it to the ride, `Taught` in `sim/ride34.cpp` rides it, and a saved ride keeps it. A horse who has learned nothing rides as on 33. Clear rounds in 100 of a good rider without helps at 1.30 m, 77 on an untaught horse (`tests/riding/habit-*.test.ts`, 64 rounds each, so a difference of less than ten says little by itself):

| habit | as always | with the answer | the answer |
|---|---|---|---|
| dead to the leg | 50 | 72 | one short full leg in his beat, three to ten strides out, and none beside it |
| expects to be kicked | 42 | 84 | soft legs |
| rushes | 56 | 59 | take him back early and let go again. He also stops half as often |
| leans on the hand | 45 | 56 | give with both reins for a moment, every two seconds |

In tune with the leg, light in the hand and upright in the turns he is the better horse: 80 against 75 over 240 rounds. After 60 rounds of learning a good rider without helps has 83 clear in 100 on the horse he made and 58 on an untaught one, over the last 40 of them. With the club's helps the difference is within what such a count can show.

With legs or hands ridden for him a rider feels a third of a habit. `expects to be kicked` has no source in the career yet: nothing reads how hard a leg is.

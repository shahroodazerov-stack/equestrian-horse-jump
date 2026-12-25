# With every assist off

What a rider's decision is worth when nothing is ridden for him, measured on revision 30 with the nature switch on.

    npx tsx tools/riding/decide.ts n=60 height=160            # what each decision is worth
    npx tsx tools/riding/decide.ts n=100 what=luck who=master # what differs for a faultless rider

A strong rider rides a round, and then the same round again with one thing done otherwise at one fence. Paris, a horse of the top class, 60 fences.

| Done otherwise at one fence | Nearer to the poles, 1.40 m | 1.60 m | More faults there, 1.60 m |
| --- | --- | --- | --- |
| Leg on the wrong beat | 13 cm | 27 cm | 58 % |
| A pull in the last stride * | 16 cm | 17 cm | 93 % |
| A hard hand to the fence * | 12 cm | 13 cm | 87 % |
| Leans back over it | 12 cm | 13 cm | 62 % |
| Up two strides early | 6 cm | 11 cm | 38 % |
| Stays sitting over it | 10 cm | 11 cm | 38 % |
| Holds on over it | 9 cm | 8 cm | 2 % |
| No leg in the last strides | 0 | 3 cm | 8 %, and .8 s |
| Does nothing for a second after landing | 0 | 0 | 1.7 s |

\* Measured before the pull was softened. `tests/riding/over.test.ts` has it at 14.5 cm now, 18 before.

## What was repaired

- **The hand in the air.** From take-off to landing the hand stood still in the simulation, so holding on or giving the rein changed nothing. Now what the hand holds over the fence is felt.
- **The pull as he leaves the ground** and **a rider who stays sitting** cost height over the fence.
- Only without help for hand and seat, and only in rides with the nature switch. All 60 compared rides without it are the same to the last bit.

## What looked like luck and is none

A faultless rider had 10 poles down in 1500 fences, and 8 of them at the same one: the second part of the double, 8.6 m behind the first. He came into it at anything between 4.8 and 7.2 m/s, and at 5.7 it rides by itself. In the worst of ten rounds he hit it untouched, and no leg between the two parts, or half a halt, left it up. So a double is decided by the pace into it, and there is one stride to put it right.

## What a master can do that a good player cannot yet

Clear rounds out of 16, on three courses in Paris:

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
6. **He rides on at once behind the fence.** A second of doing nothing costs 1.7 s at 1.60 m.
7. **He buys time where it is cheap.** Leg to the fence saves about half a second and costs a pole 15 % more often.

## Still without weight

- The very last leg before take-off: nothing at either height, because he has power to spare or jumps on his own.

## Free on purpose

- **A line beside the middle.** With the fence up to 0.9 m to the side of his line he clears it by about as much as in the middle (8 and 10 cm against 9, 105 jumps at 1.40 m, no rail). Poles lie equally high along their whole length. What it costs is courage near the wing, and what it buys is a shorter turn. The angle to the poles does count.

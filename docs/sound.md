# Sound at the course

What one hears, where it comes from, and which page tells more.

| Sound | Made from |
| --- | --- |
| Hooves, jump poles, breath, tack, scuffs | [Real recordings](sound-packs.md), cut, filtered and layered |
| Murmur, hush, breath, groan and applause of the stand | [Real recordings](sound-packs.md#the-murmur) |
| Water, wind, rain, insects, birds, the noises of a yard | [Real recordings](sound-packs.md#the-open-air) |
| A brass plate, a latch, leather and paper in the menus | [Real recordings](sound-packs.md#the-menus) |
| Two commentators, a ring announcer, a trainer | [Synthetic voices](voices.md) until a studio has recorded them |
| Music | Our own, see [music.md](music.md) |
| Bell and count-in, the score of a freestyle | Computed while the game runs |
| What plays until the hooves and poles have loaded | [Older recordings](field-audio.md) under a computed low end |

**Settings, Audio** has a volume for each group. The space level controls the stand, the open air and the applause. Ground and obstacles controls hooves and rails.

Until December 2026 four sounds of the game were generated with Suno: a menu song, a tribune, a finish and a hillside. None of them is in the game or in the source any more.

## The way in

The great classes begin in the lane behind the gate (`web/show/entrance.ts`). There the ring is a hum: everything that belongs to the space goes through a low pass at 380 Hz and at half the loudness (`door` in `web/audio.ts`), while the hooves and the trainer's voice stay near. As he goes through the gate it opens, and the stand claps (`greet`), more for a rider of the country.

## Across country

Inside a wood the wind falls by 7 dB, the leaves rise by 7 dB and the hooves come back from both hands. A sunken lane shuts out the water too. A single tree or a stone wall answers on its own side as he goes by, with a breath of wind. The numbers are in `web/sound/rooms.ts`, the places come from `web/nature/rooms.ts`, and `web/sound/walls.ts` plays the echo. `node tools/sound/round.mjs` with `"open":true` renders the same ride without them.

## Two horses in one ring

Whoever rides beside you is heard from where they are (`web/show/duel/visitor.ts`). The commentators and the stand know the gap at every fence and not only where the display shows it (`lying` in `web/show/duel/play.ts`): they say how the two lie, call a pole of the other one, and nobody talks about the time allowed. `tests/show/side.test.ts` checks that each of these sentences is true when it is said.

## A jump that came together

From riding 30 on the ride says how well a jump came together (`St.Together`, 0 to 1). The better it was, the less one hears:

| | Came together | Did not |
| --- | --- | --- |
| Take-off | Both hind feet as one, a deep dry push | Two feet one after the other, a harder edge, torn sand, a grunt over a big oxer |
| In the air | The hall and the open air fall by up to 16 dB (`leap` in `web/audio.ts`). His breath once, then the girth that stretches | The hall goes on |
| Landing | Soft, without an edge, and the hall comes back | Irons, rings and buckles fall back on him, over a big fence he grunts |
| Behind it | He blows out, at most every 15 seconds | |

The stand says a low "ooh" when a combination or one of the biggest fences came together, not more often than every 12 seconds. Measured in Paris with tenths of a second: the push lies about 9 dB above the canter, the flight 12 dB below it.

Older rides do not know the number. They keep their sound, which goes by the spot, the push and the balance at the take-off.

## Under the hand

One rides by the beat, so the hoof comes with as little wait as the pictures allow (`quick` in `web/impacts.ts`): 12 ms after the foot at sixty pictures a second, where it was 23. The three beats of the canter differ (`beat`): the outside hind foot is deep and has no edge, the two feet after it are one soft step, the leading foreleg is clear.

A horse that pulls is heard before he does what he wants. `strain` and `tense` in `web/sound/ear.ts` read what hangs on the reins and how near he is to a no. The straps creak as his neck goes down, once in every stride, and his breath gets short and hard. A soft hand is quiet, and both are gone a stride after it gives.

A doubt cannot wait for the next stride: from the first thought of it to the refusal there is less than a second. So he says it at once, with one hard breath and the bit. When the canter is dying under the rider (`fading`), the drum under the hind foot goes, the three beats get flat and alike and the toes trail, and there is still time for the leg.

`node tools/tests.mjs sound/saddle`

## Who sits on him

While somebody rides, the horse leads the mix (`heardFrom` in `web/audio.ts`). Before that a ride from behind had the balance of a broadcast: in a round in Paris the commentators lay 5 dB above the horse whenever they spoke, a third of the time. Now his feet, his breath and the leather come forward, the hall and the voices step back, and the ground gives more below 160 Hz (`weight`), so that a landing has half a ton in it. While somebody speaks the horse leaves room around 2.3 kHz, where the consonants are, and keeps his weight. From the saddle all of this goes further. A replay keeps the balance of a broadcast.

## Before the start and after it

While he stands and waits for the start nothing else makes a sound, so that is where one meets him (`waits` and `fidget` in `web/impacts.ts`): his breath is 9 dB closer, and every three seconds or so he chews on the bit, shifts his weight or scrapes with a hoof. Behind the finish he answers a hand that has clapped him twice: half a second later he blows through his nostrils.

## The last three strides

In front of a fence his breath leads. From three strides out it rises above his hooves (`near` in `web/impacts.ts`), and it rasps the more, the less he has left (`rough`). Measured from the saddle in Paris, the loudest breath of a stride against the loudest hoof, over the last three strides: at the first fence from -6 dB to +1, at the last three from -3 to +3. On landing the breath comes back half as loud again with the first foot, he grunts over big fences two times in three, and the girth and the flaps take the weight, also when the jump came together.

After a clear round the stand claps the pair out to the gate: about fifteen seconds, with a second cheer as the first one ends.

## His own feet

A broad heavy horse comes down deep and shakes the ground, a small quick one taps it (`web/sound/tread.ts`): by build and name the take runs slower or faster, with more or less of the drum under the step and of the ground that breaks. It goes with the voice of his breath (`lungs.ts`), so a rider knows with closed eyes which of the stable is under the saddle. The other horse in the ring has feet of its own as well.

## The rider

He has no voice in a ride, but a tongue. He clicks it with the leg where a leg alone might not be enough: at a horse who doubts, whose canter dies, or who stands and shall go (`cluck` in `web/impacts.ts`), and not again for two and a half seconds. In a round that goes well it is heard at the start and once or twice more, each time for a real doubt. The hand that pats the neck is heard when it lands there in the picture (`palmOf`), three claps after a clear round and one stroke after faults.

`node tools/tests.mjs sound/rider`

## With closed eyes

Three rides through the engine with `tools/sound/round.mjs`, whole mix without voices, in dB. Each column is the mean of eighteen jumps.

| | 3 s before | Last second | Take-off | In the air | Landing | The second after |
| --- | --- | --- | --- | --- | --- | --- |
| Paris, ridden with care | -21 | -21 | -15 | -24 | -15 | -20 |
| Paris, let run | -20 | -18 | -17 | -19 | -14 | -17 |
| Aachen, ridden with care | -22 | -21 | -15 | -30 | -15 | -21 |
| The stand alone, Paris | -35 | -39 | -41 | -41 | | |

A jump that worked is a push, a silence and a landing: over the clear fences in Paris the flight lies 12 dB below the push. A bad one has no silence. The stand falls by 10 dB towards a fence that counts and stays down through a line. Sand is brighter than grass: between 2 and 8 kHz it lies 3 dB higher, while the grass is 2 dB louder below 250 Hz.

## A refusal at speed

At more than about 3 m/s he does not just stand. He throws his hocks under his belly and
slides up to the fence. `web/sound/plough.ts` works out how long that takes with the rate of the core, and the
sound has three parts: from .19 s after the refusal a scrape in overlapping pieces, each lower, duller and quieter than
the one before, then the thud of his weight as he stands, and with it the saddle. Measured in a real
refusal at 5.7 m/s, 1.1 m before the fence: scrape −19 and −23 dB, thud −20 dB after .38 s, and only then the groan of the
stand at −26 dB. Slower than that speed, beside the fence or behind it there is only the snort.

## Landing in water

`wet` of `web/impacts.ts` knows where the ponds are. Whoever lands there throws up a wall of water: a splash of −17 dB, the drops
that come down behind it, and his weight below. That is as loud as a landing on grass and eleven dB above a hoof. It comes at both ponds of every course across the country, and for a horse
that lands with its feet in the water jump of the ring.

## The answer on the lap of honour

`audio.wave` answers when the winner greets the stand. The ordinary welcome lay 3 dB under the hands that clap in time, so nobody heard it. This one stands 4 dB
above them, begins in front of the rider and runs out to both ends within a second, and grows with every greeting up to the fourth.

## The prize-giving

Everybody who is called up has an applause of their own (`next` in `farewell`), also when the names come three seconds apart. The one before runs out under it. Your own name gets the applause of somebody the stand knows.

On the lap the public claps in time with the music. `audio.claps` says how many of those claps one has heard, and the figures in the stand bring their hands together on the same ones (`web/people/crowd-mood.ts`). Without sound they go by the clock of the picture.

## The gallop across the country

It lasts more than five minutes, and it used to keep the same loudness within 2 or 3 dB between one fence and the next. Now it breathes (`openness` in `web/impacts.ts`): from a second after a landing
the hooves step back by up to 5 dB, the rider's legs with them, and the wind of his own pace comes forward. Four seconds before the next fence they
return, so one hears that it is near before it can be read. Measured over 85 seconds of Montana: −15 to −17 dB at the fences, −22 to −23 dB far out, and a splash of −9 dB at the pond.

## After the round

The ring goes on behind the page of the result: `linger` in `web/audio.ts` keeps the air and, softer than in the round, the people. At home nobody watches, so it stays quiet there, and across the country only the air is left. On arrival at a show the place is heard, the sea and the masts in Cascais for one, behind the film and behind the still picture alike.

`node tools/tests.mjs sound/evening`

## Slow motion

A fence that is shown again slows down, and the sound slows down with it (`web/sound/slow.ts`): the same feet, the same pole and the same breath, each with its picture, deeper by the root of the pace and a little duller, never below what a small loudspeaker plays. This holds for the replay page, for the deciding fence after the finish, for the two horses side by side and for the pictures behind the result (`web/show/replay/hear.ts`). When a fence comes back by itself the stand is silent about it, because it has had its say. Faster than life nothing is heard.

## The balance of a whole round

Measured over a minute of a round in Paris with `tools/sound/round.mjs`, whole and bus by bus, as the median of 400 ms in LUFS: hooves and ground −22, leather, bit and breath −27, the hall −32 between its reactions and −26 to −11 in them, the voices −15. Leg and rein lay nearly as high as the hooves in every stride, and a full hall 13 dB under them, which sounds empty. The whole stands at −17.

To render a ride of today: `node tools/sound/round.mjs OUT.mp3 '{"file":"ride.json","site":5,"to":60,"voices":true}'`, with `"solo":"space"` for one bus. The ride is the `rec` of a run, for example from `tools/shoot/scripted.ts`.

## Out of breath

After the last fence his flanks go once a second when he comes back to a walk (`winded` in `web/horse/afterwards.ts`), and it takes him two minutes until one no longer sees it. The ear gets the same number as the picture (`heaveOf`, `Impacts.blows`), so he is heard to breathe as fast as he is seen to: 26 breaths in the first half minute on the long rein, 17 in the next, then 8, and while he is out of breath one hears it go in as well. Behind the page with the result (`web/interface/cooldown.ts`) he keeps his feet and his leather, too: four beats, 5 dB under the canter.

`node tools/tests.mjs sound/cooldown`

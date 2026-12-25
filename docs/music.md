# Music

The music of the game is written for it, note by note, and played by recorded notes of real instruments. There is one theme. Everything that sounds grows out of it.

A canter is three beats and a silence, and so is the theme: three steps and a breath. Each time the leap of the third step is higher, as fences are: a fourth, a fifth, a seventh. It is in D major.

| Piece | File | Length | Who plays | Where |
| --- | --- | ---: | --- | --- |
| Menu | `menu.mp3` | 132.143 s, a circle | clarinet, horn, oboe, strings, plucked strings, harp | The menus |
| Way in | `opening.mp3` | 7.6 s | horns, strings, harp, timpani | The seven seconds before a class |
| Way in, small show | `opening-small.mp3` | 7.6 s | clarinet, plucked strings, harp | The same at a show with small stands |
| Prize-giving | `prize.mp3` | 29 s, the lap from 13.0 | all, with timpani | The ceremony |
| Hymn | `hymn.mp3` | 15.6 s | horns alone, then all, with timpani | For the winner, while the stand is quiet |
| Arrival | `arrival.mp3` | 16.4 s | a harp and one held note, a horn far away, then everybody | The first time one opens a show. It opens at 6.8 s and lands at 12.2 s with the letters of the page |
| Lap of honour | `lap.mp3` | 53 s, goes round from bar 28 to bar 4 | all | The lap that you ride yourself |
| Freestyle | `../freestyle/0.mp3` to `11.mp3` | 391.5 s in twelve parts | all, a part of the test at a time | The dressage freestyle |
| Sting | `sting.mp3` | 1.5 s | harp | The wipe before the decisive fence |

The menu has 40 bars: four to begin, the theme in the clarinet, in the horn, the second thought in the cellos over plucked strings, the theme in the violins with richer harmony, and four bars back. The way in leaves its last chord open, and the bell is the answer. In the lap of honour the plucked and struck strings play the three beats and the silence of a canter.

A great class begins in the lane behind the gate, and there it is still: hooves, the hum of the hall and the trainer's voice. The horns come as the hall opens round you. The sting also goes with the bars before the deciding fence is shown again after the finish.

**There is no music during a round or in the warm-up ring.** The dressage freestyle has its own piece, because there the music is part of the test.

## The freestyle

`tools/music/freestyle.py` writes it, at 96 beats a minute. It has twelve parts, one for each change of gait or figure in the test: a quiet entry, a long trot, the canter, passage, the changes, a collected trot, a walk with almost nobody playing, the centre line, the return with everybody, a free walk, the last trot and the salute. The parts have the length of a good ride, and `parts` in `web/score.ts` says with which movement each begins.

No two rides are alike, so `web/music/freestyle.ts` cuts the music while he rides. A part goes round for as long as the horse is not through with its figure. The last bar of every part leads into the key of the next, and is kept until he is nearly there: `figures.ts` reckons how many seconds are left. Everything changes on a bar line of the test, because the judge listens for the beat too. In a test ridden with help and in a slow one ridden with the keys the right part plays 98 % of the time and is never more than two seconds away.

At most three files are unpacked, since the whole piece would take 150 MB. On a slow machine the music goes up to 5 % slower, which nobody hears as another key. After a pause and in a replay it comes in where the horse is. Winding is silent. The last chord rings over the page with the marks. If the files are missing, the computed notes of `web/score.ts` play the same parts.

To put a composed piece in: keep 96 beats a minute, write into `web/music/times.json` at which bar each part begins (`starts`) and to which of its bars it goes back (`back`, -1 for never), save it as `freestyle.wav` and run `encode.py`. It makes the twelve files.

## In the game

Everything lies in `web/music`.

- `pieces.ts` holds the numbers of the score that the player needs, and the plan of a prize-giving of any length. `prize(seconds)` leaves out bars where the harmony allows it, so the last chord comes with the last picture. The full ceremony of 26.6 s has all eight bars of the lap, without the tripod it has five, and without a lap the last chord stands at the end of the salute.
- `programme.ts` plays: one piece or none. A piece is loaded when it is wanted and dropped after it has played. The menu is 50 MB once it is decoded.
- `feature.ts` knows when. The way in stops within half a second when the rider takes the reins. A ceremony that is left early fades in 0.9 s, unless its last chord is less than 1.6 s away: that one rings on over the page of the result.

`app.audio.songs` is the player. It hangs on the bus of the setting Music, so volume and mute need nothing more.

| Call | What it does |
| --- | --- |
| `songs.under(seconds)` | A voice speaks: 8 dB softer for so long, then back |
| `songs.end(seconds)` | Fades out and lets go |
| `songs.playing` | The name of what sounds, or nothing |

`arrivalMusic(marks)` in `feature.ts` goes with the first pictures of a show. The menu waits until its last chord has landed and begins under it. What it gives back stops it.

Across the country there is no ring for a prize-giving. Whoever has won there hears the horns of it when the caller names the winner (`web/music/win.ts`), and the people at the finish cheer. The salute at the end of a championship (`web/show/salute.ts`) has the same horns for silver and bronze and the hymn for gold, after the loudspeakers have named the medal.

`hymn()` and `lapMusic()` in `feature.ts` are for whoever films the prize-giving. The first gives back its length and keeps the stand quiet. The second goes round, the stand claps with it for the first minute, and what it gives back ends the lap: the closing bar comes with the next bar line, and its chord rings. The circle is cut where the same four bars stand on both sides, and the player lets them overlap for 0.07 s.

`level` in `times.json` sets each piece against the hall. In Paris the stand claps in time at −27 LUFS and murmurs at −39. The lap lies at −24, the hymn grows from −31 to −21, and only a cheer (−14 to −17) is louder.

The pages of the career have the menu piece too, also after a ride. It gives way to the arrival at the next show, where the place itself is heard.

Whoever returns to the menu comes in at the next entry of a voice, with a fade of a second. If the file is missing the desk plays its computed chords, as before.

## Making it

The scripts are in `tools/music`. The score is `score.py`, and the notation is explained at its top.

```sh
git clone --depth 1 https://github.com/sgossner/VSCO-2-CE ../vsco    # some gigabytes, CC0
python3 tools/music/harmony.py                                      # the rules of the craft
python3 -I tools/music/render.py ../vsco ../work ../music           # about two minutes
python3 -I tools/music/measure.py ../music hymn lap                 # what the ear would check
python3 -I tools/music/encode.py ../music public/sound/music ../listen
```

They need numpy, scipy, soundfile and ffmpeg with LAME.

- `bank.py` measures every recorded note: where it begins, its true pitch, how loud it is. The names in the library are an octave low, and no player is exactly on the note, so nothing is taken from the names.
- `render.py` plays. Each note takes the nearest recording, and two that are equally near take turns. It is tuned to the cent from its measured pitch, and moved by two semitones at most in the strings and the harp, three in the clarinet and oboe, and four in the plucked bass and in the horn, which has no recording between C4 and D5. Strings begin 0.1 s before the beat so that they are there on it. Slurred notes overlap by 0.05 to 0.1 s. The hiss that the players' room left on the soft takes is measured before they play and taken away. Every part has its seat, and one hall answers all of them: the first reflections are computed for each seat, the rest is the same for everybody.
- `harmony.py` finds notes that an instrument does not have, fifths and octaves in parallel, and semitones that rub. What it still prints is meant: passing notes, and major sevenths in the harmony.
- The menu is a circle. What rings after the last bar falls into the first. The file has 0.4 s more of the circle at both ends, because a coder puts silence at the edges, and the length is a whole number of samples at 44.1 and at 48 kHz.

The numbers in `pieces.ts` belong to the score. `tests/sound/music.test.ts` compares them.

## Source

[VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), Versilian Studios: recorded by Sam Gossner and Simon Dalzell, cut by Elan Hickler. CC0 1.0, commit `4403009` of 4 August 2020, taken on 23 December 2026. The recordings themselves are not in this repository. No other source, no generated sound, no existing melody.

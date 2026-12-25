# Spoken voices

The game has four voices: Fergal Dunmore calls the round, Isolde Farrant explains it, a ring announcer speaks over the loudspeakers, and Hanneke Boswinkel, your trainer, talks to you in the lessons and after a round. All four are stand-ins made with a speech model. They hold the place, the timing and the level for the recordings of a studio, which replace them file by file without a change to the program.

The captions are the commentary for everybody who does not hear it, and a sentence without a recording is only read. What is heard is not written as well (`heard` in `web/show/voice/shared.ts`), because the picture of a ride has enough to read. *Options, Display, Commentary in writing* brings the words back beside the voices. The words of the trainer are always written, because they are meant for you.

## In the game

- `public/sound/voice/` holds five packs of Opus at 30 kbit/s and `index.json`, a list with the place and the length of every recording. `calls.bin` comes first, because a word at a rail cannot wait for a download.
- The name of a recording is a hash of who says it and what (`keyOf` in `web/show/voice/shelf.ts`, the same sum in `tools/voice/keys.py`).
- A sentence without a name or a number is one recording. The others are put together: `web/show/voice/pieces.ts` cuts a sentence at the edges of what stands in its slots. Inside a phrase the quiet ends of two recordings overlap by a tenth of a second. After a comma and after a full stop everybody has their own breath (`breath` in `shelf.ts`).
- With voices, a sentence in `web/show/commentary.ts` is as long as its recordings, and lines that were recorded are chosen first.
- `web/show/voice/speaker.ts` looks at the list of what was said and at the clock of the ride, as the captions do. A replay therefore sounds the same as the ride. A sentence that would come more than 0.4 s late is not begun.
- While somebody speaks the ring goes down by 5 dB, by 6 under a rail, a refusal and the result.
- `web/show/ring/announcer.ts` speaks through the horns around the ring (`horns` in `web/audio.ts`): he calls you in when a class begins, and he does the prize-giving. With the commentary switched off he also reads your result after the finish. The two at the microphone wait until he has finished, and the caller does not give the names a second time. At the start box of a cross-country ride the same voice counts from five, without the horns.
- `web/show/ring/welcome.ts` is the same man over the living page before the ride: three seconds after the arena stands there he says which class this is, over how many jumps and in what time, once for each class. A class without a real name ("Course 1") gets none, see `classes.ts`. He goes quiet when you press RIDE.
- `web/show/trainer/` is Hanneke Boswinkel, who teaches you to ride. `words.ts` puts beside each of her sentences on the page what she says aloud, without the keys and the numbers, so that a player can look at the fence. `voice.ts` decides when: a thing is said once and not again for some seconds, what is about this stride cuts her short, and after a round she waits until everybody else has finished. Without a recording she is read. `tests/show/trainer.test.ts` lists the sentences of the lessons for which she has no words.
- Before a great class she walks beside you in the lane behind the gate and has one thing to say. `web/show/trainer/lane.ts` looks for it in the last rounds of this horse, then in the course, and before a jump-off on the board. The loudspeakers and the two at the microphone wait for her.
- *Options, Sound, Voices* is the volume of all of them. At nothing they are captions. When somebody leaves the ring for another page, its voices stop.

`docs/commentary.md` tells how the lines are written, `docs/honour.md` how the prize-giving waits for the announcer.

## From a studio into the game

```sh
npx --no-install tsx tools/voice/script.ts /tmp/script.json 2
python3 tools/voice/book.py /tmp/script.json /tmp/workbooks
python3 tools/voice/pack.py public/sound/voice --studio /tmp/from-the-studio --script /tmp/script.json
```

`script.ts` writes down every recording the game can use, with its file name, when it comes, how it is said and how often it was needed in some hundred rounds. `book.py` makes one workbook for each voice. `pack.py --studio` takes WAV files with those names, trims them, brings a voice to −20 LUFS over all its files and writes the packs. Loud stays loud. As soon as one file of a voice is there, nothing of its stand-in goes into the game, because one sentence can be made of several files. With `--mixed` the stand-in stays where a file is missing.

## The model

| | |
| --- | --- |
| Model | Kokoro-82M, version 1.0, file `kokoro-v1_0.pth`, SHA-256 `496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4`, which is the digest on the card |
| Card | https://huggingface.co/hexgrad/Kokoro-82M, read on 24 December 2026 |
| Licence | `license: apache-2.0` in the head of the card. In the text: "With Apache-licensed weights, Kokoro can be deployed anywhere from production environments to personal projects." and "We welcome the deployment of the model in real use cases." |
| Code | Python packages `kokoro` and `misaki` 0.9.4, stated as Apache-2.0 by the same author. Used while building, not shipped |
| Training | The card says "exclusively on permissive/non-copyrighted audio data": public domain, Apache or MIT, and synthetic speech from closed models of large providers. A footnote adds: "No synthetic audio from open TTS models or "custom voice clones"" |

Two things to know. The card names two CC BY sources in the training data, Koniwa and SIWIS. A line in the credits costs nothing and is polite. And part of the training data is speech from other companies' programs. The card says so openly, the licence covers what we do with the model, and nobody can promise how that question is seen in some years.

Only built-in voices and blends of them are used. No real person was copied and no real commentator was imitated. Chatterbox (said to be MIT) was on the list and was not tried, and its card was not checked. As far as we know it brings one voice of its own, and more voices need a recording of somebody.

## The casts

Cast 1 was chosen by the owner of the game on 24 December 2026, from a sample with all three.

| Cast | Fergal Dunmore | Isolde Farrant |
| --- | --- | --- |
| 1, chosen | George, Fable and Fenrir, temper of Fenrir and George | Emma and Isabella, temper of Emma with some Heart |
| 2 | Fable and Fenrir | Isabella, temper with some Heart |
| 3 | Lewis, George and Michael, deeper | Heart and Emma, two semitones down |

The same six lines, measured after the commentary box:

| | Words understood | Middle pitch, Fergal and Isolde | Range of the melody | Words a second | Predicted opinion |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cast 1 | 60 of 60 | 152 and 179 Hz | 17 and 10 semitones | 3.5 and 3.5 | 4.35 and 4.35 |
| Cast 2 | 60 of 60 | 153 and 195 Hz | 20 and 10 semitones | 3.7 and 3.5 | 4.43 and 4.38 |
| Cast 3 | 60 of 60 | 126 and 170 Hz | 19 and 9 semitones | 3.4 and 3.4 | 4.24 and 4.43 |

Loudness −20 LUFS for a line, −19.2 for the finish and −18.5 for the rail. The highest true peak is −1.5 dB. Every line has 50 to 100 ms of quiet before it and 130 to 220 ms after it. The whole round with cast 1: 157 of 157 words in the dry lines, 154 of 157 with the ring under them. The one line lost there is "Off the cups." at the last fence.

The predicted opinion is UTMOS, a program that guesses how natural listeners would find a voice, from 1 to 5. Differences below 0.1 mean nothing, and it says nothing about charm. The words are what a recogniser (Whisper small.en) wrote down. Read these counts kindly: a line it missed was said again and the best take kept, a name counts as understood when it is spelled roughly right, and 64 random sentences gave 551 of 557.

The ring announcer is a blend of Daniel, Lewis and Michael, slower and further from the microphone.

## How a line gets its manner

- `manner.py` gives each kind of line a pace, a pitch, a width of melody, a force, the length of its pauses and a turn on the last word. The way to a fence is quick and low. A rail is three semitones up, wider and falls at the end. A clear round lifts. A statistic is slow and level. Small differences between two lines of a kind come from the line itself, so the same line always sounds the same.
- `speak.py` holds the model by its inner steps and changes length, pitch and force between them. The sound of a voice and its temper come from different halves of the style and may be blended apart.
- `words.py` turns numbers and names into sounds, `lexicon.txt` holds the words the model does not know. A word that nobody knows stops the work, so that no name is mumbled.
- `build.py` sets the pauses, 0.36 s for a full stop of Fergal and 0.52 s for one of Isolde, times the manner.
- `box.py` is the commentary box: high pass, less at 280 Hz, more at 3.3 kHz, a guard on the s, three to one compression, a trace of a small room, loudness, a ceiling at −1.5 dB true peak. A line is at −20 LUFS, a rail at −18.5, a statistic at −20.5.

## Build the stand-ins

Once, outside the repository:

```sh
uv venv --python 3.12 /tmp/voice-venv
export VIRTUAL_ENV=/tmp/voice-venv
uv pip install torch==2.8.0 --index-url https://download.pytorch.org/whl/cpu
uv pip install -r tools/voice/requirements.txt
uv pip install https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
```

Put `config.json`, `kokoro-v1_0.pth` and `voices/*.pt` of the card into `/tmp/voice-dl/kokoro`, and the four files of `Systran/faster-whisper-small.en` into `/tmp/voice-dl/whisper`. The model is read with `weights_only`, so a file cannot run code.

```sh
/tmp/voice-venv/bin/python tools/voice/record.py /tmp/script.json /tmp/set
/tmp/voice-venv/bin/python tools/voice/pack.py public/sound/voice /tmp/set
npx --no-install tsx tests/show/voice.test.ts
```

`record.py` begins with what is heard most, can be stopped and started again, and speaks about 30 recordings a minute on two busy cores. Every one goes through a recogniser, and what was not understood is said again up to four times. What still differs by more than one word stays out of the pack.

After a change to a line only the new sentence is missing: run the three commands again. What nobody says any more leaves the pack when its WAV is deleted from the set.

`round.ts`, `mix.py`, `sheet.py`, `corpus.ts` and `count.ts` made the samples for the choice of the cast. `tools/sound/round.mjs OUT.mp3 '{"site":1,"hand":"good","voices":true}' --wav` renders a whole round with voices through the mixer of the game and writes a list of everything that sounds.

## Steam

Steam asks about it. The content survey has a section on generative AI (https://partner.steamgames.com/doc/gettingstarted/contentsurvey, read on 24 December 2026). It covers "content such as artwork, sound, narrative, localization" that ships with the game. Files made beforehand count as *Pre-Generated* and have to be described. The description appears on the store page. The proposal in `docs/steam.md` covers the voices. It has to change when studio recordings replace them.

## What is not good enough

1. **Fergal is not Irish.** The model has no Irish voice. He is a blend of two English voices and one American.
2. **Very short lines are the weakest.** "Good girl." has a predicted opinion of 3.4 where long lines have 4.4. There are many such lines, and they come at the best moments.
3. **He does not shout.** A rail is higher, louder and quicker, and it is still a man at a desk.
4. **Names are written from the lexicon by rule.** A person who speaks Swedish, Dutch and Portuguese should hear the list once.
5. **Not everything has a voice.** `tests/show/voice.test.ts` prints how much of a class is heard. The rest is read.
6. **The announcer is not heard for the others.** He calls you in and never the rider before you, because the game does not show that round.

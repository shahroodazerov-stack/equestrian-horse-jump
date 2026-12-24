# Spoken voices for the commentary

State of 24 December 2026. **Nothing of this is in the game.** The tools in `tools/voice/` speak the commentary into files outside the repository. The samples are in `/mnt/project-files/sound-and-show/voices/`. Whether the game gets spoken voices is the decision of its owner after listening. Nobody has listened yet. Everything on this page is measured or counted.

## Recommendation

Take cast 1. Record the 1457 lines that need no name, about five hours of speech and 90 to 100 MB with all their numbers, and let the commentary prefer them while the voice is on. Leave the 436 lines with names as captions at first. The names come in a second step.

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

| Cast | Fergal Dunmore | Isolde Farrant |
| --- | --- | --- |
| 1, recommended | George, Fable and Fenrir, temper of Fenrir and George | Emma and Isabella, temper of Emma with some Heart |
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

Cast 1 is recommended because two thirds of Fergal are British voices, and the opinion is within a tenth of cast 2, where half of him is American. Cast 3 has the lowest opinion for Fergal. All of this gives way to one person with ears.

## How a line gets its manner

- `manner.py` gives each kind of line a pace, a pitch, a width of melody, a force, the length of its pauses and a turn on the last word. The way to a fence is quick and low. A rail is three semitones up, wider and falls at the end. A clear round lifts. A statistic is slow and level. Small differences between two lines of a kind come from the line itself, so the same line always sounds the same.
- `speak.py` holds the model by its inner steps and changes length, pitch and force between them. The sound of a voice and its temper come from different halves of the style and may be blended apart.
- `words.py` turns numbers and names into sounds. `lexicon.txt` has 569 entries. A word that nobody knows stops the work, so that no name is mumbled. All 2534 sentences of six classes and all names went through.
- `build.py` sets the pauses, 0.36 s for a full stop of Fergal and 0.52 s for one of Isolde, times the manner. With `--check` a line in which a word was not understood is said again up to four times and the best one stays.
- `box.py` is the commentary box: high pass, less at 280 Hz, more at 3.3 kHz, a guard on the s, three to one compression, a trace of a small room, loudness, a ceiling at −1.5 dB true peak. A line is at −20 LUFS, a rail at −18.5, a statistic at −20.5.

## Build everything

Once, outside the repository:

```sh
uv venv --python 3.12 /tmp/voice-venv
export VIRTUAL_ENV=/tmp/voice-venv
uv pip install torch==2.8.0 --index-url https://download.pytorch.org/whl/cpu
uv pip install -r tools/voice/requirements.txt
uv pip install https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
```

Put `config.json`, `kokoro-v1_0.pth` and `voices/*.pt` of the card into `/tmp/voice-dl/kokoro`, and for `--check` the four files of `Systran/faster-whisper-small.en` into `/tmp/voice-dl/whisper`. The model is read with `weights_only`, so a file cannot run code.

Then the lines, and one command that speaks them:

```sh
npx --no-install tsx tools/voice/corpus.ts /tmp/voice-out/corpus.jsonl 0,1 1,2,3
/tmp/voice-venv/bin/python tools/voice/build.py /tmp/voice-out/corpus.jsonl /tmp/voice-out/lines --cast 1 --opus 40 --check
```

It can be stopped and started again: what is spoken stays. A line took 3 to 7 seconds on two busy cores with the check, so the 2534 sentences of six classes need two to five hours. **What is missing for the whole set** is a list that fills every number and pronoun by the rules of the lines. `corpus.ts` only collects what is said in some whole classes, 1232 of the 1893 lines.

`round.ts` picks a round and writes its ride and its words, `tools/sound/round.mjs` makes its sound, `mix.py` lays the voices over it, `sheet.py` puts casts one after the other, `count.ts` counts the lines.

## How much it is

Counted with `count.ts`, sizes from a sample of 64 random sentences: 0.345 s for each written word with its pauses, 41 kbit/s in Opus at 40.

| Lines | Number | Each said once | Recordings with all variants, estimated |
| --- | ---: | ---: | ---: |
| Without a slot | 781 | 42 min | 42 min |
| Only she, he, they | 178 | 13 min | about 40 min |
| With a number | 498 | 30 min | about 4 h |
| With a name or a place | 436 | 22 min | open: 313 riders and 616 horses in one world |
| **All** | **1893** | **107 min, 33 MB in Opus at 40, 51 MB in MP3 at 64** | **without names about 5 h and 90 to 100 MB** |

Eight variants for a line with a number is a guess. Opus at 24 would be about 60 MB for the same and is usual for a single voice.

## How the game would play it

- One bus for the voices, after the ring, with its own fader. While somebody speaks, the bed and the hooves go down by 5 dB in 0.1 s, by 6 under a rail and the result, and come back in half a second. `mix.py` does the same.
- The files are named by the id of the line, which never changes (docs/commentary.md), and by what stands in its slots.
- `talk.said` already gives the tick of every sentence. The engine guesses its length with 2.6 words a second. The voices need less, so 16 of the 20 lines of the sample round end before their slot does, and the other four are over by 0.35 s at most. Later the real length should replace the guess.
- A line that is cut fades out in 80 ms at a pause.
- Captions stay as they are. They are the commentary for everybody who does not hear it.
- A setting *Commentary voice* with off, on, and a volume. It starts as off until the owner has decided.
- A replay plays the same files, because the words are the same.
- Names: recorded alone, between two pauses, in two manners, they are about 40 minutes more. They fit where the name stands by itself ("Clear. Viggo Nordenskär.") and not in the middle of a sentence. Running the model in the game would solve it, the file as it is has 327 MB, and it needs about a second for a short line, which is too late for the word at a rail.

## Steam

Steam asks about it. The content survey has a section on generative AI (https://partner.steamgames.com/doc/gettingstarted/contentsurvey, read on 24 December 2026). It covers "content such as artwork, sound, narrative, localization" that ships with the game. Files made beforehand count as *Pre-Generated* and have to be described. Speech made while the game runs would be *Live-Generated* and needs a word on safeguards as well. The description appears on the store page. One location sound, the hillside, was made with Suno, so the section has to be filled in as long as that is in the game. A proposal: "The voices of the two commentators are synthetic. Their words were written for this game, and no real person's voice was copied."

## What is not good enough, and what nobody knows

1. **Nobody has listened.** Charm, dryness, warmth, whether a laugh line lands and whether the accent is true cannot be measured here.
2. **Fergal is not Irish.** The model has no Irish voice. He is a blend of two English voices and one American. The British men alone say *lead* nearly like *laid*, which the formants confirm. The blend cures it.
3. **Very short lines are the weakest.** "Good girl." has a predicted opinion of 3.4 where long lines have 4.4, and "Off the cups." needed several takes before the recogniser stopped writing "Cubs". The card says itself that the model is weak below 10 to 20 sounds. There are many such lines, and they come at the best moments.
4. **He does not shout.** A rail is higher, louder and quicker, and it is still a man at a desk. The model has one temper, friendly reading, and the numbers only bend it.
5. **Names are written from the lexicon by rule.** The recogniser missed six of 557 words in 64 random sentences, and all six stood in or next to a name. A person who speaks Swedish, Dutch and Portuguese should hear the list once.
6. **The loudest moment eats the voice.** When a rail falls and the stand groans, the ring is still at −20 LUFS after ducking, almost as loud as he is.
7. **The third voice is missing.** The ring announcer has no sample yet.

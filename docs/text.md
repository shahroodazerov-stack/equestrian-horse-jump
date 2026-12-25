# Texts and languages

Every word that a player reads goes through `content/text/index.ts`. The English stands in the code, right where it is used, and is at the same time its name in the table of another language. So there are no key names to invent, and a page can be read as it looks.

```ts
import {counted, say, tr} from '../../content/text'

tr`Round ${n} of ${all}`       // a sentence. In the table: 'Round {0} of {1}'
counted(n, 'round')            // 1 round, 2 rounds. In the table: '{0} round' and '{0} rounds'
counted(n, 'box', 'boxes')
say(coat.label)                // a text that comes from data
```

`btn`, `tabs`, `panel`, `row`, `choice`, `only` and `stat` call `say` on what they are given.

## Rules

- **Keep a sentence whole**, with its full stop. Another language puts the words in another order, so never join halves with `+`.
- **Never translate what a save keeps or what code compares.** Marks, results, titles and reasons are stored in English. Call `say` where they are shown.
- Names of riders, horses and shows stay as they are.
- Words that change with a number go through `counted`.

## A new language

1. `node tools/text.mjs > list.txt` writes everything that needs a translation. `node tools/text.mjs de` writes only what `content/text/de.ts` still lacks.
2. Write `content/text/de.ts`: `export default {'Round {0} of {1}': 'Runde {0} von {1}', …}`. The holes keep their numbers and may change places. What is missing shows in English.
3. Name it in `tables` in `content/text/index.ts`: `de: {name: 'Deutsch', load: () => import('./de')}`. The code is loaded only by those who play in German.
4. Give the player the choice with `languages` and `choose(code)`, and load the page again. Interface puts it into the settings when there is a second language.

The game starts in the first language of the computer that it speaks, and keeps what the player chose. The choice stands in the settings under Display and on the very first page.

German is there. What people say stays English: the commentary, the trainer's voice, the letters and the talks of a career. Decimals keep the dot, as on the boards of a show. When sentences change, `node tools/text.mjs de` names the ones that are new.

## Small helps for a table

- **One English word, two in another language.** `tr\`Right|side\`` is another line of the table than `tr\`Right\``. English shows neither the bar nor what follows it.
- **Cities.** `'Rome|city': 'Rom'`. In a sentence `tr` puts the name in by itself, and `spelt(city)` does it where a city stands alone.
- **Endings.** A table may export `mend`, which sees every finished sentence. German makes "in 4 Tage" into "in 4 Tagen" there.
- **Small letters.** `small(word)` is for a word inside an English sentence. German nouns keep their capital.
- **Keys.** A sentence that names a key in English ("Hold V") names the aid in the table (`{latR}`), so the player sees the key of his own keyboard.
- **All pages in pictures.** `SPEAK=de SHOTS=folder CHROME=… node tools/pages.mjs text`.

## Find forgotten texts

Open the game with `?language=xx`. Everything that came through here stands in ⟦ ⟧. `CHROME=… node tools/pages.mjs text` goes through the pages like that and lists what has no brackets: names, which is right, and forgotten texts, which is not.

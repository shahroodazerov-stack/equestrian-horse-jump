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

Still to do for German: decimals with a comma (heights and times are written with `toFixed` in many places) and the short words of the keys in prompts, which are set in small letters.

## Find forgotten texts

Open the game with `?language=xx`. Everything that came through here stands in ⟦ ⟧. `CHROME=… node tools/pages.mjs text` goes through the pages like that and lists what has no brackets: names, which is right, and forgotten texts, which is not.

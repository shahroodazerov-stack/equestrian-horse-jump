# The joined game

This branch, `claude/whole-final`, is the whole game in one piece: the new C++ engine, the new riding and all the arenas together. It is here to be tested. Nothing in it has been merged into `main`, and the game on `main` is unchanged.

## What is where

| Where | What it is |
| --- | --- |
| `main` | The game as it was released. Only shahrad decides what goes in. |
| `claude/whole-final` | This branch. Everything below, joined. Nobody develops here: a repair is made on the branch of its part and joined again. |
| `claude/project-thread-…` | One branch for each part, with its own pull request. The tables say which is which. |

## What is in it

<!-- table -->
Written 29 December 2026, 20:35 UTC. Times are UTC.

### Engine and riding

| Part | Pull request | Branch | Newest commit in the joined game | Not in it yet |
| --- | --- | --- | --- | --- |
| Core: memory, several processor cores, tools | [221](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/221) | [`claude/project-thread-vwwo9h`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-vwwo9h) | 8c823dfd2, 29 Dec 14:48 | nothing |
| Renderer: detail, light, shadows | [218](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/218) | [`claude/project-thread-ib0qio`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-ib0qio) | 23d0b9ade, 29 Dec 05:16 | nothing |
| Collision, fences, falls of the poles | [219](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/219) | [`claude/project-thread-itoqcs`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-itoqcs) | e379f9b55, 29 Dec 19:41 | nothing |
| Animation: tail, mane, cloth, muscle, people | [220](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/220) | [`claude/project-thread-4dkwjn`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-4dkwjn) | a09e75826, 29 Dec 18:40 | nothing |
| Loading, streaming, finished shaders | [222](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/222) | [`claude/project-thread-ffz3xp`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-ffz3xp) | 53f39a20f, 29 Dec 19:25 | 1 newer |
| Physics of horse and rider | [224](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/224) | [`claude/project-thread-fg2sja`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-fg2sja) | 58a9ed16c, 29 Dec 05:39 | nothing |
| Riding: what you feel under you | [231](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/231) | [`claude/project-thread-da96y8`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-da96y8) | c007ff814, 29 Dec 06:13 | nothing |

### Arenas

| Part | Pull request | Branch | Newest commit in the joined game | Not in it yet |
| --- | --- | --- | --- | --- |
| Paris and the halls. This branch also joins the arenas | [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233) | [`claude/project-thread-wj3f1y`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-wj3f1y) | 0c155cd30, 29 Dec 19:34 | nothing |
| Rome and the historic arenas | [223](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/223) | [`claude/project-thread-mgaf52`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-mgaf52) | 9a82da4d1, 29 Dec 19:28 | 3 newer |
| New York and the Americas | [226](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/226) | [`claude/project-thread-gc3sp6`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-gc3sp6) | 1bb53f798, 29 Dec 19:23 | 5 newer |
| Aachen and the classic grass arenas | [234](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/234) | [`claude/project-thread-2ggr26`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-2ggr26) | 08a10bbc4, 29 Dec 19:32 | 2 newer |
| Monaco and the seaside, through 233 | [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233) | [`claude/project-thread-fcyoao`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-fcyoao) | 4341d7065, 29 Dec 18:54 | nothing |
| Tokyo, Shanghai, Sydney and the desert, through 233 | [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233) | [`claude/project-thread-l9akd0`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-l9akd0) | 5d1e8f927, 29 Dec 19:23 | 11 newer |
<!-- end -->

Commits whose message begins with `local:` were made only for the join. They settle places where two parts changed the same lines.

## What was tested

| Test | On which commit | Result |
| --- | --- | --- |
| Types, C++ tests, packing | c48d4a491 | passed |
| Tests of the game, 922 | c48d4a491 | passed: 722 were run, and 200 had passed before with nothing changed for them since. One ran out of time on the busy machine and passed alone |
| Loading of nine arenas, on Linux | c48d4a491 | 24 to 27 seconds each, about 18 of them the ride in |
| Pictures on the graphics card, limit 600 MB | 2d66ebafa | Rome 589, Monaco 600, Barcelona 604, Stockholm 558, Aachen 533, Tokyo 491 |
| Windows, loading alone (pull request 222) | 53f39a20f | passed. First ride after 12 seconds instead of 112, Paris after 17 instead of 97 |
| Windows, the joined game | 2d66ebafa | [running](https://github.com/shahroodazerov-stack/equestrian-horse-jump/actions/runs/52603845053) |

## How to keep this page true

After every new join: `git fetch origin && bash tools/joined.sh`. It writes the two tables anew from the history. The table of tests is written by hand.

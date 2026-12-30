# The joined game

The new C++ engine, the new riding and all the arenas, joined into one game on 29 December 2026. This page says what was joined, where each part comes from and what was tested. The state before it is `e00d06765` on `main`: whoever wants to go back finds the old game there.

## What is where

| Where | What it is |
| --- | --- |
| `main` | The game. Only shahrad decides what goes in. |
| `claude/whole-final` | Everything below, joined and tested. It went into `main` on 29 December with pull request 236 and is finished. The next round starts from `main`, see [NEXT-ROUND.md](NEXT-ROUND.md). |
| `claude/project-thread-…` | One branch for each part, with its own pull request. The tables say which is which. |

## What is in it

<!-- table -->
Written 30 December 2026, 01:01 UTC. Times are UTC.

### Engine and riding

| Part | Pull request | Branch | Newest commit in the joined game | Not in it yet |
| --- | --- | --- | --- | --- |
| Core: memory, several processor cores, tools | [221](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/221) | [`claude/project-thread-vwwo9h`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-vwwo9h) | 8c823dfd2, 29 Dec 14:48 | nothing |
| Renderer: detail, light, shadows | [218](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/218) | [`claude/project-thread-ib0qio`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-ib0qio) | 23d0b9ade, 29 Dec 05:16 | nothing |
| Collision, fences, falls of the poles | [219](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/219) | [`claude/project-thread-itoqcs`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-itoqcs) | e379f9b55, 29 Dec 19:41 | nothing |
| Animation: tail, mane, cloth, muscle, people | [220](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/220) | [`claude/project-thread-4dkwjn`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-4dkwjn) | a09e75826, 29 Dec 18:40 | nothing |
| Loading, streaming, finished shaders | [222](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/222) | [`claude/project-thread-ffz3xp`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-ffz3xp) | 3ecaca7fe, 30 Dec 00:24 | nothing |
| Physics of horse and rider | [224](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/224) | [`claude/project-thread-fg2sja`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-fg2sja) | 7ddc3f756, 29 Dec 23:59 | nothing |
| Riding: what you feel under you | [231](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/231) | [`claude/project-thread-da96y8`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-da96y8) | a7bf77bfb, 29 Dec 20:58 | nothing |

### Arenas

| Part | Pull request | Branch | Newest commit in the joined game | Not in it yet |
| --- | --- | --- | --- | --- |
| Paris and the halls. This branch also joins the arenas | [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233) | [`claude/project-thread-wj3f1y`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-wj3f1y) | 75613b4af, 29 Dec 23:58 | nothing |
| Rome and the historic arenas | [223](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/223) | [`claude/project-thread-mgaf52`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-mgaf52) | a024a7933, 29 Dec 22:56 | nothing |
| New York and the Americas | [226](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/226) | [`claude/project-thread-gc3sp6`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-gc3sp6) | ef09aa7e0, 29 Dec 23:05 | nothing |
| Aachen and the classic grass arenas | [234](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/234) | [`claude/project-thread-2ggr26`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-2ggr26) | 790ba9b16, 29 Dec 21:13 | nothing |
| Monaco and the seaside, through 233 | [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233) | [`claude/project-thread-fcyoao`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-fcyoao) | afa79da10, 29 Dec 22:31 | nothing |
| Tokyo, Shanghai, Sydney and the desert, through 233 | [233](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/233) | [`claude/project-thread-l9akd0`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/claude/project-thread-l9akd0) | 1942b8997, 29 Dec 23:02 | nothing |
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
| The last state: tests of the game, checks on GitHub, Windows, shaders | the last commit of `claude/whole-final` | the results are in its pull request to `main` |

## How to keep this page true

After every new join: `git fetch origin && bash tools/joined.sh`. It writes the two tables anew from the history. The table of tests is written by hand.

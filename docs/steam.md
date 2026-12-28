# The desktop build and Steam

This is the working list for a release on Steam. The shell in `desktop/` is
written and its parts that do not need Electron are tested
(`tests/desktop.ts`). The Linux package has been built with Electron 45.8.2 and
started under a virtual screen with a software renderer: the pages open, a new
career is saved to disk, it is still there after a restart, the first lesson
runs to its result page, and Quit ends the program. **It has not been tried on
real hardware or on Windows.** Everything under "To do" is open until someone
has done it there.

## What the shell does

| Part | File | Behaviour |
|---|---|---|
| Window | `desktop/main.mjs`, `window.mjs` | Opens full screen the first time, then where it was left. F11 and Alt+Enter switch. Smallest size 960 × 540. One copy at a time. The screen stays awake while the window has focus, because a controller does not count as activity. |
| Game files | `desktop/files.mjs` | Served as `stride://game/`. No port is opened. Paths outside the game are refused. A content policy allows only the game's own scripts. |
| Saves | `desktop/saves.mjs`, `web/disk.ts` | `progress.json`, `settings.json` and `awards.json`, each written beside the old file and then moved into place. Three older copies are kept, at least ten minutes apart. A damaged file is set aside and the copy before it is used. |
| Pictures and clips | `web/save-file.ts` | Photo mode writes to Pictures, clips to Videos, in a folder named Showjumper. |
| Achievements | `desktop/achievements.mjs`, `web/awards.ts` | The game names an achievement. A provider passes it on. Without Steam they are only kept on disk and are passed on at the next start with Steam. |
| Trouble | `last-run.log` | Errors of the last run. The page is loaded again after a crash, twice at most. |

Data folder: `%APPDATA%\Showjumper` on Windows, `~/.config/Showjumper`
on Linux, `~/Library/Application Support/Showjumper` on macOS.

## Build

```sh
npm ci && npm run build          # the game, into dist/
npm run keep                     # for players: work that is done beforehand, needs Chromium
cd desktop && npm install        # fetches Electron from its release page
npm start                        # run from the repository
npm run build -- win32 linux     # packages in desktop/out/
```

`build.mjs` compares every file with `dist/manifest.json` before it packs, so
a changed or missing file stops the build.

### Finished shaders for Windows

On Windows every shader goes from text through Microsoft's compiler, up to half
a minute for the largest and minutes for a new ring. A package that players get
has to bring them finished, or its first starts stand at "99 %":

```sh
npx tsx tools/windows/finished-shaders.mjs ELECTRON STORE   # after npm run build
cd desktop && SHADERS=STORE npm run build -- win32
```

`ELECTRON` is Electron for Windows, unpacked. The first line walks the real
Windows program through every place, hour, sky and quality, in Wine on Linux or
on Windows itself, and compiles what it asked for. `STORE` keeps all of it, so
the next time only what changed is made. The whole game takes one machine most
of a day. The workflow Shaders shares it among many (by hand, or with
`[shaders]` in a commit message) and leaves the folder as `finished-shaders`.
**Do it last, after the game and Electron no longer change:** a changed line in
a shader makes that shader a missing one. A missing one is no error. It is
compiled on the player's machine, as before.

`tools/windows/first-minute.mjs` times a new start with and without them and
fails when more than one in twenty is missing.

With Steam: `npm install steamworks.js@0.4.0` in `desktop/`, then
`STEAM_APP=<number> npm run build`. The number is written into the package.
The library is MIT licensed and brings Valve's redistributable, which is
covered by the Steamworks agreement of the publisher.

## To do before a release

1. **Run the package** on Windows 10 and 11, on a Steam Deck and on one Linux
   desktop: start, full screen, two screens with different scaling, sleep and
   wake, unplugging the controller, quitting during a round.
2. **Measure.** No figure for speed exists yet. The game has only been drawn
   by a software renderer during development. Record average and 1 % low
   frame rates, memory of the card and of the program, and load time for each
   preset in: Athens by day, a floodlit night, a hall, the water complex.
3. **Sign** the Windows program (an EV or cloud certificate avoids the
   SmartScreen warning) and notarise the macOS one, or leave macOS out.
4. **Steam pages**: app, depots for Windows and Linux, launch options
   (`Showjumper.exe`, `showjumper`), achievements, cloud, pictures.
5. **Rights.** Close every line in "Licences and names" below.
6. **Slow graphics cards.** Chromium restarts its graphics process when one step
   takes too long, and the game then shows "Display interrupted" with a button
   to start again. With the software renderer this happened on the first page.
   Watch for it on the slowest machine that is to be supported.
7. **Overlay.** Check that Shift+Tab draws over the game. The shell sets the
   two switches the library asks for. If frames drop with them, leave them out
   and lose the overlay only.

### System requirements

Leave the store fields empty until step 2 is done. What is known today:

- 64-bit Windows 10 or later, or Linux with glibc 2.31 or later. These are the
  limits of Electron and have to be read again for the version that ships.
- A graphics card with WebGL 2 in hardware. A software renderer works and is
  too slow to play.
- Disk space: print it with `npm run build -- --stage` and add about 300 MB
  for the shell. The unpacked Linux folder of December 2026 took about 420 MB.

### Controllers

The game reads controllers through the browser interface, with the standard
layout. Under Steam Input every controller arrives as an Xbox pad, so the
prompts show Xbox symbols. Without Steam Input a PlayStation or Nintendo pad
gets its own symbols. In the settings of the app choose "Gamepad" as the
template and leave Steam Input to the player. A controller is seen after its
first button press. All menus, rounds, replays and photo mode work without a
mouse or keyboard. Naming a save or typing is never needed.

For the Steam Deck check: text at 1280 × 800 (Settings, Display, Text size),
the layout above, suspend and resume, and that no launcher or keyboard
appears.

### Cloud

Auto-Cloud with the root `WinAppDataRoaming`, folder `Showjumper/saves`,
pattern `*.json`, and an override of the root to `LinuxXdgConfigHome` for
Linux. Exclude `*.damaged`. The numbered copies may be included. Quota: 64 MB
and 32 files. When two computers disagree Steam asks the player. The file wins
over the store inside the program at the next start.

### Achievements

The names in Steamworks are those of `web/awards.ts` in capitals.

| Name | Title | Condition |
|---|---|---|
| FIRST | First clear | Finish any round without a fault |
| LESSON | Ready to compete | Ride all four parts of the lesson clear |
| GOLD | Gold time | Beat the gold time in a Challenge |
| GRANDPRIX | Grand Prix | Win a Grand Prix |
| JUMPOFF | Double clear | Clear both rounds of a Grand Prix |
| TOUR10 | On the road | Finish a class at ten venues |
| PERFECT | Every distance | Clear a round of ten jumps or more with no early aid |
| EXPERT | No marks | Clear a Grand Prix with Expert aids |
| NIGHT | Under lights | Clear a round at night |
| FIELD | Inside the time | Finish the course in Attica or one of the eight landscapes clear and inside the time |
| DRESSAGE | Seventy | Score 70 % in a dressage test |
| PODIUM | Championship | Finish a championship in the first three |

Rounds of the career count like single rides: a won Grand Prix or final, both
rounds of a Grand Prix clear, a place on the podium of the championship, and
every arena of the ten venues (`feats` and `arenasOf` in `web/career.ts`). The
results page names a new achievement on every platform.

Each needs a picture of 256 × 256 and a grey one.

## Store page

**Short description** (300 characters at most):

> Ride show jumping at 32 venues, dressage under the judges and cross-country
> through eight landscapes. Every stride is simulated: find the canter, meet the fence on
> the right distance, and ask on the last stride.

**About this game:**

> A round is decided a stride at a time. Steer the line, keep the canter in
> balance, and ask for the jump when the distance is right. Ask too early and
> the rail falls. Lose the balance in a turn and the next fence gets hard.
>
> **Show jumping.** Speed classes, two-round Grand Prix with a jump-off, and
> long Challenge courses of more than twenty efforts, on grass and sand, by
> day and under floodlights.
>
> **Dressage.** Complete tests with piaffe, passage and flying changes, judged
> movement by movement, and a Freestyle to music.
>
> **Career.** 181 shows in a season, a world ranking of some 310 riders, horses
> that tire and learn, and a yard to pay for.
>
> **Cross-country.** Eight landscapes with water, banks, ditches and brush, and a
> long course of 5.6 kilometres to ride whole or fence by fence.
>
> **Your way of riding.** Let the horse follow the line and jump while you set
> the pace, ride it all yourself with marks on the ground, or ride without any
> help. Every aid can be moved to another key or button.
>
> Watch each round again from any camera, or stop it and take the picture.

Check every number against the build that ships. The text on Steam must not
name an event, a federation, a team or a person from the real sport.

**Pictures.** Sizes from the Steamworks documentation, read in December 2026:

| Picture | Size |
|---|---|
| Header capsule | 920 × 430 |
| Small capsule | 462 × 174 |
| Main capsule | 1232 × 706 |
| Vertical capsule | 748 × 896 |
| Library capsule | 600 × 900 |
| Library header | 920 × 430 |
| Library hero, no text | 3840 × 1240 |
| Library logo, transparent | 1280 wide and/or 720 high |
| Bundle header, only for a bundle | 707 × 232 |
| Page background, optional | 1438 × 810 |
| Screenshots, at least five, from the game itself | 1920 × 1080 |
| Trailer, 1920 × 1080, 30 or 60 frames a second | mp4 |
| App icon | 184 × 184 jpg, and `desktop/icon.ico` |

Capsules carry the name of the game and no other words. Screenshots may not be
painted over. Photo mode and clips give clean ones.

**Tags to start from:** Sports, Horses, Simulation, Racing, Singleplayer,
Controller, Realistic, Outdoors.

**Languages:** English only at present. Text sits in the source, not in tables,
so a translation is a project of its own.

## Content survey

Answers for the build as it stands. The person who signs has to confirm them.

- Violence, blood, sexual content, drugs, gambling, strong language: none. A
  horse can refuse or knock a rail. No animal or rider is hurt.
- Prize money and world ranking are play money. Nothing is bought.
- No chat, no accounts, no content from other players, no advertising.
- The game connects to nothing. No data about the player leaves the computer.
- **Generated content has to be declared.** The voices of the
  two commentators, the ring announcer and the trainer are synthetic, made
  beforehand with Kokoro-82M (`docs/voices.md`). Every other sound was recorded
  in the real world (`docs/sound.md`). The music was composed for the game and is
  played from recorded notes (`docs/music.md`). A proposal for the store page:
  "The voices of the commentators, the ring announcer and the trainer are synthetic. Their
  words were written for this game, and no real person's voice was copied."
  Studio recordings would take the voices off this list. Code, courses and
  texts were written with the help of an AI model. Check which pictures and textures, if any, came
  from an image model: `docs/assets.md` lists the source of each.
- Expected age rating: for everyone. The questionnaire of the rating body
  decides.

## Licences and names

| Item | State | Needed |
|---|---|---|
| Horse model, CC BY 4.0, artylobster on Sketchfab | Credited in the game | Name and link must stay in the credits of every build |
| Figures, skies, plants, surfaces, CC0 | Credited in the game | Nothing |
| Terrain, satellite and map data | Credited in the game | OpenStreetMap data is ODbL: keep the notice and say where the derived data can be had |
| Saira, Archivo, Barlow Condensed and Besley, OFL | Licence texts in the package | Nothing |
| Voices spoken with Kokoro-82M | Credited in the game | Apache 2.0, only built-in voices and blends of them. Nothing while the stand-ins are in, and nothing once a studio replaces them |
| Recordings from Freesound, CC0 and CC BY 4.0 | Credited in the game | Names and links must stay in the credits of every build |
| Electron, Chromium, FFmpeg | Licence files are in the package | Leave `LICENSES.chromium.html` in place |
| **Real venue names**, such as Aachen, Hickstead, Spruce Meadows, Piazza di Siena, Royal Hospital Chelsea, RDS, and on the cross-country Burghley, Burnham Market and Pratoni del Vivaro | **Not cleared** | A lawyer decides: ask each venue, or use invented names. Some are registered marks, and a name in the title or on a capsule is a larger risk than one in a menu |
| Recognisable buildings | **Not cleared** | Check panorama freedom in France, Italy and Greece, and for monuments the law on cultural property |
| Olympic marks | The year was taken off the boards in Athens | Protected by their own laws in many countries. Keep the year, the rings and the word itself out of pictures and text. One venue is called Olympic Stadium (`content/grounds.ts`) |
| The name Showjumper | Not searched | Trade mark search in classes 9 and 41, and a search of the Steam store |

## Order of work

Wishlist page first: name, capsules, five screenshots, description. Then a
closed test with keys, the measurements, and a demo of the lesson and one
venue. Release only after the build has been through Valve's review, which
asks for the finished build at least a few working days ahead.

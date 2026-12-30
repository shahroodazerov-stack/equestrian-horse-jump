# Showjumper

![Thalia, a bay mare, in the arena at Athens](public/home-wide.webp)

A riding game about the last stride before the fence. Show jumping, dressage and eventing for one player, in the browser and as a desktop program for Windows and Linux.

You keep the canter, choose the line and ask for the jump. The horse is simulated 120 times a second: where each foot lands, how much balance a turn costs, which rail a hind leg touches. What you see is what was scored.

**Version 0.12.0.** [What is new](docs/release.md) · [Riding and controls](docs/controls.md) · [Build and test](docs/building.md)

## What is in it

**Career.** A season has 47 weeks and 181 shows, from national classes at 1.10 m to five-star Grands Prix at 1.60 m and the World Final. You start with one horse and little money. Some 310 other riders from 26 nations ride the same courses, move up and down the world ranking and retire. You pay for entries, travel and the yard, train and buy horses, and ride for your nation when you are among its best four.

**Show jumping.** 32 arenas on five continents, on grass, sand and the beach, by day, in the evening and under lights. Each has four courses of its own, 8 to 23 jumps long, and seven more can be ridden anywhere. Speed classes, jump-offs, six bars, derby, team classes, finals over two rounds.

**Cross-country.** Eight landscapes with 16 to 25 fences over two to three kilometres, among them the surf of Norfolk, a cherry valley in Japan and a park in Kentucky. The long course in Attica has 35 fences over 5.6 kilometres and can be ridden in parts.

**Dressage.** Four tests from a schooling test to the Grand Prix, the Grand Prix Special and a Freestyle to music, marked movement by movement.

**Championships.** Individual, team, condensed final, dressage and the three-day event, each with a full start list and standings.

**Your horse.** Six horses, 23 coats, face and leg markings, manes, tails and clips, saddlery, and your rider's clothes, helmet and colours. It all shows in every ride and replay.

**Replays and pictures.** The last eight rounds are kept as they were ridden. Watch them from the cameras of a broadcast, step through a jump by the hundredth of a second, save a clip or free the camera in photo mode.

**Aids for every rider.** Let the horse follow the line and jump while you set the pace, ride it all yourself with a white mark at the take-off, or ride without any help. Keyboard, controller and touch, and every key can be changed. Captions, high contrast, larger text and reduced motion are in the settings.

All riders and horses are invented. The game is not connected to any federation, event or venue.

## Play

You need [Node 24](https://nodejs.org) and a browser with WebGL 2.

    npm ci
    npm run build
    npm run serve

Open http://localhost:3000. **Learn to ride** on the first page takes a few minutes.

| Key | Controller | |
| --- | --- | --- |
| W | Left stick up | Canter, then weight forward |
| S | Left stick down | Sit back |
| A D | Left stick | Turn |
| Space | A | Leg, in the beat of the canter |
| Q E | Left trigger, right trigger | Left rein, right rein |
| Shift | Both triggers | Both reins: take, and let go |
| C | Y | Next camera |
| Esc | Menu | Pause |

[All keys, the riding aids and how a jump works](docs/controls.md).

The desktop program is packed from the same build. It keeps its saves as files and needs no connection: [desktop build and Steam](docs/steam.md).

## What has not been measured

The game was drawn by a software renderer during development. How fast it runs on real graphics cards, on a Steam Deck and with controllers of each make has to be tried on those machines. [The list before a release](docs/steam.md#to-do-before-a-release).

## Documents

| | |
| --- | --- |
| [Riding](docs/controls.md) | Controls, aids, how a jump works |
| [Career](docs/career.md) | Rules, money, ranking, the other riders |
| [Stable](docs/stable.md#wardrobe) | Coats, tack, clothes and how to add more |
| [Desktop build and Steam](docs/steam.md) | Packing, saves, achievements, store page, open rights |
| [Building and testing](docs/building.md) | Commands, the simulation, the tests |
| [Next round](NEXT-ROUND.md) | What was done until 29 December 2026 and what is open, the most important first |
| [Handoff](docs/HANDOFF.md) | How the code is laid out and what comes next |
| [Models, pictures and sounds](docs/assets.md) | Author, source and licence of everything |
| [History](docs/release.md) | Every version |

## Credits and licences

The horse is adapted from [1801005 - Ping Pong](https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2) by artylobster, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Horizons are drawn from [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH, with modified Copernicus Sentinel data 2016, CC BY 4.0, and from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles). The surroundings of the arenas use map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL 1.0.

People come from MakeHuman, skies, plants and surfaces from Poly Haven and ambientCG, all CC0. Hooves, breath, crowds, birds, water and wind are field recordings from Freesound. The music is our own, played with recorded notes from VSCO 2 Community Edition (CC0). [The full list](docs/assets.md) names every author and file.

Three.js is under the MIT licence, Saira, Archivo, Barlow Condensed and Besley under the SIL Open Font License 1.1. Their texts are in [licenses](licenses). The game itself is not under an open licence.

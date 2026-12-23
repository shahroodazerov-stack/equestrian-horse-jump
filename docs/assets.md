# Models, pictures and sounds

Everything in `public/` with its author, source and licence. The packer writes the same list per file to `dist/manifest.json` from [tools/credits.mjs](../tools/credits.mjs) and stops on a file without an entry. `node tools/audit.mjs` reads every model and picture and checks geometry, skeletons and sizes.

## Attribution required

| Used for | Work | Author | Licence |
| --- | --- | --- | --- |
| Horse | [1801005 - Ping Pong](https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2) | artylobster | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted: retopology, new proportions, rig, coat, mane, tail and tack |
| Hoof on turf | [20070918.galloping.horse.wav](https://freesound.org/s/41180/) | dobroide | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted: single strikes cut out, filtered and layered with others |
| Horizon pictures | [EOxCloudless](https://cloudless.eox.at) | EOX IT Services GmbH. Contains modified Copernicus Sentinel data 2016 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted: draped over the survey and drawn as a panorama |
| Horizon shape | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles) | Mapzen, Tilezen and the [public surveys listed there](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) | Attribution |
| Ground plans of 22 venues in `places/` | [OpenStreetMap](https://www.openstreetmap.org/copyright) | © OpenStreetMap contributors | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Adapted: buildings, water and trees around each arena, simplified and redrawn |
| Clothes and hats of the public | [MakeHuman community assets](http://www.makehumancommunity.org/clothes.html): elvs_hooded_sweat_jacket1, elvs_male_shirt_untucked_bd1, elvs_ruffle_sleeve_peasant_blouse_1, elvs_male_trouser, elvs_male_flat_cap1, elvs_charity_veil1 | Elvaerwyn | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted: recoloured, refitted, posed and pictured from several sides |
| Winter jackets of the public | [MakeHuman community assets](http://www.makehumancommunity.org/clothes.html): elvs_emt_uniform_jacket_male, elvs_emt_uniform_jacket_female | Elvaerwyn and punkduck | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted in the same way, without their markings |
| Knitwear, coat, suit and hats of the public | [MakeHuman community assets](http://www.makehumancommunity.org/clothes.html): Knitted_Sweater_01, Knitted_Sweater_02, F_Cardigan_Long_Open_Front, M_Suit_01, Knitted_Hat_01 | Mindfront (Sweden) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted in the same way |
| Jeans and riding boots of the public | [MakeHuman community assets](http://www.makehumancommunity.org/clothes.html): male-classic-jeans, riding_boots; Tightjeans | punkduck | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); Tightjeans [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Adapted in the same way |
| Straw and felt hats of the public | [MakeHuman community assets](http://www.makehumancommunity.org/clothes.html): cl_bowler_hat, cl_don_quixote_hat | culturalibre | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted in the same way |

The horse appears in the stills in `stable/`, `venues/` and `home-*.webp`, so the credit covers those too. The robes in the stands are our own, cut from the base figure, which is CC0. The game shows these credits under Settings, Credits.

## CC0

| Used for | Source |
| --- | --- |
| Riders, spectators, officials | [MakeHuman](http://www.makehumancommunity.org) base figure, skins, clothes and hair by its team, with community assets by toigo, Elvaerwyn, Joel Palmius, Namuhekam, cortu, jujube, AEthelraed Unraed and Mika Suominen |
| Skies | [Poly Haven](https://polyhaven.com/hdris): pizzo_pernice, drackenstein_quarry (Andreas Mischok, Jarod Guest); kloofendal_48d_partly_cloudy, kloofendal_38d_partly_cloudy, kloofendal_43d_clear, rustig_koppie, table_mountain_1, qwantani, qwantani_sunset, qwantani_dusk_2, qwantani_night, kloppenheim_03, kloppenheim_07, aristea_wreck (Greg Zaal, Jarod Guest); kloofendal_overcast (Greg Zaal); sunflowers, evening_road_01, autumn_field, scythian_tombs, wasteland_clouds (Sergej Majboroda, Jarod Guest); drakensberg_solitary_mountain, farm_field, citrus_orchard (Dimitrios Savva, Jarod Guest). All in their `_puresky` versions |
| Hay barn behind the pair in the stable | [Poly Haven](https://polyhaven.com/a/hayloft): hayloft (Adrian Kubasa) |
| Boards of the boxes, the barn door and the manger | [Poly Haven](https://polyhaven.com/a/wood_planks_dirt): wood_planks_dirt (Rob Tuytel) |
| Field behind the barn door | [Poly Haven](https://polyhaven.com/a/lilienstein): lilienstein (Andreas Mischok) |
| Trees, shrubs, flowers | [Poly Haven](https://polyhaven.com/models): fir_tree_01, fir_sapling, pine_tree_01, pine_sapling_small, jacaranda_tree, island_tree_01, island_tree_02, fern_02, calathea_orbifolia_01, dandelion_01, grass_medium_01 (Rob Tuytel, Rico Cilliers), tree_small_02, potted_plant_01, potted_plant_02, grass_medium_02 (Rico Cilliers), flower_gazania, searsia_burchellii, searsia_lucida (James Ray Cock, Jenelle van Heerden), didelta_spinosa (Jenelle van Heerden), rock_moss_set_01 (Kless Gyzen) |
| Oaks and maples | [ambientCG](https://ambientcg.com): LeafSet010, 012, 016, 021, 027, 028. [Poly Haven](https://polyhaven.com/textures): tree_bark_03 (Rob Tuytel), japanese_camphor_bark (Charlotte Baglioni) |
| Bark, timber, stone, dry grass, track | [Poly Haven](https://polyhaven.com/textures): palm_bark, withered_grass (Charlotte Baglioni), pine_bark (Dimitrios Savva), rocky_trail_02, rustic_stone_wall_02 (Amal Kumar), rough_wood, sandstone_cracks, plywood (Rob Tuytel) |
| Forest floor, banks, cliffs of the landscapes | [Poly Haven](https://polyhaven.com/textures): leaves_forest_ground, forest_leaves_03, mossy_rock, ganges_river_pebbles, coast_sand_01, forrest_ground_01, marble_cliff_04, river_small_rocks (Rob Tuytel, Dario Barresi, Dimitrios Savva, Amal Kumar, Rico Cilliers) |
| Walls and roofs of the villages | [Poly Haven](https://polyhaven.com/textures): dark_planks, roof_slates_02, roof_planks, thatch_roof_angled (Rob Tuytel); weathered_planks (Dario Barresi, Dimitrios Savva); japanese_wooden_wall (Charlotte Baglioni); painted_plaster_wall, stone_wall_04, rustic_stone_wall_02, clay_roof_tiles_02 (Amal Kumar); white_stucco_02, weathered_plank_siding (Dimitrios Savva) |
| Concrete, brick, plaster and timber of the stands (`places/finishes*.webp`) | [Poly Haven](https://polyhaven.com/textures): concrete_layers_02, red_brick_03 (Rob Tuytel), granular_concrete (Dario Barresi, Michael Jenkins), concrete_wall_007 (Dario Barresi, Rico Cilliers, Charlotte Baglioni), painted_plaster_wall (Amal Kumar); [ambientCG](https://ambientcg.com): Wood049 |
| Finishes of the fences, planters and numbers (`arena/craft*.webp`) | [Poly Haven](https://polyhaven.com/textures): rough_wood, red_brick, sandstone_cracks, coral_mud_01, white_plaster_02, blue_metal_plate, reed_roof_03 (Rob Tuytel), oak_veneer_01 (Jenelle van Heerden), pine_bark (Dimitrios Savva), clay_plaster, farm_soil, ganges_river_pebbles (Amal Kumar), rust_coarse_01 (Dimitrios Savva, Rico Cilliers), rough_linen (colormass, Rico Cilliers), concrete_wall_008 (Dario Barresi, Charlotte Baglioni); [ambientCG](https://ambientcg.com): Travertine003, Marble012, Granite002B, Metal051A, Metal048C, Wicker008A, WoodSiding013, Moss002, LeafSet009 |
| Leaves of the planters (`arena/greens.webp`) | [ambientCG](https://ambientcg.com): LeafSet005, 009, 010, 023, 024, Foliage001, 002, 008; [Poly Haven](https://polyhaven.com/models): fern_02 (Rob Tuytel, Rico Cilliers). Petals, palm fronds, fruit and clipped box are own work |
| Cloth, leather, turf, sand, scratches | [ambientCG](https://ambientcg.com): Fabric019, 036, 061, 062, 063, Leather026, 030, Grass004, 005, Ground054, Scratches005, SurfaceImperfections008, 013 |
| Jump poles: `sound/rail.flac` and `.json` | [Freesound](https://freesound.org): RutgerMuller ([104013](https://freesound.org/s/104013/)), mhtaylor67 ([126041](https://freesound.org/s/126041/)), rombart ([316728](https://freesound.org/s/316728/)), reg7783 ([322192](https://freesound.org/s/322192/), [322193](https://freesound.org/s/322193/)), Adielees9 ([331167](https://freesound.org/s/331167/)), EpicWizard ([345312](https://freesound.org/s/345312/)), kyles ([451942](https://freesound.org/s/451942/)), craigsmith ([479679](https://freesound.org/s/479679/), [486294](https://freesound.org/s/486294/)), pblzr ([512874](https://freesound.org/s/512874/)), Sheyvan ([521675](https://freesound.org/s/521675/)), leo153 ([535629](https://freesound.org/s/535629/)), 200221-WeanBekker ([543699](https://freesound.org/s/543699/)), Profispiesser ([550918](https://freesound.org/s/550918/), [583057](https://freesound.org/s/583057/)), Nox_Sound ([554128](https://freesound.org/s/554128/)), zeteny_zpx ([575904](https://freesound.org/s/575904/)), KrystianPawlowski ([584891](https://freesound.org/s/584891/), [584894](https://freesound.org/s/584894/)), deadrobotmusic ([610008](https://freesound.org/s/610008/)), WhiteFire43 ([641391](https://freesound.org/s/641391/)), obbus ([676730](https://freesound.org/s/676730/)), Elements-Library ([683788](https://freesound.org/s/683788/)), 5ro4 ([701275](https://freesound.org/s/701275/)), Vrymaa ([734628](https://freesound.org/s/734628/)), RealSquink ([788015](https://freesound.org/s/788015/)), DrFahrts ([848369](https://freesound.org/s/848369/)), unfa ([857862](https://freesound.org/s/857862/)). See [sound-packs.md](sound-packs.md) |
| Hooves on six kinds of ground: `sound/hooves.flac` and `.json` | [Freesound](https://freesound.org): Oscar de Ávila ([139325](https://freesound.org/s/139325/)), swiftoid ([182504](https://freesound.org/s/182504/)), jonccox ([231317](https://freesound.org/s/231317/)), craigsmith ([479679](https://freesound.org/s/479679/)), 200221-WeanBekker ([543699](https://freesound.org/s/543699/)), Elements-Library ([683788](https://freesound.org/s/683788/)), Luisa_Sanchez ([816802](https://freesound.org/s/816802/)), ChristopherJngs ([861370](https://freesound.org/s/861370/)), CHallSmith ([870717](https://freesound.org/s/870717/)). See [sound-packs.md](sound-packs.md) |
| The stand answering a rub or a rail: `sound/crowd.flac` and `.json` | [Freesound](https://freesound.org): CaptainVideo890 ([106237](https://freesound.org/s/106237/)), deleted_user_2104797 ([324897](https://freesound.org/s/324897/)), craigsmith ([480774](https://freesound.org/s/480774/)), IENBA ([488472](https://freesound.org/s/488472/)), mrrap4food ([619007](https://freesound.org/s/619007/)), ShangusBurger ([763880](https://freesound.org/s/763880/), [763884](https://freesound.org/s/763884/)), itmightgetloud ([829456](https://freesound.org/s/829456/)), CHallSmith ([870627](https://freesound.org/s/870627/), [870630](https://freesound.org/s/870630/), [870634](https://freesound.org/s/870634/)). See [sound-packs.md](sound-packs.md) |
| Breath, tack, scuffs, and hooves until the packs have loaded | Freesound recordings by craigsmith, gbnelso, Garuda1982 and mrrap4food. See [field-audio.md](field-audio.md) |

Music, the murmur of the stand and the closing applause were made with Suno. See [sound.md](sound.md). Barlow Condensed and Archivo use the SIL Open Font License 1.1. The outlines in `web/arena/numbers-figures.ts` are figures of Barlow Condensed Bold. Three.js uses the MIT licence.

## How they were made

The builders live in [tools/assets](../tools/assets). Each file starts with the command that runs it and the source folders it expects. They need the Python packages in [tools/requirements.txt](../tools/requirements.txt). The originals are not in this repository. The game needs only what is in `public/`.

| Folder | Builder |
| --- | --- |
| `horse/` | `tools/assets/horse` fits the body, unwraps it, lays the hair, sews the tack and writes the maps |
| `horse/form.webp`, `horse/pigment.webp`, `horse/plaits.glb` | `muscle.py`, `pigment.py` and `plaits.py` in `tools/assets/horse`, from the finished body (`bound.py` reads it back) |
| `rider/`, `crowd/` | `tools/assets/people` poses the figures, simulates and sews their clothes, paints the skin of the riders (`skin.py`), and pictures the crowd from several sides. The riders are fictional. No face follows a real person |
| `crowd/near.bin` | `tools/assets/people/crowd_near.py` builds the people of the cards once more as figures of 2,800 triangles with 26 bones, for the guests nearest to the camera |
| `crowd/horses*` | `tools/assets/horse/cards.mjs` pictures the game’s horses from twelve sides in each beat of the walk, trot and canter |
| `trees/`, `flora/` | `tools/assets/plants` |
| `trees/near/` | `tools/assets/plants/near.py` with `near.mjs`: the same scans as `trees/`, built for the trees beside the horse |
| `trees/oak*`, `trees/maple*`, also in `near/` | `tools/assets/plants/grow.py`: grown by the habit of the species, with scanned leaves and bark |
| `land/` | `tools/assets/terrain` |
| `sky/` | `tools/assets/skies.py`, `tools/assets/places/skies.py` |
| `places/` | `tools/assets/places/survey.py` |
| `places/finishes*.webp` | `tools/assets/places/finishes.py` packs the twelve finishes of `web/arena/surfaces.ts`. Steel, sheet, canvas, stone joints, glass-fibre and glass are drawn by it |
| `arena/` | `tools/assets/craft.py`, `tools/assets/greens.py` |
| `footing/` | `tools/assets/footing.py`, `tools/assets/blades.py`, `tools/assets/thrown.py` |
| `wild/` | `tools/assets/wildground.py`, `tools/assets/homesheet.py`, `tools/assets/animals.py` |
| `country/`, `wear/`, `cloth/` | `tools/assets/country.py`, `tools/assets/wear.py`, `tools/assets/detail.py` |
| `stable/loft.webp` | `tools/assets/barn.py` encodes the panorama. `web/stable-set.ts` lays it back onto the walls it was taken from |
| `stable/yard.glb`, `stable/boards*`, `stable/straw*`, `stable/field.webp` | `tools/assets/yard`: `props.py` models what a hand meets in the yard, `surfaces.py` prepares boards and lays straw, `field.py` encodes the field. The glove is the rider’s own |
| `stable/head-*.webp`, `venues/`, `home-*.webp` | Photographed in the game with `tools/shoot/shoot.mjs` |

`node tools/assets/lite.mjs` adds a second, shorter list of triangles to the horse and rider models. Run it after the builders. `tools/assets/mend.py` repairs triangles without area and vertices without a normal. The horse and rider exporters call it.

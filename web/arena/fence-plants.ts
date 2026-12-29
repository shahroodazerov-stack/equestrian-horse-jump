// What stands at the feet of the fences. Each show has one florist, who came with a dozen kinds
// of the same few plants: two greens, one or two colours, one kind of pot. Every kind is grown
// once for a ring and set out many times, near, half near and far.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {Craft,craftMaterial,iron,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {feetOf,half,reach,vessels as sizes,type Foot,type Plant,type Role,type Shape} from './fence-feet'
import {pottedAt,potsOf} from './fence-pots'
import type {Rails} from '../rail-motion'
import {agave,ball,coat,cone,shoots,fronds,tree,type G} from './planters'
import {breeze,greens,Leaves,type Sprig} from './planters-leaves'
import {floods} from '../light/floods'
import {foliage,hortensia} from './planters-near'
import {cypress,grow,inside,limb,pad,shrub,spruce} from './planters-trees'
import {carton,column as cactus,croton,crown,fingers,half as part_,heads,sunflower,threads} from './planters-south'
const {PI,sin,cos,min,max,round,sqrt,hypot,abs,floor}=Math
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
// ---- the choice of each show ----
const petals={white:[C(1.26,1.22,1.10),C(1.14,1.12,.94)],pink:[C(.80,.30,.44),C(.88,.54,.62)],rose:[C(.62,.06,.20),C(.72,.18,.32)],red:[C(.58,.024,.02),C(.68,.06,.03)],crimson:[C(.80,.013,.026),C(.90,.026,.034)],yellow:[C(.96,.62,.03),C(.95,.73,.11)],orange:[C(.82,.22,.012),C(.86,.38,.03)],
 violet:[C(.25,.09,.44),C(.36,.17,.54)],magenta:[C(.27,.045,.20),C(.40,.11,.33)],lilac:[C(.54,.38,.68),C(.68,.57,.77)],haze:[C(.50,.35,.52),C(.70,.57,.66)],blue:[C(.17,.25,.64),C(.36,.45,.78)],apricot:[C(.86,.50,.28),C(.90,.68,.46)],
 wine:[C(.34,.020,.045),C(.46,.050,.075)],
 // Hydrangeas as the florist forces them for a show in spring: the blue of a washed shirt, green in the youngest.
 powder:[C(.31,.44,.80),C(.52,.63,.90)],
 // Button chrysanthemums that stay green.
 lime:[C(.40,.60,.05),C(.62,.74,.17)]}
export type Colour=keyof typeof petals
type Tall='cypress'|'olive'|'bay'|'cone'|'spruce'|'cloud'|'palm'|'birch'|'bamboo'|'plume'|'lime'|'citrus'|'holly'|'banana'|'grasstree'|'privet'|'trained'|'globe'|'topiary'|'cherry'|'podocarp'|'ginger'|'ficus'|'pillar'|'juniper'|'screw'|'pompons'
type Bloom='cyclamen'|'petunia'|'daisy'|'geranium'|'mum'|'hydrangea'|'lavender'|'salvia'|'heather'|'rose'|'azalea'|'dahlia'|'cornflower'|'edelweiss'|'gentian'|'thrift'|'lantana'|'hibiscus'
type Shrub=Bloom|'laurel'|'oleander'|'bougainvillea'|'agapanthus'|'paws'|'grass'|'ball'|'ti'
type Filler='fern'|'hosta'|'sedge'|'ivy'|'thistle'|'agave'|'santolina'|'croton'|'strap'|'moss'|'cushion'
type Pot='box'|'stone'|'clay'|'basket'|'sack'|'cask'|'zinc'|'glaze'|'crate'|'plaster'|'bed'|'bank'|'pail'|'staves'|'wicker'|'terracotta'|'tub'|'grower'|'cube'|'tray'|'flat'|'cushion'|'fir'|'pan'|'saucer'|'rattan'|'nursery'|'attic'|'canes'|'marte'|'none'|'slats'
export type Florist={tall:Tall,shrub:Shrub,mass:Bloom,low:Bloom,filler:Filler,pot:Pot,paint:number,colours:[Colour]|[Colour,Colour],greens:[number,number],
 // How much of it is in flower, 1 where nothing is said.
 bloom?:number
 // Bushes and high pots are leaf and grass alone.
 green?:true}
const row=(tall:Tall,shrub:Shrub,mass:Bloom,low:Bloom,filler:Filler,pot:Pot,paint:number,colours:Florist['colours'],dark=.80,light=1.2):Florist=>({tall,shrub,mass,low,filler,pot,paint,colours,greens:[dark,light]})
// In the order of `stops`. The shrub and the box wear the first colour, what is low the second.
export const florists:Florist[]=[
 row('privet','laurel','mum','mum','cushion','grower',0x2f5a44,['white'],.62,.92),                    // Athens: dark evergreen shrubs in the tub they were bought in, white chrysanthemums only at the fence of the day
 row('birch','laurel','daisy','mum','fern','basket',0x54402e,['yellow','white'],.80,1.14),          // Aachen: loose and yellow, as from a meadow, in the dark baskets of the market
 row('spruce','geranium','geranium','petunia','sedge','cask',0x7d5636,['red','white'],.84,1.12),    // Calgary: spruce from the foothills, geraniums as on every porch, half a whisky cask
 row('holly','hydrangea','hydrangea','daisy','fern','stone',0xa8a294,['blue','white'],.78,1.1),     // Dublin: acid soil and rain, so hydrangeas are blue and ferns grow in the troughs
 row('cone','laurel','mum','mum','sedge','clay',0xb5663e,['white','yellow'],.78,1.14),            // Rome: low heads of white and yellow in tubs of clay, cones of clipped laurel between them, as the show has them every May
 row('cypress','hydrangea','cyclamen','cyclamen','fern','box',0x18291f,['white'],.76,1.18),        // Paris: white and green under an iron roof that is green already
 row('topiary','rose','rose','hydrangea','ivy','tub',0xf4f4f0,['crimson','white'],.96,1.34),        // Monaco: dark red roses and white hydrangeas in tall white tubs, box trees cut to a ball or a screw
 row('palm','bougainvillea','petunia','petunia','agave','plaster',0xcdb890,['white'],.64,.90),      // Doha: date palms and white only, it glows under the lamps
 row('spruce','laurel','cyclamen','heather','ivy','crate',0x94744c,['red','white'],.80,1.05),       // Geneva: December, so fir, ivy and what flowers in the cold
 row('bay','rose','rose','lavender','hosta','zinc',0x6f767b,['pink','lilac'],.80,1.16),             // London: an English border, clipped bays from a door in Chelsea, lead
 row('lime','laurel','daisy','salvia','sedge','sack',0xa08b66,['white','violet'],.84,1.18),         // Hickstead: what grows in a Sussex meadow, roots still in sacking
 row('cone','hydrangea','hydrangea','lavender','fern','bed',0x6d5a40,['white','lilac'],.86,1.22),   // Versailles: no pot anywhere. Heavy heads of green-white hydrangea, ferns, small cones of yew and lavender grow out of the sand itself, as in the summer of 2024
 row('cypress','petunia','geranium','geranium','fern','pail',0xf3f2ee,['pink','red'],.88,1.22),        // Chantilly: large white tubs of plastic from the hire firm, in every one a single thing: pink petunias, red geraniums, a ball of box or a young thuja
 row('bamboo','hydrangea','hydrangea','petunia','strap','staves',0xc48a4a,['pink','white'],.84,1.16), // La Baule: tubs of fresh orange-brown board, in them flax, pampas, hydrangeas and what the town's own gardeners have in June
 row('holly','azalea','azalea','heather','fern','clay',0x7b4031,['violet','pink'],.76,1.08),        // Hamburg: rhododendrons from the nurseries down the road
 row('birch','laurel','daisy','cornflower','sedge','stone',0xb4afa6,['white','blue'],.86,1.2),      // Stockholm: midsummer, birch and what is picked for a wreath
 row('spruce','heather','gentian','edelweiss','fern','crate',0xa5835a,['violet','white'],.82,1.12), // St. Gallen: carried down from the alp
 row('globe','ball','petunia','petunia','sedge','box',0x1d2022,['violet','white'],.84,1.2),        // Rotterdam: black boxes in every size, balls of box on stems, bamboo and grasses, violet petunias in low trays
 row('topiary','rose','geranium','petunia','ivy','box',0x1f2123,['red','white'],.86,1.16),        // Falsterbo: roses on a stem, geraniums and white petunias in black cubes, balls of box
 row('cypress','laurel','hydrangea','mum','fern','glaze',0x2b2e2c,['white','yellow'],.84,1.18),      // Wellington: big ferns that never see frost, small junipers, white hydrangeas and yellow chrysanthemums in black pots
 row('holly','hydrangea','geranium','geranium','fern','glaze',0x23272b,['blue','pink'],.84,1.20),         // Miami Beach: round pots of sword fern, and between them blue hydrangeas and pink geraniums, as the tour buys them in April
 row('cypress','hydrangea','mum','mum','fern','glaze',0x2a2d2b,['rose','yellow'],.80,1.14),              // New York: pots of chrysanthemums in magenta and yellow, small cones and ferns, as the tour buys them in September
 row('cypress','geranium','mum','mum','fern','crate',0x3a322b,['yellow','red'],.84,1.16),            // Mexico City: small cypresses, sword fern, sunflower yellow and red begonias in crates, as on the tour's fences in April
 row('palm','ti','hibiscus','lantana','fern','glaze',0x1f2122,['red','rose'],.86,1.24),                    // Rio: areca palms, red ti and sword fern in the black pots of the nursery, as they stand at every fence of the club
 row('privet','oleander','petunia','petunia','cushion','none',0x3a2c20,['white','magenta'],.62,.82),   // Shanghai: no pot to be seen. Low green cushions heaped together, white or purple on them, a dark shrub behind
 row('cypress','laurel','geranium','petunia','hosta','plaster',0xe9e8e2,['red','violet'],.74,1.06), // Tokyo: young conifers, red and violet in white plastic troughs, as in August 2021
 row('trained','geranium','petunia','geranium','fern','slats',0xeceae2,['red','violet'],.56,.80),       // Sydney: a dark climber trained on a cone, white boxes of pales with whatever was in flower at the nursery
 row('palm','laurel','petunia','mum','cushion','grower',0x6d7274,['white','rose'],.86,1.02),              // AlUla: what stands at the fences near Riyadh: a palm no higher than a wing, white and rose petunias, all in the grey plastic pot from the nursery
 row('screw','hydrangea','hydrangea','hydrangea','ivy','terracotta',0xb8653f,['white'],.96,1.26), // Saint-Tropez: white flowers in the plain red bowls of Biot, cypress cut to a screw
 row('cone','laurel','daisy','geranium','ivy','cube',0xf4f4f1,['white','red'],.94,1.30), // Cascais: laurel clipped to cones and privet to pillars in white pots, white drums of small white and red flowers, lavender in violet pails on black crates, now and then a slate cube with a small shrub
 row('bamboo','rose','geranium','petunia','fern','box',0xf4f4f1,['red','pink'],.84,1.18),        // Vejer: white boxes with whatever the market in Conil had, roses and geraniums mostly, bamboo behind them
 row('bay','hydrangea','geranium','mum','fern','tray',0x1c5a3a,['crimson','yellow'],.84,1.20)          // Barcelona: long green trays, each heaped with one thing: red geraniums, yellow chrysanthemums, white or lilac hydrangeas; laurel behind them
]
// A Grand Prix of today is dressed fence by fence. The nursery sends two or three loads, and what goes with a blue
// board does not go with a red one. Read off photographs of the six grass shows: at Aachen trays of one
// flower pushed together, at Calgary domes of chrysanthemums, at St. Gallen bowls of concrete, at Hickstead young firs. The number of the fence says which load it gets.
const load=(bloom:number,...a:Parameters<typeof row>):Florist=>({...row(...a),bloom})
export const loads:Record<number,readonly Florist[]>={
 // Markopoulo, 2019 to 2023: young laurels as they came from the nursery, taller and lower ones pushed together, no flower at most fences. At the brown fences they stand in baskets.
 0:[load(1,'bay','laurel','mum','mum','sedge','attic',0x86684a,['pink','white'],.62,.98),load(1,'bay','laurel','mum','mum','sedge','attic',0x775c43,['white','pink'],.62,.98)],
 // Rome: marguerites, white in one pan and yellow in the next, clipped laurel and a small olive. Nothing else stands at a fence there.
 4:[load(1,'olive','daisy','daisy','daisy','sedge','wicker',0xa9774a,['white','yellow'],.80,1.16),load(1,'globe','daisy','daisy','daisy','sedge','wicker',0x9f6f45,['yellow','white'],.80,1.16),load(1,'olive','mum','mum','daisy','sedge','wicker',0xb07f52,['yellow','yellow'],.80,1.16)],
 // Versailles, 2024: banks without a pot. Bright sword fern all round, lime-white heads of panicle hydrangea over it, a ball of box or two, and in each bank one thing in colour.
 11:[load(1,'globe','hydrangea','hydrangea','mum','fern','bank',0x6d5a40,['white','yellow'],.86,1.22),load(1,'globe','hydrangea','hydrangea','thrift','fern','bank',0x6d5a40,['white','pink'],.86,1.22),load(1,'globe','hydrangea','hydrangea','lavender','fern','bank',0x6d5a40,['white','blue'],.86,1.22)],
 1:[load(1,'topiary','laurel','mum','mum','sedge','flat',0x141a16,['yellow','yellow'],.80,1.36),load(1,'topiary','laurel','mum','mum','sedge','flat',0x141a16,['yellow','yellow'],.80,1.36),load(1,'topiary','laurel','geranium','petunia','hosta','flat',0x141a16,['white','white'],.80,1.14),load(1,'topiary','laurel','mum','mum','sedge','flat',0x141a16,['orange','yellow'],.80,1.36),load(1,'topiary','laurel','mum','mum','sedge','flat',0x141a16,['yellow','yellow'],.80,1.36),load(1,'topiary','laurel','geranium','geranium','sedge','flat',0x141a16,['red','orange'],.80,1.36)],
 2:[load(1,'spruce','geranium','mum','mum','sedge','cushion',0x1d2320,['yellow','orange'],.84,1.12),load(1,'spruce','geranium','mum','mum','sedge','cushion',0x1d2320,['yellow','yellow'],.84,1.12),load(1,'spruce','geranium','mum','mum','sedge','cushion',0x1d2320,['orange','wine'],.84,1.12)],
 3:[load(1,'holly','geranium','geranium','petunia','fern','pan',0xa85a38,['red','white'],.78,1.10),load(1,'cone','laurel','petunia','daisy','fern','pan',0xa85a38,['rose','white'],.78,1.10),load(1,'holly','laurel','mum','daisy','hosta','pan',0xa85a38,['white','violet'],.78,1.10)],
 // Monaco, from the photographs of the evening of the final: white hydrangeas, red geraniums and dark roses in white tubs as high as a knee, box cut to a ball or a screw,
 // and at one fence in three red ginger, long glossy leaves with a scarlet cone on every stalk.
 6:[load(1,'topiary','geranium','geranium','hydrangea','fern','tub',0xf4f4f0,['red','white'],.90,1.26),load(1,'ginger','hydrangea','hydrangea','hydrangea','fern','tub',0xf4f4f0,['white','white'],.90,1.26),load(1,'topiary','rose','rose','hydrangea','ivy','tub',0xf4f4f0,['crimson','white'],.96,1.34)],
 10:[load(1,'spruce','laurel','daisy','daisy','sedge','fir',0xa08b66,['white'],1.0,1.36),load(1,'spruce','laurel','salvia','lavender','fern','fir',0x937d58,['violet','lilac'],1.0,1.36)],
 13:[load(.62,'juniper','hydrangea','hydrangea','petunia','strap','staves',0xc48a4a,['pink','white'],.84,1.16),load(.50,'bay','hydrangea','hydrangea','mum','strap','staves',0xc48a4a,['violet','white'],.92,1.30),load(.45,'bamboo','laurel','mum','petunia','strap','staves',0xc48a4a,['yellow','white'],.84,1.16)],
 // Chantilly: what stands in the tubs changes from one fence to the next: a loose young laurel or photinia, never a clipped cone.
 12:[load(1,'bay','petunia','geranium','geranium','moss','pail',0xffffff,['pink','red'],.88,1.22),load(1,'holly','petunia','geranium','geranium','moss','pail',0xffffff,['red','pink'],.84,1.18),load(1,'bay','petunia','geranium','geranium','moss','pail',0xffffff,['white','red'],.88,1.22)],
 14:[load(1,'bay','laurel','geranium','petunia','fern','rattan',0xc4b69c,['red','white'],.80,1.14),load(1,'bay','laurel','hydrangea','petunia','fern','rattan',0xc4b69c,['blue','white'],.80,1.14),load(1,'bay','laurel','geranium','petunia','fern','rattan',0xd0c4ac,['pink','white'],.80,1.14)],
 17:[load(.40,'globe','ball','petunia','petunia','sedge','box',0x1d2022,['violet','white'],.84,1.18),load(.26,'bamboo','grass','petunia','petunia','sedge','box',0x1d2022,['violet','violet'],.86,1.20),load(.34,'globe','grass','salvia','petunia','sedge','box',0x23262a,['violet','white'],.86,1.18),load(.45,'bamboo','grass','petunia','petunia','sedge','box',0x1d2022,['white','violet'],.88,1.22)].map(q=>({...q,green:true as const})),
 16:[load(1,'bay','laurel','mum','mum','hosta','saucer',0xdedcd2,['white','wine'],.82,1.14),load(1,'olive','laurel','mum','mum','sedge','saucer',0xdedcd2,['wine','white'],.82,1.14),load(1,'bay','laurel','mum','mum','ivy','saucer',0xdedcd2,['white','white'],.82,1.14)],
 19:[load(1,'palm','geranium','geranium','azalea','fern','nursery',0x8a7d72,['wine','rose'],.92,1.26),load(1,'cypress','hydrangea','hydrangea','geranium','fern','nursery',0x8a7d72,['white','wine'],.92,1.26),load(1,'palm','hydrangea','petunia','petunia','fern','nursery',0x8a7d72,['lilac','lilac'],.92,1.26),load(1,'citrus','geranium','mum','mum','fern','nursery',0x8a7d72,['orange','yellow'],.92,1.26)],
 20:[load(1,'palm','hydrangea','hydrangea','geranium','fern','nursery',0x868c8c,['powder','pink'],.90,1.20),load(.8,'palm','hydrangea','hydrangea','mum','fern','nursery',0x868c8c,['lilac','white'],.90,1.20),load(.8,'palm','hydrangea','hydrangea','hydrangea','fern','nursery',0x868c8c,['pink','white'],.90,1.20)],
 21:[load(1,'plume','hydrangea','hydrangea','hydrangea','fern','nursery',0xdfe0dc,['powder','white'],.9,1.22),load(.9,'cypress','hydrangea','hydrangea','hydrangea','fern','nursery',0xdfe0dc,['white','powder'],.86,1.16),load(.8,'plume','hydrangea','hydrangea','mum','fern','nursery',0xdfe0dc,['lilac','yellow'],.86,1.2),load(.8,'cypress','mum','mum','mum','fern','nursery',0xdfe0dc,['orange','rose'],.84,1.14)],
 // Campo Marte, 2023 to 2026: sunflowers with croton at one fence, red begonias before dark camellias at the next, orange ones over blue
 // grass, blue hydrangeas with a cypress cut to a screw, violet azaleas under a philodendron. All of it in brown cartons behind a hem of fern.
 22:[load(1,'olive','mum','mum','mum','fern','marte',0x8a6a4a,['yellow','orange'],.86,1.16),load(1,'bay','rose','rose','rose','fern','marte',0x8a6a4a,['crimson','red'],.86,1.16),load(1,'screw','azalea','azalea','azalea','fern','marte',0x8a6a4a,['orange','red'],.86,1.16),
  load(1,'screw','hydrangea','hydrangea','hydrangea','fern','marte',0x8a6a4a,['powder','blue'],.86,1.16),load(1,'juniper','azalea','azalea','azalea','fern','marte',0x8a6a4a,['lilac','magenta'],.86,1.16),load(1,'olive','azalea','azalea','azalea','fern','marte',0x8a6a4a,['red','apricot'],.86,1.16)],
 // Tokyo, August 2021: no two fences alike. Conifers with red and violet in white troughs at one, at the next cherry in blossom over broad
 // grass, then a pine cut into clouds with moss at its foot and yellow and red heads, then bamboo with lavender and blue.
 25:[load(1,'cypress','laurel','geranium','petunia','hosta','plaster',0xe9e8e2,['red','violet'],.74,1.06),load(1,'cherry','grass','azalea','petunia','strap','none',0x3a2c20,['pink','white'],.62,.92),load(1,'cloud','laurel','mum','geranium','moss','plaster',0xe9e8e2,['yellow','red'],.62,.92),load(1,'bamboo','grass','lavender','cornflower','sedge','plaster',0xe9e8e2,['violet','blue'],.74,1.04)],
 // Shanghai, 2024 and 2025: a loose glossy shrub with violet petunias at its foot at one fence, at the red house ferns and red ti in the dark
 // pots of the nursery, by the blue boards white boxes with white petunias and black pots with pale blue hydrangeas, at the white wings small brown pots.
 24:[load(1,'bay','laurel','petunia','petunia','fern','none',0x3a2c20,['violet','violet'],.72,1.04),load(1,'privet','ti','petunia','petunia','fern','grower',0x33383d,['white','white'],.84,1.20),load(1,'bay','hydrangea','hydrangea','petunia','fern','nursery',0xe9e8e3,['powder','white'],.86,1.18),load(1,'cypress','petunia','petunia','petunia','fern','grower',0x7e3b2a,['white','white'],.76,1.10)],
 23:[load(1,'palm','ti','mum','mum','fern','canes',0x7d4a32,['wine','rose'],.92,1.30),load(1,'palm','ti','mum','mum','fern','canes',0x7d4a32,['yellow','orange'],.92,1.30),load(1,'palm','ti','mum','mum','fern','canes',0x7d4a32,['rose','white'],.92,1.30)],
 // Saint-Tropez, the finals of 2022 and 2024 (0110, 0111): low bowls of red clay, white flowers that hang over the rim at one fence, lavender
 // among long grass at the next, and at one in three a cypress cut to a screw or to pompons with white hydrangeas at its foot. No ball on a stem.
 28:[load(1,'bay','geranium','geranium','geranium','fern','terracotta',0xb0603c,['white','white'],.84,1.16),load(1,'screw','hydrangea','hydrangea','hydrangea','fern','terracotta',0xb0603c,['white','white'],.84,1.16),load(1,'bay','lavender','lavender','lavender','sedge','terracotta',0xa85a38,['haze','white'],.84,1.16),load(1,'pompons','hydrangea','hydrangea','geranium','fern','terracotta',0xb0603c,['white','white'],.84,1.16)],
 // Cascais at night (0019, 0023, 0378): pillars of privet in white cubes, white drums with red and white flowers, laurel and lavender in
 // black crates.
 29:[load(1,'pillar','laurel','daisy','geranium','ivy','cube',0xf4f4f1,['white','red'],.94,1.30),load(.9,'pillar','laurel','geranium','daisy','ivy','tub',0xf2f2ee,['red','white'],.94,1.30),load(.9,'bay','laurel','lavender','daisy','sedge','crate',0x202224,['violet','white'],.90,1.24)],
 // Falsterbo, from the Nations Cup and the Grand Prix of the last summers: one colour to a fence, never both in one box.
 18:[load(1,'topiary','rose','rose','rose','fern','box',0x1f2123,['red','red'],.86,1.16),load(1,'topiary','rose','rose','rose','fern','box',0x1f2123,['white','white'],.86,1.16),load(1,'topiary','rose','rose','rose','fern','box',0x1f2123,['red','white'],.86,1.16)],
 // Vejer, spring: weeping figs in red clay (0182), long white boxes with laurel over whatever flowered at the market (0304), brown pots with
 // small white flowers under a shrub nobody cut (0174).
 30:[load(1,'ficus','laurel','geranium','petunia','fern','terracotta',0xe3bca8,['red','white'],.66,.98),load(.8,'ficus','laurel','petunia','geranium','ivy','box',0xf0efe9,['pink','yellow'],.70,1.02),load(.7,'ficus','rose','daisy','petunia','sedge','terracotta',0xd2a48c,['white','rose'],.66,1.0)],
}
// What the lorry of the florists brings besides, for a bed that is no fence: black pots straight from the nursery.
// Chantilly, on three photographs of the pool: panicle hydrangeas and purple loosestrife, white agapanthus over orange, grey olive leaf and straps, red and pink before wine-red leaf.
const lorry:Record<number,readonly Florist[]>={12:[
 load(1,'lime','hydrangea','hydrangea','salvia','strap','grower',0x17181a,['white','violet'],.86,1.2),
 load(1,'olive','agapanthus','salvia','dahlia','santolina','grower',0x17181a,['white','orange'],.86,1.2),
 load(1,'privet','ti','hydrangea','geranium','sedge','grower',0x17181a,['pink','red'],.86,1.2)]}
export const loadsOf=(site:number):readonly Florist[]=>loads[site]??[florists[site]??florists[0]]
// ---- pots ----
const soil=M('soil',undefined,{wear:0}),mulch=M('soil',0x9c7c62,{size:.45,rough:1,wear:0}),sunk=.025
// Sets the pot down and says how high the earth in it lies. It stands in the ground, not on it.
function vessel(k:Craft,pot:Pot,paint:number,shape:Shape){
 const [r,h,long]=sizes[shape],r_=k.r,slack=pot==='clay'||pot==='glaze'||pot==='sack'||pot==='basket',top=h-.03
 // Heaped earth with the root ball in it.
 if(pot==='none'){k.turn(soil,[[r*1.3,-sunk],[r*1.05,.03],[r*.5,.055],[0,.06]],0,0,0,{n:12,s:long?[long/r*.92,1,1.1]:[1,1,1]});return .04}
 // The green or black plastic tub from the nursery.
 if(pot==='grower'){k.turn(painted(paint,{rough:.6,wear:.25}),[[.78,0],[.94,.86],[1.01,.88],[1.01,1],[.92,1],[.90,.86]].map(([a,b]):P2=>[a*r,b*(h+sunk)-sunk]),0,0,0,{n:14,s:long?[long/r*.98,1,1.02]:[1,1,1]});k.turn(soil,[[r*.92,0],[0,.012]],0,top-.02,0,{n:10,s:long?[long/r*.98,1,1.02]:[1,1,1]});return top}
 // Pales nailed upright round a box as high as a knee, whitewashed. What is small has the black plastic pot it was bought in.
 if(pot==='slats'){
  if(shape==='tray'||shape==='round'||shape==='small'){k.turn(M('rust',0x1d1d1c,{rough:.7,wear:.1}),[[.72,0],[.95,.86],[1.02,.88],[1.02,1],[.90,1],[.88,.86]].map(([a,b]):P2=>[a*r,b*(h+sunk)-sunk]),0,0,0,{n:14,s:long?[long/r*.98,1,1.02]:[1,1,1]});return top}
  const H=shape==='deep'?.30:.50,w=long?long*.98:r*1.8,d=r*1.95,m=painted(paint,{rough:.7,wear:.55}),n=k.low?1:round(w/.085),e=k.low?1:round(d/.085);for(const s of [-1,1]){for(let i=0;i<n;i++)k.box(m,-w/2+w*(i+.5)/n,H/2-.004+.006*r_(),s*d/2,w/n-(k.low?0:.018),H,.016,{b:.002,rz:.012*(r_()-.5)});for(let i=0;i<e;i++)k.box(m,s*w/2,H/2-.004+.006*r_(),-d/2+d*(i+.5)/e,.016,H,d/e-(k.low?0:.018),{b:.002})}
  k.box(painted(0x4b463d),0,H*.45,0,w-.03,H*.8,d-.03,{b:0});k.box(soil,0,H-.05,0,w-.03,.02,d-.03,{b:0});return H-.05}
 const turned=(m:Mat,p:readonly P2[],n=20)=>k.turn(m,p.map(([a,b]):P2=>[a*r,b*(h+sunk)-sunk]),0,0,0,{n,s:long?[long/r*.98,1,1.02]:[1,1,1]})
 // The four boards, corner posts and a rail on top; `t` is how thick they are.
 const boards=(m:Mat,t:number,o:{rows?:number,post?:Mat,cap?:boolean,flare?:number}={})=>{
  const w=long?long*2:r*1.86,d=long?r*1.86:r*1.86,rows=k.low?1:o.rows??1,p=(h+sunk)/rows
  for(let i=0;i<rows;i++){const y=-sunk+p*(i+.5),e=1+(o.flare??0)*((i+.5)/rows-1);for(const s of [-1,1]){k.box(m,0,y,s*(d*e-t)/2,w*e,p-(rows>1?.006:0),t,{rz:rows>1?.006*(r_()-.5):0});k.box(m,s*(w*e-t)/2,y,0,t,p-(rows>1?.006:0),d*e-2*t)}}
  if(o.post)for(const s of [-1,1])for(const q of [-1,1])k.box(o.post,s*(w/2-.012),(h-sunk)/2+.006,q*(d/2-.012),.045,h+sunk+.02,.045)
  if(o.cap)for(const s of [-1,1]){k.box(m,0,h+.004,s*(d/2-.016),w+.03,.022,.05);k.box(m,s*(w/2-.016),h+.004,0,.05,.022,d-.06)}
  k.box(soil,0,top-.01,0,w-2*t,.02,d-2*t,{b:0})
  return {w,d}
 }
 // Planted in the ground, with bark over the roots.
 if(pot==='bed'){k.turn(mulch,[[r*1.45,-sunk],[r*1.25,.018],[r*.7,.040],[0,.045]],0,0,0,{n:k.low?8:14,s:long?[long/r*.95,1,1]:[1,1,1]});return .03}
 if(pot==='pail'){const m=plastic(paint),R=1.22;k.turn(m,([[.70,-sunk],[.72,.02],[.92,h*1.30-.075],[1.0,h*1.30-.07],[1.03,h*1.30-.02],[1.02,h*1.30],[.95,h*1.30],[.92,h*1.30-.06]] as P2[]).map(([a,b]):P2=>[a*r*R,b]),0,0,0,{n:k.low?10:24});k.turn(soil,[[r*R*.93,0],[0,.02]],0,h*1.30-.05,0,{n:12});return h*1.30-.04}
 // Woven, wider than high, the rim rolled over.
 // Rome: a wide plastic bowl, and jute from the roll pinned round it.
 if(pot==='wicker'&&!long){const m=M('canvas',paint,{rough:.96,wear:.55,size:.045}),R=shape==='deep'?1.35:1.62,H=shape==='deep'?h*.95:.31;k.turn(m,([[.76,-sunk],[.80,.02],[.97,H-.05],[1.04,H-.045],[1.06,H-.015],[1.03,H],[.95,H],[.92,H-.05]] as P2[]).map(([a,b]):P2=>[a*r*R,b]),0,0,0,{n:k.low?10:24});k.turn(soil,[[r*R*.93,0],[0,.02]],0,H-.05,0,{n:12});return H-.04}
 // The pot of every garden in the south: thrown, with a thick lip, pale with lime where the water stood.
 if(pot==='terracotta'){const m=M('clay',paint,{rough:.86,wear:.35}),p:P2[]=[[.60,0],[.63,.015],[.74,.35],[.86,.70],[.90,.80],[1.0,.81],[1.04,.86],[1.04,.97],[1.0,1],[.92,1],[.86,.88]];if(shape==='long')for(const s of [-1,0,1])k.in(s*long*.68,0,0,()=>k.turn(m,p.map(([a,b]):P2=>[a*r*.92,b*(h+sunk)*.86-sunk]),0,0,0,{n:18}));else k.turn(m,p.map(([a,b]):P2=>[a*r*1.08,b*(h+sunk)-sunk]),0,0,0,{n:k.low?14:32,s:[long?1.25:1,1,1]});k.turn(mulch,[[r*.9,0],[r*.5,.012],[0,.02]],0,top-.012,0,{n:12,s:long?[long/r*.95,1,1]:[1,1,1]});return top}
 // A tall tub of white plastic, narrower at the foot, with a rolled rim, as they come by the pallet.
 if(pot==='tub'){const m=M('glaze',paint,{rough:.42,wear:.10}),p:P2[]=[[.66,0],[.68,.02],[.90,.88],[1.0,.89],[1.02,.93],[1.0,1],[.93,1],[.90,.86]];if(shape==='long')for(const s of [-1,0,1])k.in(s*long*.68,0,0,()=>k.turn(m,p.map(([a,b]):P2=>[a*r*.92,b*(h+sunk)-sunk]),0,0,0,{n:18}));else k.turn(m,p.map(([a,b]):P2=>[a*r,b*(h+sunk)-sunk]),0,0,0,{n:k.low?14:32,s:[long?1.25:1,1,1]});k.turn(mulch,[[r*.9,0],[r*.5,.012],[0,.02]],0,top-.012,0,{n:12,s:long?[long/r*.95,1,1]:[1,1,1]});return top}
 // White cubes of coated sheet with a folded rim. What is low stands in a wide bowl on a plinth of the same white.
 if(pot==='cube'){
  const m=painted(paint,{rough:.40,wear:.08})
  if(shape==='deep'){const w=r*2.05,q=h+.06;k.box(m,0,(q-sunk)/2,0,w,q+sunk,w,{b:.010});k.box(m,0,q+.004,0,w+.012,.016,w+.012,{b:.004});k.box(mulch,0,q+.013,0,w-.05,.006,w-.05,{b:0});return q}
  const R=r*1.62;k.box(m,0,(.15-sunk)/2,0,R*2.02,.15+sunk,R*1.5,{b:.008});k.turn(m,[[.10,.15],[.13,.165],[R*.62,.20],[R*.90,.27],[R,.335],[R*.99,.35],[R*.93,.35],[R*.86,.30]],0,0,0,{n:26});k.turn(mulch,[[R*.90,0],[R*.5,.012],[0,.022]],0,.31,0,{n:14});return .315
 }
 if(pot==='box'){const m=painted(paint,{rough:.42,wear:.03}),{w,d}=boards(m,.022,{rows:long?2:3,post:m,cap:true});if(!k.low)for(const s of [-1,1])k.box(iron(0x2a2a28,{wear:.1}),s*(w/2+.002),h*.55,0,.006,.022,d*.42);return top}
 if(pot==='crate'){boards(M('wood',paint,{rough:.85,wear:.6}),.018,{rows:shape==='tray'?1:3});return top}
 if(pot==='stone'&&(long||shape==='deep')){const m=M('stone',paint,{wear:.6,rough:.92}),{w,d}=boards(m,.055,{flare:long?.04:.10});if(!k.low&&long)k.box(M('moss',0x66763a),w*.22,.035,d/2-.004,w*.34,.05,.014);return top}
 if(pot==='plaster'&&(long||shape==='deep')){boards(M('plaster',paint,{wear:.45,rough:.86}),.035,{flare:.10});return top}
 if(pot==='zinc'&&(long||shape==='deep')){const m=M('zinc',paint,{rough:.5,metal:.6,wear:.7}),{w,d}=boards(m,.010,{flare:.10});for(const s of [-1,1]){k.rod(m,[-w/2,h,s*d/2],[w/2,h,s*d/2],.011,.011,6);k.rod(m,[s*w/2,h,-d/2],[s*w/2,h,d/2],.011,.011,6)}return top}
 // Boards on end round an oval, sawn off level, no hoop to be seen; the sun has turned some of them.
 if(pot==='staves'){
  const n=k.low?9:long?26:18,R=1.12,H=h*(long?1.18:1.05),X=(a:number,q=1)=>q*(long||r*R)*Math.sign(cos(a))*abs(cos(a))**(long?.72:1),Z=(a:number,q=1)=>q*r*(long?1.18:R)*sin(a)
  for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n,x0=X(a),z0=Z(a),x1=X(b),z1=Z(b),f=.80+.36*r_(),m=M('wood',tone.set(paint).multiplyScalar(f).getHex(),{rough:.66,wear:.18});k.box(m,(x0+x1)/2,(H-sunk)/2,(z0+z1)/2,hypot(x1-x0,z1-z0)-.004,H+sunk,.024,{ry:-Math.atan2(z1-z0,x1-x0),b:.003})}
  k.turn(soil,[[1,0],[0,.02]],0,H-.05,0,{n:k.low?9:18,s:[(long||r*R)*.96,1,r*(long?1.18:R)*.95]});return H-.04
 }
 if(pot==='cask'){
  const m=M('oak',paint,{rough:.74,wear:.5}),hoop=iron(0x37322d,{wear:.7})
  if(long){boards(m,.028,{rows:2,flare:.06});for(const s of [-.62,.62])k.box(hoop,s*long,h*.45,0,.028,h*.92,r*1.86+.008);return top}
  turned(m,[[.88,0],[.98,.35],[1.04,.72],[1.02,1],[.92,1],[.91,.86]]);for(const [y,q] of [[.18,.945],[.78,1.045]])turned(hoop,[[q+.012,y-.04],[q+.022,y+.04]]);k.turn(soil,[[r*.93,0],[0,.012]],0,top-.02,0,{n:12});return top
 }
 const m=pot==='clay'||pot==='pan'?M('clay',paint,{wear:.55,rough:.86}):pot==='glaze'?M('glaze',paint,{rough:.16,wear:.12}):pot==='basket'?M('wicker',paint,{rough:.86,wear:.35}):pot==='sack'?M('canvas',paint,{rough:.95,wear:.5,size:.05}):pot==='zinc'?M('zinc',paint,{rough:.5,metal:.6,wear:.7}):pot==='stone'?M('stone',paint,{wear:.6,rough:.92}):M('plaster',paint,{wear:.45,rough:.86})
 // Sacking is tied round the ball of roots and stands in folds.
 if(pot==='sack')k.skin(m,k.low?9:26,5,(u,v)=>{const a=-u*2*PI,f=1+(.030+.045*v)*sin(a*7+sin(a*3))*(v>.75?1.5:.8),q=r*(.90+.20*sin(PI*min(1,.15+v*.8))-.12*(v>.8?1:0)+.10*(v>.95?1:0))*f;return [q*cos(a)*(long?long/r:1),-sunk+(h+sunk+.02)*v,q*sin(a)]},{t:.004,scale:[r*6,h]})
 else turned(m,pot==='basket'?[[.80,0],[.88,.10],[1.0,.60],[1.02,.92],[1.07,.95],[1.05,1.0],[.95,1.0],[.92,.86]]:pot==='glaze'?[[.66,0],[.70,.03],[.96,.45],[1.0,.66],[.90,.88],[.99,.95],[1.0,1],[.88,1],[.86,.86]]:[[.70,0],[.72,.03],[.90,.76],[1.03,.78],[1.06,.90],[1.05,1],[.93,1],[.90,.88]],slack?22:20)
 k.turn(mulch,[[r*.93,0],[r*.5,.012],[0,.022]],0,top-.012,0,{n:12,s:long?[long/r*.97,1,1]:[1,1,1]})
 return top
}
// ---- plants ----
const stalk=M('glaze',0x5d7a3c,{rough:.65,wear:0})
const green=[C(.96,.90,.76),C(.74,.76,.72),C(.56,.64,.66)],tone=new T.Color(),bud=C(.62,.74,.36),over=C(.62,.54,.36)
// How each flower grows: its picture, whether it stands on a stalk or looks out of the leaves, how large,
// how many to a square metre, and the leaf under it with its size.
// `head`: its flowers stand one by one, this wide from the middle, `n` of them to a square metre and up to `rise` above the leaves.
type Habit={f:Sprig,up?:number,head?:number,rise?:number,s:number,n:number,leaf:Sprig,ls:number,ln?:number,stand?:boolean,full?:boolean,hang?:boolean,tint?:T.Color}
const habits:Record<Exclude<Bloom,'hydrangea'>,Habit>={
 cyclamen:{f:'cyclamen',up:.25,s:.21,n:120,leaf:'ivy',ls:.13,ln:230,tint:C(.82,.92,.98)},petunia:{f:'petunias',s:.135,n:190,leaf:'broad',ls:.13},daisy:{f:'daisies',up:.25,s:.24,n:100,leaf:'feather',ls:.19,ln:170},
 geranium:{f:'geraniums',s:.165,n:104,head:.043,rise:.040,leaf:'geranium',ls:.145,ln:230,tint:C(.78,.84,.66)},mum:{f:'marigolds',s:.135,n:215,head:.034,rise:.012,leaf:'feather',ls:.115,ln:190},lavender:{f:'lavenders',up:.33,s:.25,n:105,leaf:'lavender',ls:.20,ln:130,stand:true,tint:C(1.2,1.18,1.2)},
 salvia:{f:'salvia',up:.36,s:.28,n:80,leaf:'broad',ls:.12,ln:120},heather:{f:'heather',up:.24,s:.22,n:125,leaf:'fir',ls:.16,ln:80},rose:{f:'roses',s:.165,n:88,head:.043,rise:.055,leaf:'rose',ls:.19,ln:140},azalea:{f:'rhodos',s:.17,n:74,head:.052,rise:.02,leaf:'rhodo',ls:.16,ln:170},
 dahlia:{f:'dahlias',s:.175,n:50,head:.050,rise:.08,leaf:'rose',ls:.16,ln:200},cornflower:{f:'cornflowers',up:.30,s:.25,n:105,leaf:'lavender',ls:.18,ln:140,stand:true,tint:C(1.0,1.15,.95)},edelweiss:{f:'edelweiss',s:.14,n:190,leaf:'lavender',ls:.14,ln:150,stand:true},
 gentian:{f:'gentians',s:.14,n:230,leaf:'box',ls:.13},thrift:{f:'thrift',up:.21,s:.20,n:120,leaf:'grass',ls:.15,ln:130,stand:true},lantana:{f:'lantana',s:.15,n:170,leaf:'rose',ls:.14},hibiscus:{f:'hibiscus',s:.19,n:85,leaf:'rose',ls:.17,ln:220}
}
// A mound of leaves with flowers on it, `long` when it fills a box from end to end. Leaves lie
// like tiles from the earth up, the lowest hang over the rim. Flowers come in drifts: here
// they stand shoulder to shoulder, there one sees into the dark.
function mound({k,l,r}:G,y:number,a:number,h:number,b:number,long:boolean,q:Habit,dye:readonly T.Color[]){
 // What grows in a pot hangs over its rim all round. From the side one looked at the bare ball inside.
 const rim=q.hang?-.66:-.06,core=q.hang?.76:1;k.ball(inside,0,y,0,[a*.86*core,h*.70*core,b*.78*core],9)
 const area=(long?4*a*b*1.35:PI*a*b*2)+.02,seed=r()*9
 const on=(i:number,n:number,from:number):{p:P3,n:P3,up:number}=>{
  const t=(i+.5)/n,w=(i*.618034+.13*r())%1
  if(long){const u=(2*t-1),e=sqrt(max(0,1-abs(u)**5)),g=PI*(from+(1-2*from)*w),c=cos(g),s=sin(g),end=abs(u)>.86?(abs(u)-.86)*5*Math.sign(u):0;return {p:[a*u*1.02,y+h*s*e,b*1.02*c*(.55+.45*e)],n:[end,s+.15,c],up:s}}
  const s=from+(1-from)*(1-t),c=sqrt(max(0,1-s*s)),g=i*2.39996+.7*r();return {p:[a*c*cos(g),y+h*s,b*c*sin(g)],n:[c*cos(g),s+.1,c*sin(g)],up:s}
 }
 const leaves=round(area*(q.ln??190)*2.1*(q.hang?1.45:1)),flowers=round(area*q.n*2.1)
 for(let i=0;i<leaves;i++){
  const {p,n,up}=on(i,leaves,rim),d=.76+.28*r(),deep=(d-.76)/.28,s=q.ls*(.80+.42*r()),x=p[0]*d,z=p[2]*d,Y=y+(p[1]-y)*d
  tone.copy(green[floor(r()*3)]).multiplyScalar(.84+.30*r());if(q.tint)tone.multiply(q.tint)
  const ao=min(1,.34+.40*max(0,up)+.34*deep)
  if(q.stand)l.card(q.leaf,x,max(y-.02,Y-s*.55),z,s*1.1,s,{yaw:Math.atan2(n[0],n[2])+(r()-.5)*1.4,pitch:.30+.5*(1-up)*r(),tint:tone.clone(),ao,sway:.3,n:[n[0]*.6,.6,n[2]*.6]})
  else l.face(q.leaf,x,Y,z,[n[0]+(r()-.5)*.9,n[1]*.9+.15+(r()-.5)*.7,n[2]+(r()-.5)*.9],s,r()*6.3,{tint:tone.clone(),ao,sway:.22,n:[n[0]*.75,n[1]*.75+.3,n[2]*.75]})
 }
 if(q.head){
  // They stand in clusters, some deep in the leaves, one or two on a shoot above the rest.
  const set:[P3,number][]=[],R=q.head*(l.fine<.5?1.12:1)
  for(let i=0;i<flowers*7&&set.length<flowers;i++){
   const {p,n,up}=on((i*37)%(flowers*7),flowers*7,q.hang?-.34:0),drift=.5+.5*sin(p[0]*11+seed)*cos(p[2]*12+p[1]*8+seed*2);if(!q.full&&r()>.30+.90*drift)continue
   const s=R*(.80+.38*r()),shoot=r(),lift=(q.rise??0)*(shoot>.86?1:.45*shoot)*(.35+.65*max(0,up)),d=.98+.05*r(),x=p[0]*d+n[0]*lift*.4,z=p[2]*d+n[2]*lift*.4,Y=y+(p[1]-y)*d+lift+.010
   if(set.some(([e,o])=>hypot(e[0]-x,e[1]-Y,e[2]-z)<(s+o)*(q.full?.60:.82)))continue
   set.push([[x,Y,z],s]);const old=r();tone.copy(dye[r()<.72?0:1]).multiplyScalar(.84+.26*r());old>.98?tone.lerp(over,.45):0
   const lean:P3=[n[0]*.8+.55*(r()-.5),n[1]*.8+.35+.4*(r()-.5),n[2]*.8+.55*(r()-.5)],o={tint:tone.clone(),ao:min(1,.60+.42*max(0,up)),sway:.30}
   if(q.f==='roses')l.rose(x,Y,z,s,lean,r()<.20?.3:.6+.4*r(),o,l.fine>.75?2:1);else if(q.f==='geraniums')l.pelargonium(x,Y,z,s,lean,o);else l.bloom(q.f,x,Y,z,s,lean,{...o,cup:q.f==='dahlias'?.24:.56})
   if(lift>.03&&!k.low)k.rod(stalk,[x-n[0]*lift*.7,Y-lift*1.2,z-n[2]*lift*.7],[x,Y-.006,z],.0035,.0028,4)
  }
  return
 }
 for(let i=0,k_=0;i<flowers*1.5&&k_<flowers;i++){
  const {p,n,up}=on(i,round(flowers*1.5),q.hang?-.30:.02),drift=.5+.5*sin(p[0]*9+seed)*cos(p[2]*11+p[1]*7+seed*2)
  if(r()>.42+.75*drift)continue
  k_++;const old=r(),s=q.s*(.78+.40*r()),d=.97+.12*r();tone.copy(dye[r()<.70?0:1]);old<.06?tone.lerp(bud,.8):old>.95?tone.lerp(over,.65):0;tone.multiplyScalar(.90+.16*r())
  const ao=min(1,.62+.40*max(0,up))
  if(q.up){const H=q.up*(.80+.38*r()),g=Math.atan2(n[0],n[2])+(r()-.5)*1.6,lean=.12+.55*(1-up)*r();for(let j=0;j<2;j++)l.card(q.f,p[0]*.80,y+(p[1]-y)*.62-.02,p[2]*.80,s*1.05,H,{yaw:g+j*PI/2,pitch:j?lean*.3:lean,roll:j?-lean*.5*Math.sign(sin(g)):0,bloom:true,tint:tone.clone(),ao,sway:.42,n:[n[0]*.5,.75,n[2]*.5]})}
  else l.face(q.f,p[0]*d,y+(p[1]-y)*d+.012,p[2]*d,[n[0]+(r()-.5)*.6,n[1]+.25+(r()-.5)*.5,n[2]+(r()-.5)*.6],s,r()*6.3,{bloom:true,tint:tone.clone(),ao,sway:.26,n:[n[0]*.7,n[1]*.7+.35,n[2]*.7]})
 }
}
// Something planted higher than the ground.
const at=(g:G,y:number,fn:(g:G)=>void,yaw=0,x=0,z=0)=>{const l=new Leaves(g.l.low,1,g.l.fine);l.r=g.l.r;g.k.in(x,y,z,()=>fn({...g,l}),{ry:yaw});g.l.take(l,new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))}
// A young tree that nobody has cut: two stems, taller than wide, a second crown lower down on one side.
const shaggy=(g:G,y:number,kind:'bay'|'lime',tint?:T.Color)=>{at(g,y,q=>shrub(q,[0,0,0],1.24,.36,{kind,size:.78,slim:.5,full:1.2,tint}));at(g,y,q=>shrub(q,[.11,0,.06],.74,.27,{kind,size:.72,slim:.3,stems:1,full:1.2,tint}),1.1)}
// A young photinia or cherry laurel from the nursery, never cut: leafy from the rim of the pot to the tip, wider below its middle, a gap here and there and a few shoots of this year far above the rest.
const loose=({k,l,r}:G,y:number,h:number,R:number,tint:T.Color,red=0)=>{
 const lobes=[r()*6,r()*6,r()*6],wide=(v:number,a:number)=>R*(.52+1.25*v*(1-v)**.55*1.35)*(1-.62*v*v)*(1+.20*sin(a+lobes[0]+3*v)+.16*sin(2*a+lobes[1]+7*v)+.10*sin(5*a+lobes[2]-11*v))
 const full=k.low?1.7:1;k.turn(inside,[[0,.03],[R*.30*full,.12*h],[R*.42*full,.34*h],[R*.30*full,.60*h],[R*.10*full,.80*h],[0,.82*h]],0,y,0,{n:k.low?6:10});for(let i=0;i<3;i++)k.rod(stalk,[.02*sin(i*2.1),y-.03,.02*cos(i*2.1)],[.09*sin(i*2.1),y+h*.8,.09*cos(i*2.1)],.010,.004,4)
 const n=k.low?120:l.fine<.4?260:460;for(let i=0;i<n;i++){const v=((i+.5)/n)**.92,a=i*2.39996+.7*r(),deep=r(),q=wide(v,a)*(1-.58*deep*deep),f=(.66+.46*r())*(.74+.36*v),new_=(1-deep)*(.35+v)>.95?r()*red:0,up=.55+.7*v
  l.twig('bayT',q*cos(a),y+h*v*.93+.03,q*sin(a),[cos(a)+(r()-.5)*.8,up+(r()-.5)*.6,sin(a)+(r()-.5)*.8],(.22+.10*r())*(k.low?1.75:1),r()*PI,{ao:min(1,.34+.30*v+.40*(1-deep)),sway:.10+.22*v,n:[cos(a)*.8,.45+.4*v,sin(a)*.8],tint:C(f*(tint.r+1.1*new_),f*(tint.g-.08*new_),f*tint.b)})}
 for(let i=0;i<(k.low?3:9);i++){const a=i*2.4+r(),q=R*.55*r(),b=y+h*(.70+.18*r()),t=b+h*(.18+.16*r()),e:P3=[q*1.5*cos(a),t,q*1.5*sin(a)];k.rod(stalk,[q*cos(a),b,q*sin(a)],e,.004,.002,3);for(let j=0;j<3;j++)l.twig('bayT',e[0]-(e[0]-q*cos(a))*j*.3,t-(t-b)*j*.3,e[2]-(e[2]-q*sin(a))*j*.3,[cos(a+j*2.2),.9,sin(a+j*2.2)],.13,r()*PI,{ao:.95,sway:.4,tint:C(1.1*tint.r+1.2*red*r(),1.12*tint.g,.9*tint.b)})}}
// Laurel cut to a column as high as the upright beside it. The top is never level.
const column=(g:G,y:number,h:number,R:number)=>{
 const {k,l,r}=g
 if(k.low){k.turn(inside,[[0,0],[R*.84,.03],[R*.84,h*.93],[0,h*.95]],0,y,0,{n:7});for(let i=0,n=150;i<n;i++){const v=(i+.5)/n,a=i*2.39996+.4*r(),top=v>.93,q=top?R*sqrt(r()):R*(.93+.10*r()),Y=y+(top?h*(.97+.05*r()):h*v/.93),f=.80+.44*r(),d:P3=top?[.4*(r()-.5),1,.4*(r()-.5)]:[cos(a)+(r()-.5)*.6,.30+(r()-.5)*.6,sin(a)+(r()-.5)*.6];l.twig('boxT',q*cos(a),Y,q*sin(a),d,.40+.16*r(),r()*PI,{ao:min(1,.50+.5*v),sway:.06,n:top?[0,1,0]:[cos(a),.25,sin(a)],tint:C(f*.80,f*.90,f*.70)})};return}
 // Bare at the foot, a little fuller at the breast, leaning a hand's breadth at most, and cut round the shoulder, not to an edge.
 const s0=6.3*r(),lean=.03*(r()-.5),wide=(v:number)=>R*(.90+.12*sin(min(1,v*1.25)*PI*.62))*(v>.90?sqrt(max(.02,1-((v-.90)/.104)**2)):1)
 k.turn(inside,[[0,0],[R*.62,.03],[R*.80,h*.3],[R*.80,h*.86],[R*.45,h*.94],[0,h*.95]],0,y,0,{n:12})
 const on=(from:number,to:number)=>(a:number,b:number):{p:P3,n:P3}=>{const v=from+(to-from)*b,t=a*2*PI,q=wide(v)*(1+.045*sin(t*2+s0+v*7)+.03*sin(t*3-v*13+s0)),up=v>.90?min(.96,(v-.90)/.10):.06,c=sqrt(1-up*up);return {p:[q*cos(t)+lean*v,y+h*v,q*sin(t)],n:[c*cos(t),up,c*sin(t)]}}
 coat(g,2*PI*R*h*.92,.088,on(.015,.90),1.15,1.5,[.86,.98,.66]);coat(g,PI*R*R*1.5,.080,(a,b)=>on(.90,1)(a,1-(1-b)**2*.999),1,1.3,[1.02,1.10,.70]);shoots(g,round(150*R*h+16),on(.12,.99))
}
// Box, clipped to a ball with shears twice a summer: short twigs that all point outwards, so close that nothing shows between them.
// Podocarpus as it is sold for hedges round Mexico City: straight stems out of one root, leaves as long as a finger and no wider than a
// pencil in whorls round them, bare at the foot, dark, and light green where it grew this spring.
const podocarp=({k,l,r}:G,y:number,h:number,R:number)=>{
 const m=l.low?4:11,n=l.low?14:58,wood=M('bark',0x5b5140,{wear:.05}),turn=r()*6.3
 // Seen from the saddle the leaves close to a dark brush, which one leaf after the other would never do.
 for(let i=0,M_=l.low?26:88;i<M_;i++){
  const u=.24+.68*((i+.5)/M_)**.85,a=i*2.39996+.7*r(),q=R*(.10+.42*r())*(1.10-.40*u),f=(.60+.34*r())*(.66+.52*u),e=.55+1.1*u
  l.twig('oliveT',q*cos(a),y+h*u*.88,q*sin(a),[cos(a)*(1.1-.7*u)+(r()-.5)*.6,e,sin(a)*(1.1-.7*u)+(r()-.5)*.6],(l.low?.95:.66)*(.75+.45*r()),r()*PI,{ao:min(1,.34+.55*u+.25*q/R),sway:.3*u,n:[cos(a)*.7,.35+.5*u,sin(a)*.7],tint:C(f*.72,f*1.04,f*.50)})
 }
 for(let i=0;i<m;i++){
  const a=turn+i*2.39996+.5*r(),q=i?R*(.16+.46*sqrt(r())):.02,H=h*(.66+.34*((i*.618+.4)%1))*(1.04-.16*q/R),x=q*cos(a),z=q*sin(a),at=(t:number):P3=>[x*(.25+.75*t),y-.02+H*t,z*(.25+.75*t)];k.rod(wood,at(0),at(.94),.008,.004,l.low?3:4)
  for(let j=0;j<n;j++){
   const t=(j+.5*r())/n,u=.20+.77*t**.72,p=at(u),b=j*2.39996+i,young=max(0,u-.66)*2.9*(.45+.75*r()),out=.62+.38*max(0,cos(b-a)),f=(.96+.44*r())*(.72+.46*u)
   l.strap(p[0],p[1],p[2],(.155+.070*r())*(1.10-.30*t),l.low?.032:.021+.006*r(),PI/2-b,.05+1.10*t*t+.60*(r()-.35),.16+.34*r(),{ao:min(1,(.42+.50*u)*out+.10),sway:.35*u,tint:C(f*(.86+.62*young),f*(1.04+.46*young),f*(.84-.08*young))})
  }
 }
}
const clipped=(g:G,y:number,R:number,n:number,heart=inside)=>{const {k,l,r}=g;if(!k.low&&l.fine>.55){ball(g,0,y,0,R);return}k.ball(heart,0,y,0,[R*.84,R*.84,R*.84],k.low?7:12);for(let i=0;i<n;i++){const s=1-2*(i+.5)/n,c=sqrt(max(0,1-s*s)),a=i*2.39996+.3*r(),q=R*(.90+.06*r()),f=.86+.34*r();l.twig('boxT',q*c*cos(a),y+q*s,q*c*sin(a),[c*cos(a)+(r()-.5)*.7,s+.25+(r()-.5)*.5,c*sin(a)+(r()-.5)*.7],.40+.14*r(),r()*PI,{ao:min(1,.62+.38*(s*.5+.5)),sway:.05,n:[c*cos(a),s*.9+.15,c*sin(a)],tint:C(f*.98,f,f*.80)})}}
// Close over the soil and over the rim. Eighteen large leaves in a ring stood in the air round the stem.
const skirt=(g:G,y:number,r_:number,n=18)=>foliage(g.l,[0,y-.015,0],[r_,.045,r_],g.k.low?n:round(n*2.3),g.k.low?.10:.066,{name:'ivy',from:-.35,wide:1.15,droop:.8})
const talls:Record<Tall,(g:G,y:number)=>void>={
 cypress:(g,y)=>{at(g,y,q=>cypress(q,0,0,1.42));skirt(g,y,.17)},
 // La Baule 0212: a wisp of a juniper, and round its foot a cushion of small grey leaves that hangs over the rim.
 juniper:(g,y)=>{at(g,y,q=>cypress(q,-.05,-.03,1.46,1,true));at(g,y,q=>shrub(q,[.05,0,.05],.40,.26,{kind:'olive',size:.40,slim:.02,full:1.5,tint:C(1.02,1.00,1.06)}))},
 olive:(g,y)=>{const {l,r}=g;at(g,y,q=>grow(q,[0,0,0],.92,.40,{kind:'olive',size:.78,flat:.95}));at(g,y,q=>grow(q,[0,0,0],.90,.33,{kind:'olive',size:.70,flat:.9}));for(let i=0;i<5;i++)l.tuft('lavender',.10*cos(i*2.4),y,.10*sin(i*2.4),.20,.16+.05*r(),2)},
 bay:(g,y)=>{shaggy(g,y,'bay');skirt(g,y,.17)},
 citrus:(g,y)=>{tree(g,0,y,0,.80,.32,'citrus',{fruit:M('glaze',g.site===11||g.site===22?0xd9690f:0xe9c021,{rough:.5,wear:0})});skirt(g,y,.16,12)},
 // Star jasmine on three canes tied at the top: glossy leaves in many depths, dark between them, thin on one side, with shoots that have found no hold yet.
 trained:(g,y)=>{const {k,l,r}=g,cane=M('bark',0x8a7350,{wear:.05}),H=1.16,a0=6.28*r(),many=k.low?120:540;for(let i=0;i<3;i++)k.rod(cane,[.15*cos(a0+i*2.09),y-.02,.15*sin(a0+i*2.09)],[-.012*cos(a0+i*2.09),y+H*1.07,-.012*sin(a0+i*2.09)],.007,.005,5)
  for(let i=0,n=k.low?4:7;i<n;i++){const t=i/n;k.ball(inside,.02*cos(i*2+a0),y+.10+t*(H-.16),.02*sin(i*2+a0),[.132*(1-.86*t),.125,.132*(1-.86*t)],k.low?6:9)}
  for(let i=0;i<many;i++){const t=1-sqrt(1-(i+.5)/many*.985),a=i*2.39996+.7*r(),thin_=.86+.14*cos(a-a0-1),q=.52+.54*r(),R=(.222*(1-t)**.86+.022)*thin_*(1+.13*sin(t*17+a*2))*q,f=(.64+.46*r())*(.76+.38*q),new_=r()<.10+.16*t?1:0
   l.twig('bayT',R*cos(a),y+.05+t*H,R*sin(a),[cos(a)+(r()-.5)*.9,.55+(r()-.5)*.9,sin(a)+(r()-.5)*.9],(k.low?.26:.155)+.075*r(),r()*PI,{ao:min(1,.26+.80*(q-.46)*1.5+.10*t),sway:.16,n:[cos(a)*.85,.38,sin(a)*.85],tint:C(f*(.90+.42*new_),f*(1.02+.26*new_),f*(.72-.12*new_))})}
  if(!k.low)for(let i=0;i<9;i++){const a=i*2.4+a0,t=.25+.72*r(),R=.185*(1-t)+.005,o=.05+.06*r();for(let j=0;j<4;j++)l.twig('bayT',(R+o*j/3)*cos(a+.12*j),y+.05+t*H+.05*j-.012*j*j,(R+o*j/3)*sin(a+.12*j),[cos(a),.7,sin(a)],.085+.03*r(),j*1.9,{ao:.95,sway:.45,tint:C(.98,1.10,.56)})}
  skirt(g,y,.12)},
 cone:(g,y)=>{cone(g,0,y,0,.25,1.12);skirt(g,y,.16,10)},
 // Italian cypress on a wire frame, cut to a screw: three turns and a half, the gap between them dark, the tip a brush that wants cutting.
 screw:({k,l,r},y)=>{const m=M('bark',0x5c4636,{wear:.05}),H=1.34,turns=3.6;k.rod(m,[0,y-.02,0],[.012,y+H*.94,-.01],.020,.007,7)
  // The mass inside the coil, or one saw through it.
  for(let i=0,n=k.low?16:44;i<n;i++){const t=i/(n-1),a=t*turns*2*PI,R=.200*(1-.80*t);k.ball(inside,R*.52*cos(a),y+.13+t*(H-.22),R*.52*sin(a),[R*.50+.012,.052-.020*t,R*.50+.012],k.low?5:7)}
  for(let i=0,n=l.low?230:1150;i<n;i++){const t=1-sqrt(1-(i+.5)/n*.995),a=t*turns*2*PI+(r()-.5)*.34,R=.225*(1-.82*t)+.012,v=2*r()-1,o=sqrt(1-v*v*.86),q=R*(.50+.55*o*(.86+.2*r())),f=.70+.42*r(),up=v*.9;l.twig('cypressT',q*cos(a),y+.13+t*(H-.22)+v*(.074-.034*t),q*sin(a),[cos(a)*o+(r()-.5)*.6,up+.45,sin(a)*o+(r()-.5)*.6],(l.low?.20:.115)+.06*r(),r()*PI,{ao:(.44+.56*o)*(v<-.3?.66:1),sway:.10,n:[cos(a)*o*.8,v*.75+.25,sin(a)*o*.8],tint:C(f*2.15,f*2.30,f*1.42)})}
  for(let i=0;i<9;i++)l.twig('cypressT',.01*sin(i),y+H-.10+.012*i,.01*cos(i),[(r()-.5)*.35,1,(r()-.5)*.35],.15,i*.7,{ao:.95,sway:.3,tint:C(2.3,2.35,1.3)})},
 // The same cut to five pompons, one above the other on short arms and none of them as big as its neighbour.
 pompons:(g,y)=>{const {k,l,r}=g,m=M('bark',0x5c4636,{wear:.05});limb(k,m,[[0,y-.02,0],[.03,y+.34,.01],[-.02,y+.70,.01],[.01,y+1.16,0]],.021,.008,7,{roots:.3})
  for(const [u,v,w,R] of [[.15,.26,.05,.135],[-.17,.38,-.04,.125],[.02,.57,.15,.115],[.13,.70,-.08,.110],[-.12,.86,.05,.100],[.01,1.16,0,.105]] as const){limb(k,m,[[u*.05,y+v-.10,w*.05],[u*.6,y+v-.05,w*.6],[u,y+v,w]],.010,.006,5);k.ball(inside,u,y+v,w,[R*.80,R*.74,R*.80],k.low?6:10)
   for(let i=0,n=l.low?26:150;i<n;i++){const h=1-2*(i+.5)/n,c=sqrt(1-h*h),a=i*2.39996+.6*r(),f=.72+.42*r();l.twig('cypressT',u+R*.72*c*cos(a),y+v+R*.72*h,w+R*.72*c*sin(a),[c*cos(a)+(r()-.5)*.6,h+.3+(r()-.5)*.4,c*sin(a)+(r()-.5)*.6],(l.low?.17:.095)+.05*r(),r()*PI,{ao:h<-.3?.55:.80+.2*r(),sway:.10,n:[c*cos(a)*.85,h*.85+.2,c*sin(a)*.85],tint:C(f*2.10,f*2.25,f*1.36)})}}},
 // Box on a bare stem, cut to a ball. The stem was never quite straight.
 topiary:(g,y)=>{g.k.rod(M('bark',0x6a5440,{wear:.05}),[0,y-.02,0],[.02,y+.42,.012],.019,.014,7);ball(g,.02,y+.66,.012,.27);skirt(g,y,.15,8)},
 holly:(g,y)=>{shaggy(g,y,'bay',C(.70,.80,.72));skirt(g,y,.18,22)},
 // Leaves from the ground up, dark, an arm wide and as high as a hip.
 privet:({k,l,r},y)=>{k.ball(inside,0,y+.40,0,[.16,.36,.16],9);for(let i=0;i<190;i++){const s=1-1.9*(i+.5)/190,c=sqrt(max(0,1-s*s)),a=i*2.4+r(),q=.62+.46*r(),f=.62+.34*r(),R=.25*(1-.28*max(0,s))*q;l.twig('bayT',R*c*cos(a),y+.47+.46*s*(.8+.25*q),R*c*sin(a),[c*cos(a)+(r()-.5)*.7,.55+s*.7+(r()-.5)*.4,c*sin(a)+(r()-.5)*.7],.36+.18*r(),r()*PI,{ao:min(1,.34+.26*max(0,s)+.62*(q-.5)),sway:.22,n:[c*cos(a)*.8,s*.7+.35,c*sin(a)*.8],tint:C(f*.92,f,f*.86)})}},
 podocarp:(g,y)=>{podocarp(g,y,1.05,.25);skirt(g,y,.15)},
 lime:(g,y)=>{shaggy(g,y,'lime');skirt(g,y,.16,14)},
 birch:(g,y)=>{at(g,y,q=>grow(q,[0,0,0],.98,.36,{kind:'birch',stems:2,flat:1.2,size:.85}));at(g,y,q=>grow(q,[.03,0,.02],.80,.27,{kind:'birch',flat:1.1,size:.75}));for(let i=0;i<5;i++)g.l.tuft('sedge',.10*cos(i*2.4),y,.10*sin(i*2.4),.32,.26,2)},
 spruce:(g,y)=>spruce(g,0,y-.03,0,1.36),
 globe:(g,y)=>{const {k,r}=g,h=.80+.14*r(),x=.03*(r()-.5);k.rod(M('bark',0x6e5b46,{wear:.05}),[0,y-.03,0],[x,y+h,0],.019,.014,k.low?4:7);clipped(g,y+h+.17,.215,k.low?60:230);skirt(g,y,.16,14)},
 // Bamboo as it stands in a tub: canes no thicker than a finger, the tips bent over, and from each joint a short spray that hangs. One sees
 // the canes through the leaves up to the top, and the fence behind.
 bamboo:(g,y)=>{const {k,l,r}=g,low=k.low,skins=[0x71813f,0x7f8a48,0x5f7236,0x97905a].map(c=>M('glaze',c,{rough:.45,wear:0}))
  for(let i=0;i<9;i++){
   const a=i*2.39996+.7*r(),o=.035+.105*sqrt((i+.5)/9),H=1.40*(.62+.42*((i*.618)%1)),bow=H*(.07+.17*r()),b=a+(r()-.5)*1.1,p=(t:number):P3=>[o*cos(a)+bow*t*t*cos(b),y+H*(t-.045*t**4),o*sin(a)+bow*t*t*sin(b)]
   limb(k,skins[i%4],[p(-.02),p(.35),p(.70),p(1)],.0085+.0015*(i%3),.0025,low?3:6)
   const n=low?6:12;if(!low)for(let j=1;j<7;j++){const [X,Y,Z]=p(j/9);k.turn(skins[(i+1)%4],[[.0088,-.004],[.0112,0],[.0088,.004]],X,Y,Z,{n:6})}
   for(let j=0;j<n;j++){
    const t=.30+.70*(j+.35+.4*r())/n,[X,Y,Z]=p(min(1,t)),e=b+(j%2?1.5:-1.5)+(r()-.5)*1.3,up=j===n-1?1.1:.42-.25*r(),f=.70+.42*r(),dry=r()<.05,far=.55+.45*min(1,hypot(X,Z)/.22)
    l.twig('bambooT',X,Y,Z,[cos(e),up,sin(e)],(low?.80:.52)*(.72+.52*r())*(1.12-.30*t),(r()-.5)*1.9,{sag:.40+.35*r(),ao:far*(.50+.50*t)*(.80+.2*r()),sway:.15+.55*t,n:[cos(e)*.75,.55,sin(e)*.75],tint:dry?C(1.5*f,1.12*f,.66*f):C(f*(.84+.16*r()),f*.90,f*.80)})
   }
  }
  skirt(g,y,.15,10)},
 palm:(g,y)=>{const {k,l,r}=g,h=.34;k.turn(M('bark',0x7d6a50,{wear:.05}),[[.085,0],[.10,.06],[.075,.14],[.088,.20],[.07,.27],[.078,.33],[.03,.38]],0,y,0,{n:9});fronds({l,r},0,y+h,0,.86,13);fronds({l,r},0,y+h-.02,0,.60,6)},
 plume:({l,r},y)=>{for(let i=0;i<18;i++)l.tuft(i%3===1?'sedge':'feathergrass',.10*cos(i*2.4)*(i/18+.2),y-.01,.10*sin(i*2.4)*(i/18+.2),.60+.2*r(),(i%3===1?.62:1.12)*(.78+.34*r()),3,{pitch:.06+.012*i,tint:[C(1,.96,.86),C(.86,.88,.74),C(1.06,1,.88)][i%3]})},
 grasstree:({k,l,r},y)=>{k.turn(M('bark',0x2c2420,{wear:0}),[[.085,0],[.10,.10],[.09,.30],[.05,.34]],0,y,0,{n:9});for(let i=0;i<34;i++)l.frond('grass',0,y+.32,0,.52+.12*r(),.16,i*2.4,1.45-1.75*i/34,1.0,{tint:C(.86,.95,.72),ao:1-.5*i/34});k.rod(M('bark',0x5a4430),[0,y+.35,0],[.03,y+1.22,.02],.013,.019,6)},
 banana:({k,l,r},y)=>{for(let i=0;i<11;i++){const b=i*2.4+r()*.5,q=i/11,h=.62-.42*q,e:P3=[.05*sin(b),y+h*.55,.05*cos(b)];k.rod(M('glaze',0x6f8a42,{rough:.6,wear:0}),[.03*sin(b),y,.03*cos(b)],e,.013,.009,5);l.folded('jungle',e[0],e[1],e[2],b,1.35-.95*q,.74-.22*q,.27-.05*q,1.25,.34,{ao:.55+.45*(1-q),tint:C(.86+.2*r(),.94+.1*r(),.74),sway:.7})}},
 // A cherry as the florist brings it for one evening: dark thin branches, blossom in bunches along them and hardly a leaf.
 cherry:(g,y)=>{const {k,l,r}=g,m=M('bark',0x4b3a34,{wear:.1}),pale=C(1.12,.84,.90),deep=C(1.02,.62,.72);limb(k,m,[[0,y-.02,0],[.04,y+.34,.01],[-.02,y+.72,.03],[.03,y+1.05,-.02]],.030,.012,6,{roots:.5})
  for(let i=0;i<8;i++){const a=i*2.4+.5*r(),R=.30+.30*r(),from=y+.34+.085*i,e:P3=[R*cos(a),from+.34+.34*r(),R*sin(a)],mid:P3=[e[0]*.5,(from+e[1])/2+.05,e[2]*.5];limb(k,m,[[.02,from,.01],mid,e],.012,.004,4)
   for(let j=0;j<5;j++){const t=.38+.16*j,x=e[0]*t,z=e[2]*t,Y=from+(e[1]-from)*t+.03*sin(3.1*t);for(let q=0;q<13;q++){const u=r()*6.283,v=2*r()-1,c=sqrt(1-v*v),d=.05+.095*r();tone.copy(r()<.68?pale:deep).multiplyScalar(.86+.24*r());l.face('rhodos',x+d*c*cos(u),Y+d*v,z+d*c*sin(u),[c*cos(u),v+.3,c*sin(u)],.085+.045*r(),r()*6.3,{bloom:true,tint:tone.clone(),ao:.80+.2*(v*.5+.5),sway:.35,n:[c*cos(u)*.6,.6+.4*v,c*sin(u)*.6]})}
    if(j===4)l.twig('birchS',e[0],e[1],e[2],[cos(a),.8,sin(a)],.16,r()*PI,{ao:.9,sway:.4,tint:C(1.1,.86,.62)})}}
  skirt(g,y,.18,12)},
 // Privet cut to a pillar as high as the upright beside it (Cascais, 0023): yellow green, its edges soft.
 pillar:(g,y)=>column(g,y,1.30,.235),
 // A weeping fig as every garden centre in Andalusia sells it: three thin stems, a crown a little wider than an arm is long, its small dark leaves
 // hanging down in tiers with gaps between them, and lighter ones at the ends.
 ficus:({k,l,r},y)=>{const m=M('bark',0x9a907d,{wear:.05}),n=k.low?150:l.fine<.4?360:700,lobe=[r()*6,r()*6,r()*6],bare=r()<.72?.44:.12,H=1.30+.14*r()-bare*.86;for(let i=0;i<4;i++){const a=i*1.6+r(),q=.10+.05*r();k.rod(m,[.035*cos(a),y-.03,.035*sin(a)],[.05*cos(a+.7),y+.42,.05*sin(a+.7)],.014,.010,k.low?3:5);k.rod(m,[.05*cos(a+.7),y+.42,.05*sin(a+.7)],[q*cos(a+.4),y+.92,q*sin(a+.4)],.010,.005,k.low?3:5)}
  // Some were sold as a bush and grow from the rim, others as a small tree on a bare foot (0182).
  const wide=k.low?1.75:n<500?1.32:1,round_=(v:number,a:number)=>.335*sqrt(max(.03,1-(max(0,v-.42)/.60)**2))*(.74+.26*min(1,v/.24))*(1+.14*sin(a*2+lobe[0]+4*v)+.15*sin(a*3+lobe[1]-9*v)+.10*sin(a*5+lobe[2]+15*v))
  // What is behind the outer leaves is more leaves, in the shade of them: no body, but one does not see the lawn through it either.
  for(let i=0,c=k.low?16:44;i<c;i++){const v=.06+.80*(i+.5)/c,a=i*2.39996+r(),q=round_(v,a)*(.16+.34*r()),f=.40+.22*r();l.twig('bayT',q*cos(a),y+.10+bare+H*v,q*sin(a),[cos(a)+(r()-.5),-.4+.5*r(),sin(a)+(r()-.5)],(k.low?.50:.40)*(.8+.4*r()),r()*PI,{ao:.42,sway:.16,n:[cos(a)*.7,.4,sin(a)*.7],tint:C(f*.86,f*.92,f*.66)})}
  // Its crown is a cloud of small narrow leaves from the rim of the pot up to a man's chin. They hang, in tiers, lower on one side than on the other, dull olive
  // with a grey gloss where the sky lies on them; the longest twigs hang down past the rest (0174).
  // From far away a twig is one card. Near by each leaf is one of its own, pointed, as long as a finger, two rows along a thin twig that starts up and hangs over.
  for(let i=0,m_=l.low?n:round(n*.40);i<m_;i++){const v=((i+.5)/m_)**.92,a=i*2.39996+.8*r(),deep=r(),low_=.09*sin(a+lobe[0]),q=round_(v,a)*(l.low?(1-.46*deep*deep)*(1+.10*(r()<.2?r():0)):.40+.46*r()),tip=(1-deep)*(1-deep),f=(l.low?1:.74)*(.66+.62*r())*(.80+.30*v)*(.86+.50*tip),hang=r()<.14?.05+.10*r():0;
   l.twig('bayT',q*cos(a),y+.05+bare+low_*(1-v)+H*v-hang,q*sin(a),[cos(a)*.8+(r()-.5)*.7,-.75+1.15*v*v+(r()-.5)*.6,sin(a)*.8+(r()-.5)*.7],(l.low?.27:.205)*wide*(.70+.62*r()),r()*PI,{ao:min(1,.44+.28*v+.36*(1-deep)),sway:.20+.25*v,n:[cos(a)*.8,.35+.5*v,sin(a)*.8],tint:C(f*(.90+.34*tip),f*(.88+.24*tip),f*(.70+.10*tip))})}
  if(!l.low)for(let i=0,m_=l.fine<.4?120:330;i<m_;i++){
   const v=((i+.5)/m_)**.92,a=i*2.39996+.8*r(),deep=r(),q=round_(v,a)*(.98-.40*deep*deep),low_=.09*sin(a+lobe[0]),side=(r()-.5)*1.3,X=cos(a+side),Z=sin(a+side),len=(.09+.12*r())*(r()<.07?1.5:1),up=.62*v+.40*(r()-.25),bend=.55+.75*r(),own=(.70+.45*r())*(.72+.36*v)*(1-.30*deep),young=r()<.16?1:0
   for(let j=0;j<8;j++){
    const t=(j+.6)/8,e=j%2?1:-1,px=q*cos(a)+X*len*t*.8,py=y+.06+bare+low_*(1-v)+H*v+len*(up*t-bend*t*t),pz=q*sin(a)+Z*len*t*.8,sy_=up-2*bend*t,h=hypot(.8,sy_)
    // Off the twig to its side, and by its weight down.
    const d:P3=[X*.8/h*.6-Z*e*.55+(r()-.5)*.4,sy_/h*.6-.62-.25*r(),Z*.8/h*.6+X*e*.55+(r()-.5)*.4],g=hypot(...d),D:P3=[d[0]/g,d[1]/g,d[2]/g],tw=(r()-.5)*1.5,o=[-D[2],0,D[0]],og=hypot(o[0],o[2])||1,A:P3=[o[0]/og,0,o[2]/og],B:P3=[D[1]*A[2],D[2]*A[0]-D[0]*A[2],-D[1]*A[0]],W:P3=[A[0]*cos(tw)+B[0]*sin(tw),B[1]*sin(tw),A[2]*cos(tw)+B[2]*sin(tw)]
    // The upper side is dark and shines: where the sky lies on it, it is grey, and one in five does that.
    const sky=r()<.24?1:0,f=own*1.62*(.70+.55*r())*(1+.8*sky),big=/* no longer than a thumb, beside the rim of its pot on 0182 */(.044+.020*r())*(1-.25*t*t)
    l.blade([px,py,pz],D,W,big,big*(.40+.08*r()),big*.12,{ao:min(1,.50+.30*v+.30*(1-deep)*(.6+.4*t)),sway:.24+.25*v,tint:C(f*(1.24+.30*young+.12*sky),f*(1.12+.16*young+.08*sky),f*(.98-.10*young+.52*sky))})
   }
  }
  // At its foot whatever was over from the beds, white and a little pink (0174).
  mound({k,l,r} as G,y-.02,.150,.060,.150,false,{...carpet(habits.petunia,.26,.72)},[petals.white[1],petals.white[1],petals.white[0],petals.pink[1]])},
 // Red ginger, bought in flower: a dozen canes from one root, leaves like oars in two rows, and on some a cone of scarlet scales.
 ginger:({k,l,r},y)=>{const cane=M('glaze',0x5c7a38,{rough:.55,wear:0}),wax=M('glaze',0xb3121a,{rough:.42,wear:0});for(let j=0;j<(k.low?6:11);j++){const a=j*2.4+.5*r(),h=(.50+.42*r())*(1-.02*j),q=.03+.012*j,lean=.10+.16*r(),e:P3=[q*cos(a)+lean*h*cos(a),y+h,q*sin(a)+lean*h*sin(a)],yaw=Math.atan2(cos(a),sin(a));k.rod(cane,[q*cos(a),y-.02,q*sin(a)],e,.0075,.0055,5)
  for(let i=0;i<5;i++){const t=.34+.66*i/4,side=i%2?1:-1,x=q*cos(a)+(e[0]-q*cos(a))*t,z=q*sin(a)+(e[2]-q*sin(a))*t;l.folded('jungle',x,y+h*t,z,yaw+side*(1.05+.35*r())*(1-.25*t),.95-.30*r()+.25*t,(.34+.10*r())*(1.08-.25*t),.085+.02*r(),.85+.4*r(),.30,{ao:.50+.50*t,tint:C(.74+.2*r(),.88+.14*r(),.66),sway:.6})}
  if(j%3!==1){const s=.8+.4*r();k.turn(wax,[[.010,0],[.024,.012],[.019,.026],[.026,.034],[.020,.050],[.023,.058],[.016,.074],[.017,.082],[.008,.100],[0,.112]].map(([u,v]):P2=>[u*s,v*s]),e[0],e[1]-.005,e[2],{n:k.low?5:9})}}
 },
 cloud:(g,y)=>{const {k}=g,m=M('bark',0x6a4c38,{wear:.05}),p:P3[]=[[0,y-.02,0],[.07,y+.22,.02],[-.06,y+.48,-.03],[.05,y+.74,.02],[.01,y+.98,0]];limb(k,m,p,.036,.012,7,{roots:.5});for(const [u,v,w,q] of [[.22,.36,.06,.19],[-.24,.52,-.04,.21],[.18,.74,-.07,.17],[-.13,.86,.09,.15],[.02,1.05,0,.17]] as const){limb(k,m,[[u*.15,y+v-.12,w*.2],[u*.7,y+v-.05,w*.7],[u,y+v,w]],.014,.007,5);pad(g,u,y+v,w,q,q*.42,q*.88)}}
}
const shrubs:Partial<Record<Shrub,(g:G,y:number,d:readonly T.Color[])=>void>>={
 hydrangea:(g,y,d)=>{g.k.ball(inside,0,y+.05,0,[.20,.19,.20],8);hortensia(g,[0,y-.02,0],[.29,.36,.29],d,{heads:13,size:.94,age:.42})},
 ball:(g,y)=>clipped(g,y+.20,.265,g.k.low?70:290),
 laurel:({k,l,r},y)=>{k.ball(inside,0,y+.18,0,[.20,.22,.20],8);for(let i=0;i<120;i++){const s=1-1.45*(i+.5)/120,c=sqrt(max(0,1-s*s)),a=i*2.4+r(),q=.13+.11*r(),f=.80+.40*r(),young=s>.2?r()*.5:0;l.twig('bayT',q*c*cos(a),y+.22+q*1.05*s,q*c*sin(a),[c*cos(a)+(r()-.5)*.8,s*.8+.35+(r()-.5)*.5,c*sin(a)+(r()-.5)*.8],.46+.22*r(),r()*PI,{ao:min(1,.42+.35*max(0,s)+1.6*(q-.13)),sway:.2,n:[c*cos(a)*.8,s*.8+.3,c*sin(a)*.8],tint:C(f*(1+.3*young),f*(1+.12*young),f*(1-.3*young))})}},
 oleander:({k,l,r},y,d)=>{for(let i=0;i<9;i++){const a=i*2.4;k.rod(M('bark',0x6a6048,{wear:.1}),[.05*cos(a),y,.05*sin(a)],[.17*cos(a),y+.34,.17*sin(a)],.008,.005,5)}
  for(let i=0;i<78;i++){const q=(i+.5)/78,a=i*2.4+r(),R=.05+.17*r(),h=.10+.42*q;l.twig('oliveT',R*cos(a),y+h,R*sin(a),[cos(a)*(.7+.4*r()),.9+.5*q,sin(a)*(.7+.4*r())],.52+.20*r(),r()*PI,{ao:.45+.55*q,sway:.4,n:[cos(a)*.7,.6,sin(a)*.7],tint:C(.62+.2*r(),.86+.16*r(),.46)})}
  for(let i=0;i<26;i++){const a=i*2.4,s=.25+.75*(1-i/26),c=sqrt(1-s*s);tone.copy(d[r()<.7?0:1]);l.face('oleanders',.33*c*cos(a),y+.32+.36*s,.33*c*sin(a),[c*cos(a),s+.3,c*sin(a)],.17+.05*r(),r()*6.3,{bloom:true,tint:tone.clone(),ao:.8+.2*s,sway:.45,n:[c*cos(a)*.7,.7,c*sin(a)*.7]})}},
 bougainvillea:(g,y,d)=>{mound(g,y,.29,.30,.29,false,{f:'bracts',s:.15,n:170,leaf:'vine',ls:.13,ln:190},d);const {l,r}=g;for(let i=0;i<9;i++){const a=i*2.4+r()*.5,q=.18+.10*r();for(let j=0;j<4;j++){const t=j/3,x=(q+.16*t)*cos(a),z=(q+.16*t)*sin(a),Y=y+.24+.20*sin(PI*(.25+.62*t))-.12*t;tone.copy(d[j%2]);l.face(j%2?'bracts':'vine',x,Y,z,[cos(a),.7,sin(a)],.15-.02*j,r()*6.3,{bloom:j%2>0,tint:j%2?tone.clone():green[1],sway:.6,ao:.95,n:[cos(a)*.6,.8,sin(a)*.6]})}}},
 agapanthus:({k,l,r},y,d)=>{for(let i=0;i<34;i++)l.frond('strap',.05*cos(i*2.4),y,.05*sin(i*2.4),.40+.10*r(),.26,i*2.4,1.35-.95*i/34,1.3,{ao:.95-.4*i/34,tint:green[i%3]});for(let i=0;i<9;i++){const a=i*2.4,h=.50+.20*r(),e:P3=[.24*cos(a)*(.3+i/12),y+h,.24*sin(a)*(.3+i/12)];k.rod(M('glaze',0x5f7f3a,{rough:.6,wear:0}),[.04*cos(a),y,.04*sin(a)],e,.0055,.0042,5);l.knob('geraniums',e[0],e[1]+.02,e[2],.060+.018*r(),[e[0],1,e[2]],{tint:d[i%3===1?1:0],sway:.5,whole:true})}},
 paws:({l,r},y,d)=>{for(let i=0;i<30;i++)l.frond('strap',.04*cos(i*2.4),y,.04*sin(i*2.4),.36+.10*r(),.22,i*2.4,1.4-.8*i/30,.9,{ao:.95-.4*i/30,tint:C(.92,.96,.80)});for(let i=0;i<11;i++){const a=i*2.4;l.card('paws',.10*cos(a),y+.05,.10*sin(a),.34,.62*(.8+.35*r()),{yaw:a,pitch:.18*(r()-.2),bloom:true,tint:d[i%3?0:1],sway:.6,n:[cos(a)*.4,.8,sin(a)*.4]})}},
 // Ti: three bare canes of different length, on each a tuft of leaves like straps, wine red and pink at the edge of the young ones.
 ti:({k,l,r},y)=>{for(let j=0;j<3;j++){const a=j*2.4+r(),h=.10+.17*j+.05*r(),x=.09*cos(a),z=.09*sin(a);k.rod(M('bark',0x7a6a55,{wear:.1}),[x*.5,y-.02,z*.5],[x,y+h,z],.014,.011,5);for(let i=0;i<13;i++){const q=i/13;l.frond('strap',x,y+h+.05*q,z,.30+.10*r(),.30,i*2.4+j,1.25-1.05*q,.7+.4*r(),{ao:.7+.3*q,tint:q>.6?C(1.55,.36,.62):C(.92,.24,.36)})}}},
 grass:({l,r},y)=>{for(let i=0;i<18;i++)l.tuft(i%3?'dune':'sedge',.11*cos(i*2.4)*(i/18+.2),y,.11*sin(i*2.4)*(i/18+.2),.46+.1*r(),.52*(.8+.35*r()),3,{pitch:.12,tint:[C(1,.95,.84),C(.92,.92,.80),C(1.05,.96,.82)][i%3]})}
}
// A house fern as they hang and stand in every hall: a hundred narrow fronds from one crown, the young ones upright in the
// middle, the old ones over the rim of the pot, all of them bent down by their own weight. `s` is half its width, `dark`
// how deep its green is: under lamps that hang over white sand it takes half of what it has in the sun.
const halves=[[0,.5],[.5,1],[.5,0],[1,.5]] as const
export const fern=(l:Leaves,r:()=>number,y:number,s:number,n:number,x=0,z=0,dark:readonly [number,number,number]=[1,1,1],wide=1)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.39996+.6*r(),q=.035+.05*t*r(),long=s*(.80+.45*r())*(1.12-.18*t),old=r();tone.copy(green[floor(r()*3)]).multiplyScalar(.48+.30*r()+.18*(1-t));tone.r*=dark[0];tone.g*=dark[1];tone.b*=dark[2];if(old>.94)tone.lerp(over,.5);l.folded('boston',x+q*sin(a),y,z+q*cos(a),a+.3*(r()-.5),1.52-1.28*t+.24*(r()-.5),long*1.22,long*(.20+.05*r())*wide,1.55+.70*r()-.15*t,.18+.30*r(),{ao:.40+.55*(1-t)*(.75+.25*r()),sway:.35,tint:tone.clone(),part:halves[floor(r()*4)],joints:4})}}
const fillers:Record<Filler,(g:G)=>void>={
 fern:({l,r,k})=>{k.ball(inside,0,.06,0,[.13,.13,.13],7);fern(l,r,.06,.36,96)},
 hosta:({l,r,k})=>{k.ball(inside,0,.02,0,[.12,.08,.12],7);for(let i=0;i<30;i++)l.folded('hosta',.03*sin(i*2.4),.01,.03*cos(i*2.4),i*2.4+r()*.4,1.25-1.0*i/30,.30*(.75+.4*r()),.17*(.75+.4*r()),1.3,.42,{ao:.95-.45*i/30,tint:green[floor(r()*2)],dull:-.08})},
 sedge:({l,r})=>{for(let i=0;i<15;i++)l.tuft('sedge',.09*cos(i*2.4)*(i/15+.2),-.01,.09*sin(i*2.4)*(i/15+.2),.50+.1*r(),.40+.1*r(),3,{pitch:.15,tint:green[i%2]})},
 cushion:({k,l,r})=>{k.ball(inside,0,-.02,0,[.25,.15,.23],8);mound({k,l,r} as unknown as G,0,.29,.19,.27,false,{f:'box',s:.1,n:0,leaf:'box',ls:.105,ln:420,tint:C(.80,.86,.66)},[green[0],green[1]])},
 ivy:({k,l,r})=>{k.ball(inside,0,0,0,[.24,.10,.24],8);mound({k,l,r} as unknown as G,0,.27,.17,.27,false,{f:'ivy',s:.12,n:0,leaf:'ivy',ls:.14,ln:300},[green[0],green[1]])},
 thistle:({l,r})=>{for(let i=0;i<14;i++)l.tuft('holly',.15*cos(i*2.4)*(i/14+.2),-.01,.15*sin(i*2.4)*(i/14+.2),.34,.40*(.8+.35*r()),3)},
 agave:g=>agave(g,0,-.01,0,.38,M('glaze',0x86a497,{rough:.58,wear:.05}),18),
 santolina:g=>mound(g,0,.27,.24,.27,false,{f:'lavender',s:.12,n:0,leaf:'lavender',ls:.15,ln:260,stand:true,tint:C(1.2,1.2,1.24)},[green[0],green[1]]),
 croton:({l,r})=>{for(let i=0;i<14;i++)l.tuft('croton',.12*cos(i*2.4)*(i/14+.2),.05*(14-i)/14,.12*sin(i*2.4)*(i/14+.2),.40,.38*(.8+.3*r()),3)},
 strap:({l,r})=>{for(let i=0;i<40;i++)l.frond('strap',.05*cos(i*2.4),0,.05*sin(i*2.4),.42+.12*r(),.24,i*2.4,1.42-1.05*i/40,1.35,{ao:.95-.45*i/40,tint:green[floor(r()*3)]})},
 moss:({k,l,r})=>{k.ball(M('moss',0x5d7a2c,{wear:0}),0,-.02,0,[.26,.16,.22],11);for(let i=0;i<60;i++){const s=1-(i+.5)/60,c=sqrt(1-s*s),a=i*2.4;l.face('moss',.25*c*cos(a),.15*s-.01,.21*c*sin(a),[c*cos(a),s+.4,c*sin(a)],.10+.03*r(),r()*6.3,{ao:.6+.4*s,sway:.02})}}
}
// ---- loose ----
// The leaf under it is the filler of the show, longer: arching ferns, straps or grass.
const wild:Record<Filler,'fern'|'strap'|'grass'>={cushion:'fern',fern:'fern',hosta:'fern',ivy:'fern',moss:'fern',croton:'fern',strap:'strap',agave:'strap',sedge:'grass',thistle:'grass',santolina:'grass'}
// And what flowers over it: a lily is a star, a phlox a head, a daisy a daisy.
const above=(f:Florist):'lily'|'phlox'|'daisy'=>/daisy|mum|cornflower|edelweiss|thrift/.test(f.low)?'daisy':/petunia|lantana|lavender|cyclamen/.test(f.low)?'lily':'phlox'
const head=({l,r}:G,[x,y,z]:P3,lean:P3,what:'lily'|'phlox'|'daisy',d:readonly T.Color[],s:number)=>{
 const t=tone.copy(d[r()<.72?0:1]).multiplyScalar(.92+.14*r()).clone(),o={bloom:true,tint:t,sway:.5,ao:.96}
 if(what==='phlox'){l.face('oleanders',x,y,z,[lean[0],lean[1]+.5,lean[2]],.15*s,r()*6.3,{...o,n:[lean[0]*.6,.8,lean[2]*.6]});l.face('oleanders',x+.02,y-.05,z,[lean[0]+.6,.3,lean[2]-.4],.13*s,r()*6.3,{...o,ao:.8,n:[lean[0]*.6,.7,lean[2]*.6]});return}
 if(what==='daisy'){for(let j=0;j<2;j++)l.card('daisies',x,y-.20*s,z,.24*s,.25*s,{...o,yaw:r()*6.3,pitch:.12+.2*r(),n:[lean[0]*.5,.8,lean[2]*.5]});return}
 // Three or four trumpets round the top of a stem, one still closed.
 for(let j=0,a=r()*6.3;j<3;j++,a+=2.1){const u=.055*s;l.face('hibiscus',x+u*sin(a),y-.03*j*s,z+u*cos(a),[sin(a),.55,cos(a)],.125*s,r()*6.3,{...o,tint:j===2&&r()<.4?bud:t,ao:.98-.10*j,n:[sin(a)*.6,.7,cos(a)*.6]})}
}
function bush(g:G,f:Florist,d:readonly T.Color[]){
 const {k,l,r}=g,leaf=wild[f.filler],n=leaf==='grass'?30:46,what=above(f)
 k.ball(inside,0,.10,0,[.25,.22,.25],8)
 for(let i=0;i<n;i++){
  const t=i/n,a=i*2.39996+.5*r(),q=.05+.07*r(),x=q*sin(a),z=q*cos(a),o={ao:.96-.42*t,sway:.35,tint:green[floor(r()*3)].clone().multiplyScalar(.92+.3*r())}
  if(leaf==='fern')l.frond('fern',x,.04,z,.60*(.74+.40*r()),.17,a,1.42-1.12*t,1.30+.35*r(),o)
  else if(leaf==='strap')l.frond('strap',x,.03,z,.62*(.74+.40*r()),.22,a,1.44-1.05*t,1.25+.3*r(),o)
  else l.tuft('sedge',x*1.8,0,z*1.8,.56,.50*(.8+.4*r()),2,{pitch:.18,tint:o.tint})
 }
 // Broad leaves in the middle, so that one does not see through it.
 for(let i=0;i<34;i++){const s=1-1.0*(i+.5)/34,c=sqrt(1-s*s),a=i*2.4+r();l.face('broad',.24*c*sin(a),.12+.24*s,.24*c*cos(a),[c*sin(a),s*.8+.3,c*cos(a)],.17+.06*r(),r()*6.3,{ao:.50+.40*s,sway:.2,tint:green[i%3],n:[c*sin(a)*.7,.7,c*cos(a)*.7]})}
 for(let i=0,m=f.green?0:round(15*(f.bloom??1));i<m;i++){
  const a=i*2.39996+.7*r(),q=.07+.30*sqrt((i+.3)/m),h=(.80-.62*q)*(.82+.30*r()),x=q*sin(a),z=q*cos(a)
  k.rod(stalk,[x*.3,.06,z*.3],[x,h,z],.006,.004,4);head(g,[x,h,z],[sin(a),.6,cos(a)],what,d,1)
  for(let j=0;j<2;j++)l.twig('bayT',x*(.45+.3*j),h*(.45+.3*j),z*(.45+.3*j),[sin(a+j*2.6),.5,cos(a+j*2.6)],.30,r()*3,{ao:.72,sway:.3,tint:green[j]})
 }
}
// High and loose in a pot that one hardly sees: no two stems lean the same way.
function stems(g:G,f:Florist,d:readonly T.Color[],y:number){
 const {k,l,r}=g,what=above(f)
 k.ball(inside,0,y+.05,0,[.16,.14,.16],7)
 for(let i=0;i<30;i++){const s=1-(i+.5)/30,c=sqrt(1-s*s),a=i*2.4+r();l.twig(i%3?'bayT':'birchT',.12*c*sin(a),y+.06+.14*s,.12*c*cos(a),[c*sin(a)+.2*(r()-.5),s*.9+.35,c*cos(a)+.2*(r()-.5)],.44+.24*r(),r()*3,{ao:.46+.44*s,sway:.3,tint:green[i%3]})}
 const few=f.bloom??1,m_=f.green?0:round(13*few)
 // Where little flowers there is grass in the pot, as high as the flowers would be.
 if(few<.6)for(let i=0;i<11;i++)l.tuft(i%3===1?'sedge':'feathergrass',.08*cos(i*2.4)*(i/11+.2),y-.01,.08*sin(i*2.4)*(i/11+.2),.44+.2*r(),(i%3===1?.52:.86)*(.78+.34*r()),3,{pitch:.05+.012*i,tint:[C(.86,.94,.62),C(.74,.86,.52),C(.96,.98,.72)][i%3]})
 for(let i=0;i<m_;i++){
  const a=i*2.39996+.8*r(),q=.05+.25*sqrt((i+.4)/m_),h=.50+.40*r()-.35*q,e:P3=[q*sin(a),y+h,q*cos(a)],m:P3=[e[0]*.35,y+h*.55,e[2]*.35]
  k.rod(stalk,[.03*sin(a),y,.03*cos(a)],m,.0055,.005,4);k.rod(stalk,m,e,.005,.0036,4);head(g,e,[sin(a)*.8,.7,cos(a)*.8],i%5===4&&what!=='daisy'?'daisy':what,d,.92)
  l.twig('bayT',m[0],m[1],m[2],[sin(a+1.5),.7,cos(a+1.5)],.28,r()*3,{ao:.8,sway:.4,tint:green[i%3]})
 }
 for(let i=0;i<(few<.6?0:5);i++){const a=i*2.4+r();l.tuft('foxgloves',.10*sin(a),y+.24,.10*cos(a),.15,.40*(.8+.4*r()),2,{bloom:true,tint:(i%3===2?bud:d[i%2]).clone(),sway:.5,ao:.92})}
}
// Falls over the long edges of its box, further here than there.
const over_=({l,r}:G,y:number,d:readonly T.Color[])=>{for(let i=0;i<24;i++){const s=i%2?1:-1,x=((i+.5)/24*2-1)*.44+.03*(r()-.5),q=.16+.16*r()*(.5+.5*sin(x*9+s));l.card(i%3?'vine':'cascade',x,y+.02-q*.78,s*(.165+.03*r()),.20,q*1.15,{yaw:s>0?.5*(r()-.5):PI+.5*(r()-.5),pitch:-.16,ao:.66+.3*r(),sway:.4,tint:green[i%3],n:[0,.6,s*.8]});if(i%3===1)l.face('petunias',x,y-.06-.1*r(),s*.20,[.2*(r()-.5),.4,s],.10,r()*6.3,{bloom:true,tint:d[0].clone(),ao:.9,sway:.4,n:[0,.6,s*.8]})}
 for(const s of [-1,1])for(let j=0;j<2;j++)l.card('vine',s*.48,y-.10,-.07+.14*j,.17,.24+.08*r(),{yaw:s*PI/2,pitch:-.14,ao:.75,sway:.4,tint:green[1],n:[s*.8,.6,0]})}
// ---- how the six grass shows are dressed ----
// Read off photographs of their Grands Prix. A mound at an angle of one's own, set down at x, z.
const lay=(g:G,x:number,z:number,yaw:number,s:number,fn:(g:G)=>void)=>{const l=new Leaves(g.l.low,1,g.l.fine);l.r=g.l.r;g.k.in(x,0,z,()=>fn({...g,l}),{ry:yaw,s});g.l.take(l,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(s,s,s)).setPosition(x,0,z))}
// Masses of small heads that touch, a finger's breadth of leaf between them.
const carpet=(q:Habit,much=1.5,s=.86):Habit=>({...q,s:q.s*s,n:round(q.n*much),up:q.up&&q.up*.7})
// A tray of the nursery: black plastic, the rim turned over, half of it under what hangs from it.
function flat({k}:G,m:Mat,a:number,b:number,h=.13){
 k.box(m,0,(h-sunk)/2,0,2*a,h+sunk,2*b,{b:.010});if(!k.low){for(const e of [-1,1]){k.box(m,0,h-.004,e*(b-.004),2*a+.024,.020,.024,{b:.004});k.box(m,e*(a-.004),h-.004,0,.024,.020,2*b-.024,{b:.004})}}
 k.box(soil,0,h+.004,0,2*a-.05,.010,2*b-.05,{b:0});return h
}
const plastic=(paint:number)=>painted(paint,{rough:.52,wear:.04}),tub_=(g:G,m:Mat,r:number,h:number)=>{g.k.turn(m,[[r*.76,-sunk],[r*.78,.01],[r*.96,h-.03],[r*1.05,h-.026],[r*1.05,h],[r*.96,h],[r*.93,h-.04]],0,0,0,{n:g.k.low?8:14});g.k.turn(mulch,[[r*.93,0],[0,.012]],0,h-.035,0,{n:10});return h-.03}
// Spotted laurel: long pointed leaves, the young ones more yellow than green, open enough to look into.
function aucuba(g:G,x:number,z:number,h:number,R:number,yellow:number){
 const {k,l,r}=g;k.ball(inside,x,h*.42,z,[R*.46,h*.30,R*.46],7);for(let i=0;i<5;i++){const a=i*2.4;k.rod(M('bark',0x56603a,{wear:.05}),[x+.03*cos(a),.05,z+.03*sin(a)],[x+R*.5*cos(a),h*.62,z+R*.5*sin(a)],.008,.005,5)}
 const p1=6*r(),p2=6*r();for(let i=0,n=round(150*R*h/.34);i<n;i++){
  // No nurseryman has cut it: five or six shoots stand out of the bush, each with its own height, and between them one looks in.
  const t=(i+.5)/n,a=i*2.39996+.8*r(),lobe=.74+.30*sin(2*a+p1)*sin(3*a+p2)+.24*max(0,sin(5*a+p2+7*t)),y=(.10+.88*t**.85)*(.88+.16*lobe),c=sin(PI*min(1,.22+.70*y))**.7*lobe,q=R*c*(.50+.52*r()),out=min(1,q/(R*max(.2,c))),young=(.34+max(0,out-.55)*2.0)*yellow*(.5+r()),f=.90+.40*r()
  l.twig('bayT',x+q*cos(a)*.62,h*y*.92,z+q*sin(a)*.62,[cos(a)*(.9-.5*y),.45+.6*y,sin(a)*(.9-.5*y)],.62+.30*r(),r()*PI,{ao:min(1,.30+.62*out*(.5+.5*y)),sway:.3,n:[cos(a)*.75,.5+.4*y,sin(a)*.75],tint:C(f*(1+1.10*young),f*(1+.72*young),f*(1-.20*young))})
 }
}
// A crown on a bare stem, tied to a cane. In the nursery it was cut to a ball in March, and now it is June.
const standard=({k,l,r}:G,x:number,z:number,h:number,R:number,y=.24)=>{
 k.rod(M('bark',0x6a5a45,{wear:.05}),[x,y-.02,z],[x+.02,h-R*.5,z+.01],.013,.010,6);if(!k.low)k.rod(M('reed',0xb39a62,{wear:.1}),[x+.03,y-.02,z-.01],[x+.035,h-R*.4,z],.006,.005,4)
 // The dark one sees between the leaves is well inside: the outline is leaves all round, below as well as above.
 k.ball(inside,x+.02,h,z,[R*.74,R*.72,R*.74],l.low?7:10)
 const at=(s:number,a:number,q:number)=>{const c=sqrt(max(0,1-s*s));return {d:[c*cos(a),s,c*sin(a)] as P3,p:[x+.02+q*c*cos(a),h+q*s*.96,z+q*c*sin(a)] as P3}}
 for(let i=0,n=round((l.low?900:3300)*R*R);i<n;i++){
  const s=1-2*((i*.754878+.3)%1),a=6.28319*((i*.569840)%1)+.5*r(),lump=.045*sin(3*a+4*s)+.035*sin(5*a-7*s+1),q=R*(.80+lump+.10*r()),{d,p}=at(s,a,q),f=.80+.34*r(),k_=.5+.5*s
  l.twig(i%5<3?'boxS':'boxT',...p,[d[0]*.75+(r()-.5)*1.1,d[1]*.75+.12+(r()-.5)*1.0,d[2]*.75+(r()-.5)*1.1],(l.low?.62:.40)+.18*r(),r()*PI,{out:d,ao:min(1,.46+.34*k_+.30*r()*(q/R)),sway:.08,n:[d[0],d[1]*.9+.12,d[2]],tint:C(f*(.98+.10*k_),f*(1+.06*k_),f*.86)})
 }
 // What has grown since: longer shoots, more of them on top.
 if(!l.low)for(let i=0,n=round(330*R*R);i<n;i++){const s=1-1.75*((i+.5)/n)**1.15,a=i*2.39996+.5*r(),f=.98+.34*r(),{d,p}=at(s,a,R*(.86+.08*r()));l.twig('boxS',...p,[d[0]*.8+(r()-.5)*.6,s*.7+.45+(r()-.5)*.4,d[2]*.8+(r()-.5)*.6],.36+.26*r(),r()*PI,{ao:.95,sway:.14,n:[d[0],s*.9+.2,d[2]],tint:C(f*1.12,f*1.12,f*.80)})}
}
// Cone flowers and what else stands on long stalks over its leaves.
const tallMix=(g:G,y:number,a:number,b:number,h:number,dye:readonly T.Color[],n:number)=>{const {k,l,r}=g;for(let i=0;i<n;i++){const u=(2*((i*.618034+.1*r())%1)-1)*a,w=(2*((i*.7549+.1*r())%1)-1)*b,H=h*(.62+.46*r()),e:P3=[u*1.15+.05*(r()-.5),y+H,w*1.15+.05*(r()-.5)];k.rod(stalk,[u*.7,y,w*.7],e,.0042,.0032,4);head(g,e,[u,.8,w],'daisy',dye,.52);l.twig('bayT',u*.85,y+H*.45,w*.85,[u*2+(r()-.5),.6,w*2+(r()-.5)],.26,r()*3,{ao:.75,sway:.4,tint:green[i%3]})}for(let i=0;i<26;i++)l.tuft('broad',(2*((i*.618)%1)-1)*a,y-.02,(2*((i*.7549)%1)-1)*b,.18,h*.40,1,{tint:green[i%3]})}
// Sword fern as it leaves a glasshouse in July: a hill of narrow fronds an arm long, upright in the middle, the outer ones with their tips on the sand. `s` is half its width.
const under=painted(0x3f5226,{rough:1,wear:0})
const sword=(l:Leaves,r:()=>number,x:number,y:number,z:number,s:number,n:number)=>{for(let i=0;i<n;i++){
 const t=(i+.5)/n,a=i*2.39996+.8*r(),q=.02+.17*sqrt(t)*r(),long=s*(1.02+.36*r()),f=(.62+.46*r())*(1.16-.34*t),old=r()
 l.folded('boston',x+q*sin(a),y+.05*(1-t),z+q*cos(a),a+.4*(r()-.5),1.46-.96*t+.24*(r()-.5),long,long*(.17+.05*r()),1.25+.8*r(),.16+.3*r(),{ao:.52+.46*(1-t)*(.6+.4*r()),sway:.3,joints:l.fine<.3?3:4,part:halves[floor(r()*4)],tint:old>.95?C(4.6*f,1.8*f,1.6*f):C((2.25+.8*r())*f,(1.46+.14*r())*f,(.95+.4*r())*f)})}}
// The heads of a panicle hydrangea stand up on their stems like cones of ice, a hand long: lime where they are young, cream below.
const lime=[C(.74,.79,.44),C(.82,.85,.56)],cream=[C(.92,.90,.70),C(.80,.83,.52)]
const panicle=(l:Leaves,r:()=>number,x:number,y:number,z:number,lean:number,yaw:number,size:number)=>{
 const a=lean*sin(yaw),b=lean*cos(yaw),dye=r()<.6?lime:cream,far=l.low||l.fine<.3
 if(far){for(const [t,q] of [[0,.092],[.070,.060]])l.mophead(x+a*t*size,y+t*size,z+b*t*size,q*size,[a+.5*(r()-.5),.7,b+.5*(r()-.5)],dye,.24+.12*r());return}
 // A dark core that closes below, and over it sprays of flowers as large as they grow: the lowest turn in under the head, the tip is one small spray.
 for(const [t,q] of [[.010,.070],[.068,.048]])l.knob('hydrangeas',x+a*t*size,y+t*size,z+b*t*size,q*size,[a+.4*(r()-.5),.8,b+.4*(r()-.5)],{ao:.62,sway:.25,whole:true,tint:tone.copy(dye[1]).multiplyScalar(.62).clone()})
 const was=l.casts;l.casts=false
 for(let i=0,n=round(23*size);i<n;i++){const t=(i+.5)/n,w=i*2.39996+.7*r(),R=.080*min(1,.66+1.9*t)*(1-.80*t*t)*(.88+.22*r()),up=-.62+1.75*t,h=-.030+.142*t,k=(.80+.22*t)*(.90+.24*r()),j=.55,s=(.098-.032*t)*(.88+.30*r());l.face(r()<.5?'floretA':r()<.5?'floretB':'floretC',x+(a*h+R*sin(w))*size,y+h*size,z+(b*h+R*cos(w))*size,[sin(w)+j*(r()-.5),up+j*(r()-.5),cos(w)+j*(r()-.5)],s*size,r()*6.3,{bloom:true,sway:.25,ao:.58+.40*t+.16*r(),tint:tone.copy(dye[0]).lerp(dye[1],r()).multiplyScalar(k).clone(),n:[sin(w)*.8,up*.6+.25,cos(w)*.8]})}
 l.casts=was}
const snow=[C(1.20,1.18,1.08),C(1.08,1.08,.94)],plum=[C(.30,.035,.13),C(.42,.06,.20)]
// What each show does with a role. Nothing here is wider than `reach` and `half` say.
const grass:Record<'flat'|'cushion'|'fir'|'pan'|'saucer'|'rattan'|'bank'|'nursery'|'attic'|'canes'|'marte',(g:G,role:Role,f:Florist,first:readonly T.Color[],second:readonly T.Color[])=>void>={
 // Versailles: everything stands in the sand itself and grows into its neighbour, so a bank is one hill of fern with the white on top.
 bank(g,role,f,first,second){
  const {k,l,r}=g,few=k.low?.5:l.fine<.3?.6:1,blue=f.colours[1]==='blue',rose=f.colours[1]==='pink'
  const leafy=(x:number,z:number,s:number,n:number)=>{k.ball(under,x,s*.10,z,[s*.50,s*.42,s*.50],k.low?6:9);sword(l,r,x,.02,z,s,round(1.5*n*few))}
  // Leaves up to the heads, and the heads side by side on top, the outer ones lower and leaning out.
  const white=(x:number,z:number,h:number,R:number,n:number)=>{k.ball(under,x,h*.30,z,[R*.34,h*.34,R*.34],k.low?6:9);sword(l,r,x,h*.24,z,R*1.30,round(56*few));foliage(l,[x,.12,z],[R*.92,h*.80,R*.92],round(150*few),.150,{from:-.2,droop:.7,tint:C(1.45,1.5,.85)})
   for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.39996+.5*r(),q=R*.98*sqrt(t);panicle(l,r,x+q*sin(a),h*(1-.30*t*t)-.05+.09*(r()-.5),z+q*cos(a),.10+.38*t,a,.90+.34*r())}}
  // What has colour: coneflowers in yellow and orange, stonecrop in rose, or a blue one, between the green and the white.
  const spot=(x:number,z:number,R:number,y:number)=>lay(g,x,z,r()*6,1,u=>mound(u,y,R,.14,R*.8,false,blue?{...habits.lavender,s:.22,n:80,tint:C(1.3,1.35,1.0)}:{...carpet(rose?habits.lantana:habits.mum,rose?1.2:.8,rose?1.1:.70),tint:C(1.5,1.55,.8)},rose?[C(1.0,.52,.62),C(1.08,.72,.76)]:blue?second:[C(1.10,.66,.03),C(1.08,.42,.02)]))
  const globe=(x:number,z:number,h:number,R:number)=>{k.rod(M('bark',0x9a8060,{wear:.05}),[x,.1,z],[x+.02,h,z],.011,.009,k.low?4:6);lay(g,x+.02,z,0,1,u=>clipped(u,h+R*.8,R,k.low?60:330,under))}
  if(role==='filler')leafy(0,0,.42,104)
  else if(role==='low')leafy(0,0,.30,60)
  else if(role==='shrub'){white(0,-.02,.80,.31,k.low?9:15);for(let i=0;i<3;i++)leafy(.24*cos(i*2.1+.4),.24*sin(i*2.1+.4),.34,34)}
  else if(role==='bush'){white(-.20,-.04,.84,.30,k.low?8:14);white(.27,.02,.74,.27,k.low?7:11);lay(g,.02,.30,0,1,u=>clipped(u,.36,.19,k.low?40:210,under));for(let i=0;i<4;i++)leafy(.40*cos(i*1.57+.5),.38*sin(i*1.57+.5),.38,36)}
  else if(role==='stems'){leafy(-.12,-.05,.38,44);leafy(.16,.04,.36,36);spot(.02,.03,.24,.30)}
  else if(role==='tall'){white(-.16,-.08,.72,.22,k.low?5:8);globe(.10,.06,.94+.12*r(),.135);leafy(.08,.12,.38,50);leafy(-.18,-.02,.36,40)}
  else if(role==='ball'){lay(g,0,0,0,1,u=>clipped(u,.33,.24,k.low?70:300,under));for(let i=0;i<3;i++)leafy(.20*cos(i*2.1),.20*sin(i*2.1),.32,30)}
  // A bed of geraniums in the colours of the flag: this one red, this one white.
  else{const red=role==='spill';mound(g,.03,.50,.30,.25,true,{...carpet(habits.geranium,1.6,.96),ls:.12,tint:C(1.2,1.25,.9)},red?[C(.86,.020,.022),C(.96,.05,.04)]:[C(1.16,1.16,1.12),C(1.04,1.06,1.06)])}
  void first
 },
 // Aachen: trays pushed together till no lawn shows between them, the same flower in all of them, spotted laurel behind.
 flat(g,role,f,first,second){
  const m=plastic(f.paint),bloom=habits[f.mass as Exclude<Bloom,'hydrangea'>],side=habits[f.low as Exclude<Bloom,'hydrangea'>],pair=(q:Habit,d:readonly T.Color[],h:number)=>{for(const s of [-1,1])lay(g,s*.235,.012*s,.05*s,1,u=>mound(u,flat(u,m,.228,.185)-.02,.262,h,.225,false,carpet(q),d))}
  if(role==='mass')pair(bloom,first,.21);else if(role==='spill')pair(side,second,.20)
  else if(role==='low')lay(g,0,0,0,1,u=>mound(u,flat(u,m,.17,.14,.10)-.02,.20,.13,.18,false,carpet(side,1.3,.8),second))
  else if(role==='bush'){if(f.filler==='fern'){for(const s of [-1,1])lay(g,s*.22,.05*s,s,1,u=>{tub_(u,m,.13,.20);fern(u.l,u.r,.17,.56,30)})}else{tub_(g,m,.17,.22);aucuba(g,-.14,.03,1.18,.47,f.greens[1]>1.3?1:.35);aucuba(g,.32,-.09,.88,.38,f.greens[1]>1.3?1:.3)}}
  else if(role==='shrub'){tub_(g,m,.16,.22);aucuba(g,0,0,.98,.42,f.greens[1]>1.3?1:.3)}
  // At the fences in yellow no crown on a stem stands: the bush itself is as high as the wing.
  else if(role==='tall'){if(f.greens[1]>1.3){tub_(g,m,.19,.25);aucuba(g,-.06,.02,1.52,.56,1);aucuba(g,.36,.10,1.05,.40,.9)}else if(f.tall==='topiary'){tub_(g,m,.16,.24);standard(g,0,0,1.52,.27)}else talls[f.tall](g,tub_(g,m,.17,.26))}
  else if(role==='stems'){lay(g,0,0,0,1,u=>{const y=flat(u,m,.24,.17);if(f.colours[1]==='rose'||f.colours[0]==='rose')tallMix(u,y,.22,.15,.66,[C(.62,.22,.36),C(.74,.38,.48)],17);else{for(let i=0;i<14;i++)u.l.tuft(i%3?'feathergrass':'sedge',.20*sin(i*2.4)*(i/14),y-.01,.13*cos(i*2.4)*(i/14),.40,.72*(.75+.4*u.r()),2,{pitch:.10,tint:[C(.90,.96,.66),C(.78,.88,.56),C(1,1,.76)][i%3]});mound(u,y-.02,.24,.12,.19,false,carpet(side,.9,.8),second)}})}
  else if(role==='ball')ball(g,0,.27,0,.28);else lay(g,0,0,0,1,u=>{tub_(u,m,.14,.18);fern(u.l,u.r,.15,.50,32)})
 },
 // Calgary: chrysanthemums as every garden centre has them in September, each a dome of its own, five or six in a heap.
 cushion(g,role,f,first,second){
  const m=plastic(f.paint),dome=(x:number,z:number,R:number,d:readonly T.Color[],h=.18)=>lay(g,x,z,g.r()*6,1,u=>{const y=tub_(u,m,R*.62,h);mound(u,y-.03,R,R*.86,R,false,{...carpet(habits.mum,1.7,.70),ln:210},d)})
  if(role==='mass'){dome(-.30,.02,.21,first);dome(.03,-.03,.23,first,.22);dome(.34,.03,.20,first)}
  else if(role==='spill'){dome(-.29,-.01,.20,second);dome(.05,.04,.21,first,.20);dome(.35,-.02,.19,second)}
  else if(role==='bush'){dome(-.26,.10,.23,first);dome(.20,.17,.21,second);dome(-.02,-.17,.24,first,.34);dome(.30,-.14,.20,first,.26)}
  else if(role==='low')dome(0,0,.17,second,.12)
  else if(role==='shrub'){const y=vessel(g.k,'cask',0x7d5636,'deep');mound(g,y,.29,.26,.29,false,carpet(habits.geranium,1.5,.9),petals.red)}
  else if(role==='stems'){const y=vessel(g.k,'cask',0x7d5636,'round');for(let i=0;i<20;i++)g.l.tuft(i%4?'feathergrass':'sedge',.09*sin(i*2.4)*(i/20+.2),y-.01,.09*cos(i*2.4)*(i/20+.2),.52,.86*(.72+.4*g.r()),2,{pitch:.05+.012*i,tint:[C(.92,.72,.62),C(.80,.86,.58),C(1.05,.90,.74)][i%3]})}
  else if(role==='tall')talls[f.tall](g,vessel(g.k,'cask',0x6f4c30,'deep'));else if(role==='ball')dome(0,0,.24,first,.22);else fillers.sedge(g)
 },
 // Hickstead: young firs out of the wood behind the house, as they come, and clipped hedge in lengths. Hardly a flower.
 fir(g,role,f,first){
  const one=(x:number,z:number,h:number)=>lay(g,x,z,g.r()*6,1,u=>{spruce(u,0,-.03,0,h);foliage(u.l,[0,.02,0],[.12,.05,.12],8,.10,{name:'ivy',from:-.2,wide:1.1,droop:.5})})
  if(role==='tall')one(0,0,1.72);else if(role==='bush'){one(-.17,.03,1.16);one(.21,-.09,.88);one(.09,.21,.62)}else if(role==='shrub')one(0,0,1.28);else if(role==='stems')one(0,0,.96);else if(role==='low')one(0,0,.40)
  else if(role==='mass'||role==='spill'){g.k.box(inside,0,.18,0,.80,.36,.24,{b:.05});const {l,r}=g,lean=(r()-.5)*.05
   // A length of box out of the nursery: cut in May, and since then every shoot has gone its own way. The new wood is lighter and stands out of it.
   for(let i=0,m=l.low?80:380;i<m;i++){const side=r(),new_=r()<.30,u=2*r()-1,v=r(),end=side>.84,top=!end&&side<.30,e=i%2?1:-1,wave=1+.09*sin(u*7+lean*90)+.06*sin(u*17+v*5),x=end?e*.43*wave:u*.44,y=top?.42*wave+lean*u:.02+.40*v,z=end?.15*(2*v-1):top?.16*(2*v-1):e*.165*wave,n:P3=end?[e,.25,0]:top?[u*.2,1,.2*(2*v-1)]:[u*.2,.25,e],f_=(.62+.55*r())*(top?1.12:.70+.36*v)
    l.twig(new_?'boxS':'boxT',x-n[0]*.05,y-n[1]*.05,z-n[2]*.05,[n[0]+(r()-.5)*1.1,n[1]+.3+(r()-.5)*.8,n[2]+(r()-.5)*1.1],(l.low?.66:new_?.32:.38)+.18*r(),r()*PI,{ao:min(1,.45+.45*v+(top?.4:0)),sway:.08,n,out:n,tint:new_?C(f_*1.5,f_*1.45,f_*.8):C(f_*1.02,f_*1.06,f_*.78)})}
   if(role==='spill')for(let i=0;i<12;i++)l.face('petunias',(2*((i*.618)%1)-1)*.44,.47,(2*((i*.31)%1)-1)*.15,[r()-.5,1,r()-.3],.10,r()*6.3,{bloom:true,tint:first[i%2].clone(),ao:1,sway:.1})}
  else if(role==='ball')ball(g,0,.27,0,.28);else fillers.sedge(g)
 },
 // Hamburg: grey baskets of willow in rows, whatever is green and stands well in them: spindle, photinia, grasses, now and then a hydrangea.
 rattan(g,role,f,first,second){
  const willow=M('wicker',f.paint,{rough:.90,wear:.30}),crib=(R:number,h:number)=>{g.k.turn(willow,[[R*.80,-sunk],[R*.84,.02],[R*.97,h*.55],[R,h-.03],[R*1.06,h-.024],[R*1.07,h],[R*.98,h+.004],[R*.93,h-.05]],0,0,0,{n:g.k.low?10:18});g.k.turn(mulch,[[R*.94,0],[0,.02]],0,h-.05,0,{n:12});return h-.05},put=(x:number,z:number,R:number,h:number,fn:(u:G)=>void)=>lay(g,x,z,g.r()*6,1,u=>{u.k.turn(willow,[[R*.80,-sunk],[R*.84,.02],[R*.97,h*.55],[R,h-.03],[R*1.06,h-.024],[R*1.07,h],[R*.98,h+.004],[R*.93,h-.05]],0,0,0,{n:u.k.low?10:18});u.k.turn(mulch,[[R*.94,0],[0,.02]],0,h-.05,0,{n:12});at(u,h-.09,fn)})
  const spindle=(h:number,R:number,y=1.1)=>(u:G)=>aucuba(u,0,0,h,R,y),reeds=(n:number,H:number)=>(u:G)=>{for(let i=0;i<n;i++)u.l.tuft(i%4===1?'sedge':'grass',.10*sin(i*2.4)*(i/n+.2),0,.10*cos(i*2.4)*(i/n+.2),.46,H*(.74+.4*u.r()),2,{pitch:.06+.014*i,tint:[C(.92,1.02,.70),C(.80,.92,.60),C(1.04,1.06,.78)][i%3]})}
  if(role==='mass'){put(-.26,0,.195,.30,spindle(.44,.25));put(.24,.02,.20,.31,f.colours[0]==='blue'?u=>hortensia(u,[0,-.02,0],[.27,.26,.27],first,{heads:13,size:.8,age:.2}):spindle(.38,.24,.5))}
  else if(role==='spill'){put(-.25,.01,.19,.28,u=>mound(u,0,.22,.15,.22,false,carpet(habits.geranium,1.2,.8),first));put(.25,-.02,.20,.31,spindle(.42,.24,.9))}
  else if(role==='bush'){put(-.17,.10,.20,.31,spindle(.56,.27,.8));put(.22,-.10,.21,.34,reeds(16,.74));put(.16,.27,.15,.22,u=>mound(u,0,.17,.12,.17,false,carpet(habits.petunia,1.2,.76),second))}
  else if(role==='shrub'){crib(.21,.34);at(g,.26,spindle(.70,.26,.6))}else if(role==='stems'){crib(.19,.32);at(g,.26,reeds(18,.86))}
  else if(role==='tall'){crib(.22,.36);at(g,.28,u=>{aucuba(u,0,0,1.26,.25,.25);aucuba(u,.06,.02,.74,.24,.5)})}
  else if(role==='low')put(0,0,.145,.17,u=>mound(u,0,.16,.10,.16,false,carpet(habits.petunia,1.2,.74),second));else if(role==='ball'){crib(.21,.30);at(g,.24,u=>ball(u,0,.20,0,.22))}else{crib(.17,.26);at(g,.22,u=>fern(u.l,u.r,0,.46,26))}
 },
 // Dublin: wide pans of red clay with everything in them that was in flower that week, and more of it over the edge.
 pan(g,role,f,first,second){
  const clay=M('clay',f.paint,{rough:.86,wear:.5}),pan=(R:number,h:number)=>{g.k.turn(clay,[[R*.66,-sunk],[R*.68,.01],[R*.90,h*.62],[R*.99,h-.03],[R*1.03,h-.025],[R*1.03,h],[R*.96,h],[R*.93,h-.04]],0,0,0,{n:g.k.low?12:22});g.k.turn(mulch,[[R*.93,0],[0,.02]],0,h-.045,0,{n:12});return h-.03}
  const mixed=(R:number,h:number,y:number,d:readonly T.Color[])=>{mound(g,y-.02,R*.92,h,R*.92,false,carpet(habits.geranium,1.1,.78),d);const {l,r}=g;for(let i=0,n=round(150*R);i<n;i++){const a=i*2.39996,q=R*(.72+.42*r()),s=.5+.5*r();l.card('daisies',q*cos(a)*.86,y-.10+.10*s,q*sin(a)*.86,.17,.20,{yaw:-a+PI/2+(r()-.5),pitch:.45+.5*r(),bloom:true,tint:snow[i%2].clone().multiplyScalar(.86+.2*r()),ao:.86,sway:.5,n:[cos(a)*.7,.7,sin(a)*.7]})}for(let i=0;i<9;i++){const a=i*2.4;l.card(i%3===1?'ivy':'cascade',R*.95*cos(a),y-.17,R*.95*sin(a),.24,.26,{yaw:PI/2-a,pitch:-.2,ao:.7,sway:.4,tint:green[i%3],n:[cos(a)*.8,.5,sin(a)*.8]})}}
  const spikes=(y:number,n:number,H:number)=>{const {l,r}=g;for(let i=0;i<n;i++){const a=i*2.4,q=.07*sqrt(i/n);l.card('salvia',q*cos(a),y,q*sin(a),.17,H*(.74+.4*r()),{yaw:r()*6.3,pitch:.12*(r()-.2),bloom:true,tint:plum[i%2].clone(),ao:.95,sway:.5,n:[cos(a)*.4,.8,sin(a)*.4]})}}
  if(role==='bush'){const y=pan(.36,.20);mixed(.40,.20,y,first);spikes(y+.08,12,.52)}else if(role==='shrub'){const y=pan(.27,.19);mixed(.30,.17,y,first);spikes(y+.06,8,.44)}
  else if(role==='stems'){const y=pan(.20,.22);mixed(.23,.14,y,second);spikes(y+.04,10,.58)}else if(role==='ball')ball(g,0,.27,0,.28)
  else if(role==='mass'||role==='spill'){const y=vessel(g.k,'clay',f.paint,'long');mound(g,y,.47,.17,.20,true,carpet(role==='mass'?habits.geranium:habits.petunia,1.45,.84),role==='mass'?first:second);over_(g,y,second)}
  else if(role==='low'){const y=pan(.155,.12);mound(g,y-.02,.18,.12,.18,false,carpet(habits.petunia,1.3,.76),second)}
  else if(role==='tall')talls[f.tall](g,vessel(g.k,'clay',f.paint,'deep'));else fillers[f.filler](g)
 },
 // St. Gallen: flat bowls of washed concrete a metre wide, chrysanthemums in them in one colour, a barrow or two, and young trees in black pots.
 saucer(g,role,f,first,second){
  const {k}=g,stone=M('stone',f.paint,{rough:.94,wear:.35}),bowl=(R:number,h:number)=>{k.turn(stone,[[R*.42,-sunk],[R*.42,.02],[R*.55,.045],[R*.93,h-.045],[R,h-.02],[R,h],[R*.95,h],[R*.90,h-.045]],0,0,0,{n:k.low?12:26});k.turn(mulch,[[R*.92,0],[0,.02]],0,h-.045,0,{n:14});return h-.03}
  const low_=(R:number,h:number,y:number,d:readonly T.Color[])=>mound(g,y+.015,R*.93,h,R*.93,false,{...carpet(habits.mum,1.75,.74),ln:210,ls:.085},d)
  if(role==='bush'){const y=bowl(.47,.25);low_(.45,.17,y,first)}else if(role==='shrub'){const y=bowl(.33,.22);low_(.32,.12,y,second);at(g,y-.03,u=>aucuba(u,0,0,.66,.19,.12))}
  else if(role==='low'){const y=bowl(.165,.11);low_(.16,.08,y,second)}
  else if(role==='mass'){const w=painted(0xeef0ee,{rough:.5,wear:.22});k.box(w,0,.15-sunk/2,0,.94,.30+sunk,.36,{b:.006});if(!k.low)for(const e of [-1,1])k.box(w,e*.485,.15,0,.045,.34,.40,{b:.004});k.box(soil,0,.302,0,.88,.010,.30,{b:0});mound(g,.28,.46,.15,.19,true,{...carpet(habits.mum,1.4,.74),ln:170},second)}
  else if(role==='spill'){
   // The barrow: boards gone grey, one wheel with an iron tyre, the handles towards the wing.
   const wood=M('oak',0x5a4632,{rough:.86,wear:.7}),tyre=iron(0x2d2a28,{wear:.6});k.skin(wood,2,2,(u,v)=>[-.22+.50*u,.30+.17*v,-.15-.05*v],{t:.018});k.skin(wood,2,2,(u,v)=>[-.22+.50*u,.30+.17*v,.15+.05*v],{t:.018});k.box(wood,.03,.295,0,.50,.020,.31);k.box(wood,-.225,.385,0,.020,.18,.35,{rz:.12});k.box(wood,.285,.385,0,.020,.18,.35,{rz:-.25})
   for(const s of [-1,1]){k.rod(wood,[.44,.20,s*.045],[-.47,.44,s*.17],.017,.015,6);k.rod(wood,[-.16,.30,s*.14],[-.20,-.02,s*.15],.016,.014,5)}k.in(.42,.185,0,()=>{k.turn(tyre,[[.170,-.014],[.185,-.014],[.185,.014],[.170,.014],[.170,-.014]],0,0,0,{n:k.low?10:20});for(let i=0;i<4;i++)k.rod(wood,[.168*cos(i*PI/4),0,.168*sin(i*PI/4)],[-.168*cos(i*PI/4),0,-.168*sin(i*PI/4)],.009,.009,4)},{rx:PI/2})
   lay(g,.03,0,0,1,u=>mound(u,.42,.29,.17,.21,true,{...carpet(habits.mum,1.5,.74),ln:170},first))
  }
  else if(role==='tall'||role==='stems'){const y=tub_(g,plastic(0x1b1d1e),.17,.28);at(g,y-.06,u=>role==='tall'?(aucuba(u,0,0,1.42,.27,.2),aucuba(u,.07,.03,.90,.25,.1)):aucuba(u,0,0,.92,.27,.15))}
  else if(role==='ball')ball(g,0,.27,0,.28);else fillers[f.filler](g)
 },
 // Markopoulo, as at the championship of 2012 and the festivals after it: oleanders and young laurels in baskets as high as a table, balls of box three in a
 // row, all the rest in the thin black pots they were sold in.
 attic(g,role,f,first){
  const willow=M('wicker',f.paint,{rough:.90,wear:.45}),black=painted(0x191a1b,{rough:.62,wear:.22})
  const pot=(u:G,R:number,h:number)=>{u.k.turn(black,[[0,-sunk],[R*.74,-sunk],[R*.76,.01],[R*.96,h-.045],[R*1.04,h-.04],[R*1.05,h],[R*.97,h],[R*.94,h-.03]],0,0,0,{n:u.k.low?9:16});u.k.turn(mulch,[[R*.94,0],[0,.015]],0,h-.035,0,{n:10});return h-.04}
  const box=(x:number,z:number,s:number)=>lay(g,x,z,g.r()*6,s,u=>{const y=pot(u,.135,.23);ball(u,0,y+.15,0,.185)})
  const loose_=(x:number,z:number,s:number,h:number,R:number,tint:T.Color)=>lay(g,x,z,g.r()*6,s,u=>{const y=pot(u,.15,.26);at(u,y-.03,v=>shrub(v,[0,0,0],h,R,{size:.72,slim:.35,full:1.05,stems:3,tint}))})
  // An oleander is thin at the foot and carries its flowers on the last hand's breadth of its shoots.
  const rose=(u:G,y:number,h:number,R:number,n:number)=>{at(u,y-.04,v=>{shrub(v,[0,0,0],h,R,{size:.86,slim:-.25,full:.80,stems:4,tint:C(.92,1.0,.86)});for(let i=0;i<n;i++){const a=i*2.39996+v.r(),q=R*(.45+.55*v.r()),Y=h*(.66+.32*v.r());for(let j=0;j<2;j++)v.l.face('oleanders',q*cos(a)+.03*sin(j*2),Y+.02*j,q*sin(a)+.03*cos(j*2),[cos(a)*.6+(v.r()-.5)*.6,.7,sin(a)*.6+(v.r()-.5)*.6],.042+.022*v.r(),v.r()*6.3,{bloom:true,tint:first[(i+j)%first.length].clone(),ao:.95,sway:.4,n:[cos(a)*.6,.8,sin(a)*.6]})}})}
  const basket=(R:number,h:number)=>{g.k.turn(willow,[[R*.90,-sunk],[R*.92,.02],[R*.99,h*.5],[R*1.02,h-.05],[R*1.09,h-.04],[R*1.10,h],[R*.99,h+.004],[R*.94,h-.06]],0,0,0,{n:g.k.low?12:24});for(const y of [.05,h*.52])g.k.turn(willow,[[R*.97,y-.022],[R*1.05,y],[R*.99,y+.022]],0,0,0,{n:g.k.low?12:24});g.k.turn(mulch,[[R*.95,0],[0,.02]],0,h-.06,0,{n:12});return h-.06}
  if(role==='tall')rose(g,basket(.24,.56),1.04,.27,g.k.low?4:9);else if(role==='mass'||role==='spill')for(const [x,z,s] of [[-.31,.01,1],[0,-.02,1.05],[.31,.02,.97]] as const)box(x,z,s)
  else if(role==='bush'){loose_(-.15,.03,1,.86,.27,C(.90,.96,.72));loose_(.20,-.12,.92,.56,.24,C(1.0,1.02,.70))}else if(role==='shrub')loose_(0,0,1,.92,.28,C(.86,.94,.74))
  else if(role==='stems')rose(g,pot(g,.16,.28),1.02,.25,g.k.low?3:7);else if(role==='ball')box(0,0,1.28);else if(role==='low')box(0,0,.74);else loose_(0,0,.80,.44,.25,C(.94,1,.72))
 },
 // The tour on sand, Miami Beach, New York and Mexico City: sword fern as wide as one can reach, in the black pots of the nursery,
 // and a head of hydrangeas or chrysanthemums set down in the middle of it. Now and then a square planter as high as the knee.
 nursery(g,role,f,first,second){
  // Chrysanthemums come from the grower as a cushion, more flower than leaf.
  const cushion:Habit={...habits.mum,head:.039,n:285,rise:.011,ln:90,ls:.12,full:true,hang:true},black=plastic(0x17191a),square=M('plaster',f.paint,{rough:.78,wear:.28}),of=(what:Florist['mass'],d:readonly T.Color[])=>(u:G,y:number,R:number)=>{if(what==='geranium'){u.k.ball(inside,0,y+.03,0,[R*.60,R*.40,R*.60],8);hortensia(u,[0,y-.05,0],[R*1.02,R*(.78+.22*u.r()),R*.98],d,{heads:max(8,round(270*R*R)),size:.78,age:.42,spread:.34,leaves:2.4})}
   else if(what==='hydrangea'){u.k.ball(inside,0,y+.05,0,[R*.66,R*.46,R*.66],8);hortensia(u,[0,y-.05,0],[R,R*.80,R],d,{heads:max(6,round(215*R*R)),size:.94,age:d[0].g>1.1?.52:.36,spread:.6,leaves:1.7})}else mound(u,y-.03,R,R*.66,R,false,what==='mum'?cushion:{...carpet(habits[what],1.6,.86),hang:true},d)},one=of(f.mass,first),two=of(f.low,second)
  // Fronds stand in the middle and lean out to the rim, the tips nod. `hole` leaves room for the pot of flowers.
  const sword=(x:number,z:number,R:number,hole=0,h=.20)=>lay(g,x,z,g.r()*6,1,u=>{
   const {l,r,k}=u,y=tub_(u,black,.085+.17*R,h),n=round(74+220*R);k.ball(inside,0,y+.16*R,0,[R*.50,R*.38,R*.50],8)
   for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.39996+.7*r(),q=hole+(.02+.12*R)*sqrt(r()),e=1.46-1.10*t**1.10,f_=.80+.34*r();l.frond('fern',q*sin(a),y-.02,q*cos(a),R*(1.62-.22*t)*(.76+.38*r()),R*.085+.036,a,e,.85+1.25*t+.45*r(),{ao:1.10-.34*t,sway:.42,tint:C(1.22*f_*(.98+.30*(1-t)),1.28*f_*(1.0+.24*(1-t)),1.0*f_)})}
  })
  const cap=(x:number,z:number,y:number,R:number,what:typeof one)=>lay(g,x,z,g.r()*6,1,u=>what(u,y,R)),box=(w:number,h:number)=>{const {k}=g;k.box(square,0,(h-sunk)/2,0,w,h+sunk,w,{b:.012});k.box(square,0,h+.004,0,w+.012,.030,w+.012,{b:.005});k.box(mulch,0,h+.018,0,w-.06,.006,w-.06,{b:0});return h}
  if(role==='bush'){sword(0,0,.50);if(f.bloom!==undefined&&f.bloom>.9)cap(.03,.02,.76,.31,one)}
  else if(role==='shrub'){sword(0,0,.36,.05);cap(0,.01,.57,.34,one)}
  else if(role==='mass'){sword(-.25,.03,.33);sword(.27,-.02,.35);cap(.01,.05,.55,.35,one)}
  else if(role==='spill'){sword(-.30,-.03,.34);sword(.29,.03,.30);cap(-.02,-.04,.55,.31,two);tub_(g,black,.13,.26)}
  else if(role==='stems')sword(0,0,.38)
  else if(role==='low')lay(g,0,0,0,1,u=>{const y=tub_(u,black,.11,.13);two(u,y,.19)})
  else if(role==='tall'&&f.tall==='podocarp'){const y=tub_(g,black,.16,.24);podocarp(g,y,1.20,.46);lay(g,0,0,1,1,u=>fern(u.l,u.r,.20,.40,26));cap(.05,.13,.36,.21,one)}
  // A ball of box as wide as one can put both arms round, red flowers at its foot.
  else if(role==='ball'&&f.tall==='podocarp'){tub_(g,black,.17,.22);ball(g,0,.53,0,.37);if(!g.l.low){const {l,r}=g;for(let i=0;i<230;i++){const s=1-1.8*((i+.5)/230)**1.1,c=sqrt(1-s*s),a=i*2.39996+.5*r(),e=.92+.34*r();l.twig('boxS',.335*c*cos(a),.53+.335*s,.335*c*sin(a),[c*cos(a)+(r()-.5)*.7,s+.2+(r()-.5)*.5,c*sin(a)+(r()-.5)*.7],.17+.12*r()**2,r()*PI,{ao:.92,sway:.08,n:[c*cos(a),s*.9+.2,c*sin(a)],tint:C(e*1.10,e*1.12,e*.74)})}}cap(-.33,.30,.27,.20,two);cap(.30,.34,.25,.19,two)}
  else if(role==='tall'){if(f.tall==='cypress'){const y=tub_(g,black,.15,.27);at(g,y,u=>cypress(u,0,0,1.10));lay(g,0,0,1,1,u=>fern(u.l,u.r,.22,.40,22))}else{const h=box(.42,.46);at(g,h-.02,u=>fern(u.l,u.r,0,.46,34));cap(0,0,h+.17,.29,one)}}
  else if(role==='ball'){const h=box(.40,.34);cap(0,0,h+.06,.30,two)}
  else sword(0,0,.29)
 },
 // The club in Rio: what grows in the gardens round it, in pots of black plastic and of clay. Areca palms with a dozen canes
 // out of one root, red ti, snake plant as high as the hip, sword fern before them, a ball of chrysanthemums here and there.
 canes(g,role,f,first,second){
  const black=plastic(0x17191a),clay=M('clay',f.paint,{rough:.85,wear:.5}),areca=(x:number,z:number,h:number,n:number,pot=black)=>lay(g,x,z,g.r()*6,1,u=>{
   const {k,l,r}=u,y=tub_(u,pot,.13+.045*h,.17+.06*h);for(let i=0;i<n;i++){
    const a=i*2.39996+.5*r(),lean=.05+.17*(i/n),top=h*(.20+.26*r())*(1-.25*i/n),X=(.03+lean*.9)*sin(a),Z=(.03+lean*.9)*cos(a);k.rod(M('glaze',[0x9aa24c,0x7f9440,0xb3a654][i%3],{rough:.55,wear:0}),[.045*sin(a),y-.02,.045*cos(a)],[X,y+top,Z],.010+.003*h,.007,5)
    for(let j=0,m=l.low?3:5;j<m;j++){const q=j/m,f_=.86+.30*r();l.plume(X,y+top+.01*j,Z,h*(.52+.24*r()),h*(.17+.04*r()),a+(j%2?1:-1)*(.35+.75*q)*(1+.4*r()),1.42-.66*q-.12*r(),1.05+.95*q+.4*r(),11,.017+.007*h,{ao:.98-.25*q,sway:.5,tint:l.low?C(.50*f_,.60*f_,.27*f_):C((.86+.40*(1-q))*f_,(.66+.18*(1-q))*f_,.52*f_)})}}})
  const red=(x:number,z:number,h:number)=>lay(g,x,z,g.r()*6,1,u=>{const {k,l,r}=u,y=tub_(u,black,.15,.22);for(let j=0;j<5;j++){const a=j*2.4+r(),t=h*(.30+.62*((j*.618)%1)),X=.10*sin(a)*(1+j*.2),Z=.10*cos(a)*(1+j*.2);k.rod(M('bark',0x7a6a55,{wear:.1}),[X*.4,y-.02,Z*.4],[X,y+t,Z],.013,.010,5);for(let i=0,n=l.low?9:17;i<n;i++){const q=i/n;const f_=.82+.36*r();l.strap(X,y+t-.10+.12*q,Z,.27+.14*r(),.052+.022*r(),i*2.4+j,1.35-1.25*(1-q),.16+.40*r()*(1.2-q),{ao:.60+.40*q,sway:.4,tint:l.low?(q>.62?C(2.7,.34,.95):C(1.5,.26,.5)):q>.70?C(2.5*f_,.13*f_,1.5*f_):q>.3?C(1.25*f_,.10*f_,.55*f_):C(.62*f_,.20*f_,.30*f_)})}}})
  const snake=(x:number,z:number,h:number)=>lay(g,x,z,g.r()*6,1,u=>{const {l,r}=u,y=tub_(u,black,.15,.20),n=l.low?14:34;for(let i=0;i<n;i++){const q=.11*sqrt((i+.5)/n),a=i*2.39996;l.strap(q*sin(a),y-.02,q*cos(a),h*(.62+.50*r()),.046+.018*r(),a+.8*r(),1.54-.22*(i/n)-.10*r(),.02+.06*r(),{ao:.62+.34*r(),sway:.12,tint:i%4===1?C(2.1,1.25,1.9):C(.72+.3*r(),.74+.2*r(),1.05)})}})
  const sword=(x:number,z:number,R:number)=>lay(g,x,z,g.r()*6,1,u=>{const {l,r,k}=u,y=tub_(u,black,.085+.17*R,.18),n=round(60+190*R);k.ball(inside,0,y+.16*R,0,[R*.50,R*.38,R*.50],8);for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.39996+.7*r(),q=(.02+.12*R)*sqrt(r()),f_=.80+.34*r();l.frond('fern',q*sin(a),y-.02,q*cos(a),R*(1.62-.22*t)*(.76+.38*r()),R*.085+.036,a,1.46-1.10*t**1.10,.85+1.25*t+.45*r(),{ao:1.10-.34*t,sway:.42,tint:C(1.18*f_*(.96+.30*(1-t)),1.26*f_*(1.0+.24*(1-t)),.95*f_)})}})
  const mums=(x:number,z:number,R:number,d:readonly T.Color[],pot=clay)=>lay(g,x,z,g.r()*6,1,u=>{const y=tub_(u,pot,R*.72,R*.95);mound(u,y-.03,R,R*.72,R,false,carpet(habits.mum,1.5,.80),d)})
  if(role==='tall'){areca(0,.02,1.72,l_(g)?5:9);sword(.20,-.10,.26)}
  else if(role==='mass'){areca(-.24,.02,1.12,l_(g)?4:7,clay);areca(.26,-.04,1.34,l_(g)?4:7);sword(.02,.14,.28)}
  else if(role==='shrub'){red(-.05,0,.92);sword(.14,.10,.25)}
  else if(role==='stems')snake(0,0,.78)
  else if(role==='bush'){sword(0,0,.46);red(.02,-.05,.62)}
  else if(role==='spill'){sword(-.28,0,.34);mums(.30,.02,.24,second)}
  else if(role==='ball')mums(0,0,.29,first)
  else if(role==='low')mums(0,0,.17,second,black)
  else sword(0,0,.32)
 },
 // Campo Marte. `own` is the load: 0 sunflowers and croton, 1 red begonias and camellia, 2 orange ones over blue grass, 3 blue hydrangeas,
 // 4 violet azaleas and philodendron, 5 red ti, yellow croton and philodendron, and nothing in flower.
 marte(g,role,f,first,second){
  const {k,l,r}=g,own=max(0,loads[22].indexOf(f)),n_=(n:number)=>part_(n,k,l),black=plastic(0x17191a),fresh=[2.20,1.66,1.10] as const
  // House fern in plastic bags, one beside the other, so close that they are one hem and hide the cartons.
  const hem=(x0:number,x1:number,z:number,s=.235)=>{const n=max(1,round((x1-x0)/.21));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n+.03*(r()-.5),w=z+.05*(r()-.5);k.ball(inside,x,.055,w,[.085,.085,.075],k.low?5:7);fern(l,r,.075+.02*r(),s*(.84+.34*r()),n_(38),x,w,fresh,1.15)}}
  const hem_=(x0:number,x1:number,z:number,h:number)=>{if(own===2)threads(l,(x0+x1)/2,h+.015,z-.17,(x1-x0)/2,.17,h+.01,n_(190));else hem(x0,x1,z)}
  // The flowers of the load over a bed of their own leaves, `a` by `b` from the middle.
  const field=(x:number,y:number,z:number,a:number,b:number,much=1)=>{
   if(own===5){const n=max(1,round(a/.13));for(let i=0;i<n;i++){const u=n>1?(i/(n-1)*2-1)*a*.72:0;croton(g,x+u,y-.10,z+.04*(r()-.5),.34+.12*r(),.13,r()<.62?1:0)}foliage(l,[x,y-.02,z],[a*1.04,.10,b*1.10],n_(round(620*a*b)),.095,{name:'bigleaf',from:-.25,wide:.9,droop:.6,tint:C(.80,.86,.55)});return}
   k.ball(inside,x,y-.02,z,[a*.62,.055,b*.62],k.low?6:9)
   if(own===3){hortensia({...g,k,l,r} as G,[x,y-.05,z],[a,.17,b],first,{heads:max(5,round(240*a*b)),size:.78,age:.40,spread:.5,leaves:1.9});return}
   foliage(l,[x,y-.01,z],[a*1.04,.11,b*1.10],n_(round((own?1050:1700)*a*b)),own?.085:.066,{name:own===0?'bigleaf':own===1?'bigleaf':'rhodo',from:-.25,wide:own===1?.8:1.0,droop:.6,...(own===0?{old:'hosta' as const}:{}),tint:own===0?C(.62,.84,.78):own===1?C(.60,.62,.55):C(1.05,1.05,.80)})
   heads(l,x,y+.035,z,a,b,.15,own===0?.070:own===1?.038:.046,(own===0?1.0:1.15)*much*(k.low?.7:1),(X,Y,Z,R,n,ao)=>{
    if(own===0)sunflower(l,X,Y,Z,R,n,ao)
    else{const t=tone.copy((r()<.66?first:second)[r()<.6?0:1]).multiplyScalar(.86+.26*r()).clone();if(own===1)l.rose(X,Y,Z,R,n,.62+.36*r(),{tint:t,ao,sway:.26},0);else l.bloom('rhodos',X,Y,Z,R*1.12,n,{tint:t,ao,sway:.28,cup:.34})}})}
  const box=(x:number,z:number,w=.42,d=.31,h=.24)=>carton(k,x,z,w,d,h,f.paint),pot=(x:number,z:number,R=.12,h=.24)=>{lay(g,x,z,0,1,u=>tub_(u,black,R,h));return h-.03}
  const behind=(x:number,z:number,h:number,y:number)=>{if(own===0)croton(g,x,y,z,h,.24);else if(own===1)aucuba(g,x,z,y+h,.30,.22);else if(own===4||own===5&&r()<.5)fingers(g,x,y,z,h*1.25,n_(17));else if(own===5)croton(g,x,y,z,h*1.1,.22,1);else if(own===2)croton(g,x,y,z,h*.9,.20,.35);else aucuba(g,x,z,y+h*.9,.28,.5)}
  if(role==='filler')hem(-.21,.21,.02,.265)
  else if(role==='low'){const y=pot(0,0,.12,.15);field(0,y+.05,0,.17,.14);if(own!==2)for(const x of [-.16,.17])fern(l,r,.05,.17,n_(22),x,.10,fresh,1.1)}
  else if(role==='mass'||role==='spill'){for(const x of [-.225,.225])box(x,-.04);field(0,.30,-.05,.44,.17);hem_(-.40,.40,role==='spill'?.20:.19,.25)}
  else if(role==='shrub'){box(0,-.05,.40,.34);behind(0,-.13,.52,.24);field(0,.30,.06,.24,.13,.9);hem_(-.22,.22,.24,.25)}
  else if(role==='bush'){box(-.22,-.10);box(.22,-.12);behind(-.20,-.20,.60,.24);if(own!==3)behind(.22,-.22,.50,.24);field(0,.30,.02,.42,.16);hem_(-.42,.42,.23,.25);if(own!==2){fern(l,r,.08,.23,n_(34),-.46,-.10,fresh,1.15);fern(l,r,.08,.23,n_(34),.46,-.12,fresh,1.15)}}
  else if(role==='tall'){const y=pot(0,0,.17,.27)
   if(own===0||own===5)crown(g,0,y,0,1.36,.27,part_(1000,k,l)/1000);else if(own===1)aucuba(g,0,0,1.18,.32,.12);else if(own===4)at(g,y,u=>cypress(u,0,0,1.18,.8));else talls.screw({...g} as G,y)
   for(const [x,z] of [[-.17,.14],[.16,.15],[.02,.21]] as const)fern(l,r,.07,.22,n_(34),x,z,fresh,1.15)}
  // A ball of golden duranta on a stem as thick as a wrist, flowers round its foot. With the sunflowers a column of cactus.
  else if(role==='ball'){const y=pot(0,0,.17,.24)
   if(own===0||own===2)cactus(g,0,y-.02,0,.98,.062)
   else{k.rod(M('bark',0x7a6a50,{wear:.1}),[0,y-.02,0],[.015,.56,.01],.021,.017,k.low?5:7);k.ball(inside,.015,.78,.01,[.21,.20,.21],k.low?7:11);const n=n_(k.low?90:520);for(let i=0;i<n;i++){const s=1-1.9*(i+.5)/n,c=sqrt(max(0,1-s*s)),a=i*2.39996+.5*r(),q=.225+.05*r(),e=.80+.38*r();l.twig(i%3?'boxS':'limeS',.015+q*c*cos(a),.78+q*s*.95,.01+q*c*sin(a),[c*cos(a)+(r()-.5)*.8,s+.2+(r()-.5)*.6,c*sin(a)+(r()-.5)*.8],(k.low?.36:.21)+.10*r(),r()*PI,{ao:min(1,.62+.40*(s*.5+.5)),sway:.10,n:[c*cos(a),s*.9+.2,c*sin(a)],tint:C(3.4*e,1.95*e,.42*e)})}}
   if(own===2)threads(l,0,.225,0,.12,.12,.21,n_(90));else for(const [x,z] of [[-.20,.12],[.19,.14],[0,.22],[-.02,-.20]] as const)fern(l,r,.07,.20,n_(30),x,z,fresh,1.15);if(own!==0&&own!==2)field(.02,.27,.10,.20,.12,.8)}
  else{const y=pot(-.08,0,.14,.23),z=pot(.17,-.06,.13,.22);if(own===4||own===1||own===5)croton(g,-.08,y,0,.66,.17,1);else croton(g,-.08,y,0,.62,.19);behind(.17,-.06,.42,z);fern(l,r,.07,.22,n_(34),.02,.19,fresh,1.15)}
 }
}
const l_=(g:G)=>g.l.low
// One of each kind, on its own foot. `ground` is the ball that is set out without a pot.
// A show on sand or stone has nothing in the ground: everything stands in tubs, in twos and threes that touch.
function tubs(g:G,role:Role,f:Florist,first:readonly T.Color[],second:readonly T.Color[]){
 const {k,r}=g,kept=(h:Habit):Habit=>g.site===30?{...h,n:round(h.n*.40),ln:round((h.ln??190)*1.25),leaf:h.leaf==='feather'?'broad':h.leaf,ls:h.leaf==='feather'?.13:h.ls,tint:C(1.06,1.12,.80)}:h,own=(x:number,z:number,size:number,what:'mass'|'white'|'ball'|'tall')=>at_(g,x,z,size,q=>{
  const y=vessel(k,f.pot,f.paint,what==='tall'||g.site===6&&size>.8?'deep':'round');if(what==='tall'){talls[f.tall](q,y);return}if(what==='ball'){ball(q,0,y+.20,0,.24);return}
  if(what==='white'&&f.low==='hydrangea'||f.mass==='hydrangea'&&what==='mass'){k.ball(inside,0,y,0,[.17,.13,.17],8);hortensia(q,[0,y-.03,0],[.27,.27,.27],what==='mass'?first:second,{heads:15,size:.98,age:g.site===6?.24:.40,spread:.6,leaves:1.7});if(g.site===6)fern(q.l,q.r,y-.01,.30,k.low?12:26,0,0,[.8,.8,.8],.9)}
  else mound(q,y,.27+.03*r(),.24,.27,false,kept(habits[(what==='mass'?f.mass:f.low) as Exclude<Bloom,'hydrangea'>]),what==='mass'?first:second)
 })
 if(f.pot==='cube'){
  // Three nurseries deliver here: clipped shrubs in white, bowls and drums of small white flowers, and lavender in violet pails on black crates.
  const slate=0x25282b,bronze:readonly T.Color[]=[C(.36,.055,.040),C(.46,.12,.050)],white=painted(f.paint,{rough:.40,wear:.08}),young:readonly T.Color[]=[C(1.18,1.16,.62),C(1.02,1.08,.60),C(.80,.92,.62)]
  const drum=(x:number,z:number,size:number,tint:boolean)=>at_(g,x,z,size,q=>{const h=.50,R=.205;k.turn(white,[[R*.95,-sunk],[R,.03],[R,h-.012],[R*.985,h],[R*.93,h],[R*.92,h-.06]],0,0,0,{n:k.low?12:24});k.turn(mulch,[[R*.93,0],[0,.02]],0,h-.05,0,{n:12});mound(q,h-.06,.23,.17,.23,false,{...habits.mum,s:.085,head:.019,rise:.028,n:tint?210:150,leaf:'box',ls:.10,ln:330},tint?bronze:first)})
  const cube=(x:number,z:number,size:number,shrub:boolean)=>at_(g,x,z,size,q=>{const y=vessel(k,'cube',slate,'deep');mound(q,y-.02,.21,.14,.21,false,{...habits.petunia,n:90,ln:260},petals.orange);if(shrub)at(q,y,v=>grow(v,[.02,0,.02],.52,.22,{kind:'lime',flat:1.2,size:.36}))})
  // Privet that was clipped to a pillar in the nursery and has had a month to forget it: yellow where it is new.
  const bush=(x:number,z:number,size:number,square:boolean,tall=.84)=>at_(g,x,z,size,q=>{const y=vessel(k,square?'cube':'tub',f.paint,'deep');at(q,y,v=>shrub(v,[0,0,0],tall+.22,.31,{kind:'privet',size:.44,slim:square?.15:.02,cut:square?.4:.78,full:1.15,tint:young[square?1:2]}))})
  const pails=()=>{const w=painted(0x17181a,{rough:.7,wear:.4});k.box(w,0,.10-sunk/2,0,.94,.20+sunk,.36,{b:.006});for(const s of [-1,1])at(g,.20,q=>at_({...q},s*.235,.01*s,1.04,u=>{const y=vessel(k,'tub',0x7d5fa8,'round');mound(u,y,.17,.13,.17,false,s>0?{...habits.lavender,n:70}:{...habits.daisy,s:.15,n:70},s>0?petals.lilac:first);if(s<0)at(u,y,v=>grow(v,[0,0,0],.26,.13,{kind:'olive',size:.3}))}))}
  if(role==='tall')own(0,0,1.18,'tall');else if(role==='ball')bush(0,0,.86,false,.62);else if(role==='shrub')bush(0,0,1.06,true);else if(role==='bush'){bush(-.12,.02,1.16,false,.90);drum(.37,-.03,1.06,true)}
  else if(role==='stems')drum(0,0,1.24,true);else if(role==='low')cube(0,0,.62,false);else if(role==='filler')cube(0,0,.98,true);else if(role==='mass'){drum(-.25,.01,1.08,true);drum(.25,-.01,.98,false)}else pails();return
 }
 if(g.site===28){
  // A bowl as the potters of Biot and Vallauris throw them: two feet wide, a hand and a half high, a thick rim, white bloom of lime on the clay.
  const clay=M('clay',f.paint,{rough:.90,wear:.55}),violet=f.mass==='lavender',bowl=(q:G,R:number,h:number)=>{q.k.turn(clay,[[.56*R,-sunk],[.60*R,.01],[.80*R,h*.42],[.93*R,h*.80],[1.0*R,h*.83],[1.03*R,h*.90],[1.02*R,h*.98],[.98*R,h],[.90*R,h*.99],[.86*R,h*.86]],0,0,0,{n:k.low?14:34});q.k.turn(mulch,[[R*.88,0],[R*.5,.014],[0,.02]],0,h*.86,0,{n:12});return h*.86}
  // Nobody pinched it out: long shoots stand out of it on all sides and hang to the ground, yellow where they are of this spring (0071).
  const loose_=(q:G,y:number,R:number,h:number,n:number)=>{const {l,r}=q,skew=r()*6.3;for(let i=0;i<(l.low?n*.35:n);i++){const a=i*2.39996+r(),t=r(),e=1.05-1.35*t,f_=.80+.60*r(),b=R*(.25+.50*r()),far=.8+.5*max(0,cos(a-skew)),new_=r()<.45;l.twig(new_?'boxS':'bayT',b*cos(a),y+h*(.66-.58*t),b*sin(a),[cos(a)*cos(e)*1.1+.3*(r()-.5),sin(e)+.12,sin(a)*cos(e)*1.1+.3*(r()-.5)],(new_?.17:.21)*far+.14*r(),r()*PI,{ao:.62+.38*r(),sway:.35,n:[cos(a)*.6,.65,sin(a)*.6],tint:new_?C(f_*1.75,f_*1.62,f_*.62):C(f_*1.10,f_*1.16,f_*.74)})}}
  // Three plants to a bowl, one of them ahead of the others, so that no bowl is a dome.
  const heap=(q:G,y:number,R:number,h:number,w:Habit,d:readonly T.Color[])=>{const a=q.r()*6.3;for(const [t,o,m,e] of [[0,.10,.80,1.05],[2.2,.15,.68,.74],[4.1,.13,.74,.88]] as const)at_(q,o*cos(a+t),o*sin(a+t),1,u=>mound(u,y-.04,R*m*(.9+.2*q.r()),h*e*(.85+.3*q.r()),R*m,false,w,d))}
  const white=(x:number,z:number,s:number)=>at_(g,x,z,s,q=>{const y=bowl(q,.265,.205);loose_(q,y,.36,.36,150);heap(q,y,.30,.32,{...habits.rose,head:.047,n:36,rise:.095,ls:.135,ln:300,tint:C(1.02,1.10,.72)},petals.white);heap(q,y+.01,.30,.31,{...habits.rose,head:.024,n:26,rise:.10,ln:1},petals.white)})
  const blue=(x:number,z:number,s:number)=>at_(g,x,z,s,q=>{const y=bowl(q,.255,.20);for(let i=0;i<(q.l.low?6:20);i++)q.l.tuft('sedge',.13*cos(i*2.4)*r(),y-.02,.13*sin(i*2.4)*r(),.42+.18*r(),.30+.26*r(),2,{pitch:.30+.035*i,tint:C(1.2+.4*r(),1.25+.3*r(),.66)});loose_(q,y,.33,.24,80);heap(q,y+.02,.27,.27,{...habits.lavender,up:.36,s:.25,n:66,ls:.18,ln:120},[C(.56,.43,.56),C(.70,.58,.68),C(.58,.51,.62)])})
  const heads=(x:number,z:number,s:number)=>at_(g,x,z,s,q=>{const y=bowl(q,.255,.22);loose_(q,y,.34,.30,110);k.ball(inside,0,y,0,[.17,.13,.17],8);hortensia(q,[0,y-.04,0],[.33,.31,.33],petals.white,{heads:17,size:1.0,age:.30,spread:.6,leaves:2.2});fern(q.l,q.r,y-.02,.42,k.low?14:34,0,0,[.86,.90,.74],.95)})
  const one=f.mass==='hydrangea'?heads:violet?blue:white,other=violet?blue:f.low==='hydrangea'?heads:white
  if(role==='tall'&&(f.tall==='screw'||f.tall==='pompons'))at_(g,0,0,1.16,q=>{const y=vessel(k,'terracotta',f.paint,'deep');talls[f.tall](q,y);fern(q.l,q.r,y-.03,.26,k.low?8:20,0,0,[.86,.90,.74],.9)})
  else if(role==='tall')at_(g,0,0,1.0,q=>{const y=vessel(k,'terracotta',f.paint,'round');at(q,y,v=>shrub(v,[0,0,0],.62+.18*r(),.30,{kind:'olive',size:.52,slim:.1,full:1.1,stems:3,tint:C(.96,1.02,.80)}))})
  else if(role==='ball'||role==='filler')other(0,0,.80)
  else if(role==='low')white(0,0,.58)
  else if(role==='shrub')one(0,0,1.10)
  else if(role==='stems')one(0,0,.92)
  else if(role==='bush'){one(-.24,.10,1.06);other(.30,-.10,.92)}
  else {one(-.32,.02,1.04);one(.16,-.12,.94);other(.46,.12,.74)}
  return
 }
 if(role==='tall')own(0,0,1.12,'tall')
 else if(role==='ball')own(0,0,.95,'ball')
 else if(role==='low')own(0,0,.62,'white')
 else if(role==='shrub'||role==='filler')own(0,0,1,role==='filler'?'white':'mass')
 else if(role==='stems')own(0,0,.9,'white')
 else if(role==='bush'){own(-.20,.10,1.0,'mass');own(.24,-.08,1.08,'mass')}
 else {own(-.30,.02,1,'mass');own(.06,-.10,1.06,'mass');own(.38,.08,.94,'white')}
}
// Work of its own, set down at x, z.
const at_=(g:G,x:number,z:number,s:number,fn:(g:G)=>void)=>{const l=new Leaves(g.l.low,1,g.l.fine),yaw=g.r()*6.3;l.r=g.l.r;g.k.in(x,0,z,()=>fn({...g,l}),{ry:yaw,s});g.l.take(l,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(s,s,s)).setPosition(x,0,z))}
// Flowers planted straight on the sand, out of their pots and shoulder to shoulder, `s` times two feet wide.
export const patch=(g:{k:Craft,l:Leaves,r:()=>number},x:number,z:number,s:number,what:Exclude<Bloom,'hydrangea'>,colour:Colour,high=.20,lift=1)=>at_(g as G,x,z,s,q=>mound(q,.02,.30,high,.27,false,habits[what],lift===1?petals[colour]:petals[colour].map(c=>c.clone().multiplyScalar(lift))))
// Trays of green plastic as the nursery delivers them, one kind of flower in each, and laurel in its black pot behind.
function trays(g:G,role:Role,f:Florist){
 const {k}=g,green_=painted(f.paint,{rough:.46,wear:0}),box=(a:number,b:number,h=.17)=>{k.box(green_,0,(h-sunk)/2,0,2*a,h+sunk,2*b,{b:.012});for(const e of [-1,1]){k.box(green_,0,h,e*(b-.008),2*a+.03,.026,.030,{b:.004});k.box(green_,e*(a-.008),h,0,.030,.026,2*b-.03,{b:.004})}k.box(soil,0,h+.006,0,2*a-.05,.012,2*b-.05,{b:0});return h}
 const heap=(a:number,b:number,h:number,q:Habit,d:readonly T.Color[])=>{const y=box(a,b);mound(g,y-.02,a*1.05,h,b*1.16,true,{...q,n:round(q.n*1.25)},d)}
 const heads=(a:number,b:number,h:number,d:readonly T.Color[],n:number)=>{const y=box(a,b);k.ball(inside,0,y,0,[a*.84,h*.50,b*.76],8);for(const [e,m] of [[-1,.92],[1,1]] as const)hortensia(g,[e*a*.48,y-.03,.02*e],[a*.62,h*m,b*1.18],d,{heads:round(n*1.05),size:.84,age:.22,leaves:2.1})}
 // Between the trays, out of a black pot one does not see: sword fern to the hip, or a croton in copper and yellow (0246).
 const tuft=(h:number,n:number)=>{const y=vessel(k,'grower',0x1b1c1d,'round');k.ball(inside,0,y,0,[.13,.10,.13],7);fern(g.l,g.r,y,h,k.low?n>>1:n,0,0,[1.02,1.16,.78],1.0)}
 if(role==='mass')heap(.50,.24,.23,habits.geranium,petals.crimson.map(c=>c.clone().multiplyScalar(.62)));else if(role==='spill')heap(.50,.25,.27,habits.mum,petals.yellow);else if(role==='shrub')heads(.44,.27,.27,petals.white,20);else if(role==='stems')heads(.40,.26,.25,petals.lilac,18)
 else if(role==='low')heap(.22,.13,.13,{...habits.geranium,s:.13,ls:.12},petals.red);else if(role==='tall')tuft(.62,46);else if(role==='bush'){heap(.46,.25,.25,habits.geranium,petals.crimson.map(c=>c.clone().multiplyScalar(.62)));at(g,.02,q=>fern(q.l,q.r,.18,.46,k.low?10:26,0,0,[1.02,1.16,.78],1.0))}else if(role==='ball')heads(.30,.26,.27,petals.white,14);else tuft(.42,34)
}
// Measured on 0004 and 0161: 156, 38, 40 in the middle of a head, 230, 66, 54 where the sun comes through it.
const peonies=[C(1.55,.105,.115),C(1.85,.22,.17)] as const
// Falsterbo, summer after summer (0004, 0010, 0161): peonies trained as small trees, three or four bare stems out of a tall box of dark grey, a crown
// of boughs of which no two reach equally far, and on the end of nearly every one two or three heads as large as a hand, all red at one fence and
// white at the next. Leaves in whorls, the young ones nearly yellow. Before them black urns, blue hydrangeas in bowls, yellow mums.
function heath(g:G,role:Role,f:Florist,first:readonly T.Color[],second:readonly T.Color[]){
 const {k,r}=g,black=painted(0x33383d,{rough:.62,wear:.16}),iron_=painted(0x1b1d1f,{rough:.5,wear:.22})
 const box=(q:G,w:number,h:number)=>{q.k.box(black,0,(h-sunk)/2,0,w*.92,h+sunk,w*.92,{b:.010});q.k.box(black,0,h-.014,0,w,.030,w,{b:.004});q.k.box(soil,0,h+.003,0,w-.05,.008,w-.05,{b:0});if(!q.l.low)for(let i=0;i<5;i++){const a=i*1.26+r();q.l.tuft('sedge',w*.36*cos(a),h-.01,w*.36*sin(a),.13+.09*r(),.16+.08*r(),2,{pitch:.5+.4*r(),tint:C(.95,1.15,.55)})}return h}
 const urn=(q:G,R:number,h:number)=>{q.k.turn(iron_,([[.62,-sunk],[.64,.03],[.40,.05],[.24,h*.28],[.26,h*.34],[.62,h*.46],[.86,h*.72],[.92,h*.88],[1.06,h*.93],[1.07,h],[.94,h],[.90,h*.92]] as P2[]).map(([a,b]):P2=>[a*R,b]),0,0,0,{n:q.l.low?9:22});q.k.turn(mulch,[[R*.92,0],[0,.02]],0,h-.035,0,{n:12});return h-.03}
 // `bare`: how much of its height is stem alone.
 const peony=(q:G,y:number,H:number,R:number,dye:readonly T.Color[],bare:number,n=8,full=1)=>{
  const {l}=q,low=l.low,bend=r()*6.3,wood=M('bark',0x5b4a38,{wear:.05}),lean=(t:number)=>[.07*t*t*cos(bend),.07*t*t*sin(bend)] as const
  for(let i=0;i<(bare>.1?4:3);i++){const a=i*1.7+bend,[ox,oz]=lean(.7);limb(q.k,wood,[[.030*cos(a),y-.03,.030*sin(a)],[.045*cos(a+.3),y+H*bare*.6,.045*sin(a+.3)],[.10*cos(a+.5)+ox,y+H*(.42+.40*bare+.10*r()),.10*sin(a+.5)+oz]],.0135,.007,low?4:6)}
  for(let i=0;i<n;i++){
   const e=(i+.5)/n,t=bare+(1-bare)*(.10+.90*e),a=i*2.39996+bend+.5*r(),[ox,oz]=lean(t),out=i===n-1?.04:R*(.56+.62*r())*(1.08-.52*e*e),m=R*(.46+.22*r())*(i===n-1?.9:1),c:P3=[ox+out*cos(a),y+H*t-.04*r(),oz+out*sin(a)]
   limb(q.k,wood,[[ox*.6+.05*cos(a),y+H*max(.02,t-.24),oz*.6+.05*sin(a)],[ox+out*.55*cos(a),c[1]-.10,oz+out*.55*sin(a)],[c[0],c[1]-m*.2,c[2]]],.0085,.0035,low?3:5)
   // Whorls of long leaves round the end of the bough, denser above; one sees between them into the shade.
   for(let j=0,w=low?9:38;j<w;j++){const v=1-1.72*(j+.5)/w,b=j*2.39996+i,h=sqrt(max(0,1-v*v)),N:P3=[h*cos(b),v,h*sin(b)],d=.50+.55*r()**.6,young=r()<.10+.16*max(0,v),f_=(1.62+1.1*r())*(.80+.25*v);l.face(r()<.62?'rhodo':'citrus',c[0]+N[0]*m*d,c[1]+N[1]*m*.86*d,c[2]+N[2]*m*d,[N[0]+(r()-.5)*.9,N[1]*.8+.45,N[2]+(r()-.5)*.9],(low?.24:.118)+.055*r(),r()*6.3,{tint:young?C(1.45*f_,1.40*f_,.52*f_):C(f_*1.02,f_*1.36,f_*.66),ao:min(1,.40+.62*d*d),sway:.28,n:[N[0]*.75,.35+.6*v,N[2]*.75]})}
   // The heads sit outside the leaves and look at whoever comes: out, and a little up.
   const heads_=full*(low?1.4:2.1+1.7*r())+(i===n-1?.8:0);for(let j=0;j<heads_;j++){const b=a+(j?(r()-.5)*2.0:(r()-.5)*.5),v=j?.05+.75*r():.45+.4*r(),h=sqrt(max(.05,1-v*v)),s=(.054+.018*r())*(j>1?.82:1),N:P3=[h*cos(b),v,h*sin(b)];tone.copy((dye===petals.red?peonies:dye)[r()<.72?0:1]??dye[0]).multiplyScalar((dye===petals.white?.9:dye===petals.red?1:1.45)*(.86+.30*r()));l.rose(c[0]+N[0]*m*1.16,c[1]+N[1]*m*1.05,c[2]+N[2]*m*1.16,s,[N[0]+(r()-.5)*.4,N[1]*.7+.22,N[2]+(r()-.5)*.4],r()<.16?.4:.70+.30*r(),{tint:tone.clone(),ao:.98,sway:.3},l.fine>.75?2:1)}
  }}
 const tall=(x:number,z:number,s:number,h:number,H:number,dye:readonly T.Color[],w=.40)=>at_(g,x,z,s,q=>peony(q,box(q,w,h),H,.25+.04*r(),dye,.30,8)),pot=(x:number,z:number,s:number,H:number,dye:readonly T.Color[])=>at_(g,x,z,s,q=>peony(q,vessel(q.k,'grower',0x202326,'round'),H,.20+.03*r(),dye,.10,6)),small=(x:number,z:number,s:number,dye:readonly T.Color[])=>at_(g,x,z,s,q=>peony(q,urn(q,.19,.34),.22,.17,dye,0,5,.8))
 const bowl=(x:number,z:number,s:number,dye:readonly T.Color[])=>at_(g,x,z,s,q=>{const y=urn(q,.24,.26);hortensia(q,[0,y-.02,0],[.27,.24,.27],dye,{heads:q.l.low?8:15,size:.88,age:.12,leaves:1.9})})
 if(role==='tall')tall(0,0,1.05,.50,1.02+.16*r(),first)
 else if(role==='bush'){tall(-.16,.06,1,.50,.90,first);pot(.34,-.08,1,.62,first);small(.02,-.34,.95,second)}
 else if(role==='shrub')pot(0,0,1.12,.74,first)
 else if(role==='stems')tall(0,0,.94,.36,.80,first,.34)
 else if(role==='mass'){pot(-.30,.04,.95,.52,first);bowl(.16,-.12,1,[...petals.blue,...petals.violet])}
 else if(role==='spill'){small(-.26,-.02,1,first);small(.18,.05,1.06,first)}
 else if(role==='low')small(0,0,.92,second)
 else if(role==='ball'){at_(g,0,0,1,q=>{const y=box(q,.36,.34);ball(q,0,y+.20,0,.215)})}
 else if(r()<.5)bowl(0,0,.95,petals.blue);else small(0,0,1,first)
}
// Cascais, nine in the evening (0019, 0023, 0378): a hedge that grew in a crate, taller than the wing it stands beside, in a white cube; wide white
// bowls on white boxes with small green buttons, blades of grass and one red plume; drums with heather the colour of rust; baskets of white stars.
function possolo(g:G,role:Role,f:Florist){
 const {k,r}=g,low=g.l.low,white=painted(0xf3f3ef,{rough:.42,wear:.10}),chalk=painted(0xefefea,{rough:.62,wear:.22}),dark=painted(0x1d1f21,{rough:.7,wear:.2})
 const rust:readonly T.Color[]=[C(.36,.070,.045),C(.48,.13,.060)],buds:readonly T.Color[]=[C(.92,.98,.62),C(.78,.88,.46)],stars:readonly T.Color[]=[C(1.16,1.18,1.02),C(1.02,1.06,.86)]
 const cube=(q:G,w:number,h:number)=>{q.k.box(white,0,(h-sunk)/2,0,w,h+sunk,w,{b:.012});q.k.box(mulch,0,h-.018,0,w-.05,.02,w-.05,{b:0});for(const e of [-1,1]){q.k.box(white,e*(w/2-.012),h-.004,0,.026,.022,w,{b:.004});q.k.box(white,0,h-.004,e*(w/2-.012),w,.022,.026,{b:.004})}return h-.01}
 // Cut on four sides in spring and left alone since: flat from afar, from near every shoot of this summer stands out of it, nearly yellow.
 const shaded=M('hedge',0x3d5321,{rough:1,wear:0}),hedge=(q:G,y:number,H:number,W:number)=>{const {l}=q;q.k.box(shaded,0,y+H*.5,0,W*1.66,H*.96,W*1.66,{b:.008});const n=low?150:round(2300*H*W/.30)
  for(let i=0;i<n;i++){const side=i%9,t=r(),u=2*r()-1,top=side===8,a=(side%4)*PI/2,skin_=W*(1+.10*sin(t*7+a*2)+.06*sin(u*5+t*11)),new_=r()<.34,nx=cos(a),nz=sin(a),x=top?W*u*.95:nx*skin_-nz*u*W,z=top?W*(2*t-1)*.95:nz*skin_+nx*u*W,h_=top?H*(1+.03*sin(u*6)):t*H,f_=(.60+.62*r())*(top?1.15:.86+.22*t),w_=2.2*(r()-.5),lies=!top&&r()<.66
   // Two in three lie on the cut face and look outward, as sheared shoots do. A face of twigs that all point at the rider is a dark box with needles.
   l.twig(new_?'boxS':'bayT',x*(new_?1.03:.95),y+h_,z*(new_?1.03:.95),top?[(r()-.5)*.9,1,(r()-.5)*.9]:lies?[nx*.40-nz*w_,.35+.95*r()-.35*abs(w_),nz*.40+nx*w_]:[nx+(r()-.5)*1.0,.35+.7*(r()-.35),nz+(r()-.5)*1.0],(low?.26:new_?.09:.105)+.055*r(),lies?(r()-.5)*1.1:r()*PI,{...(lies?{out:[nx,.12,nz] as P3}:{}),ao:min(1,.52+.48*r()+(top?.2:0)),sway:.14,n:top?[0,1,0]:[nx*.9,.35,nz*.9],tint:new_?C(f_*2.05,f_*1.95,f_*.72):C(f_*1.10,f_*1.22,f_*.66)})}}
 const column_=(x:number,z:number,s:number,H:number,W:number)=>at_(g,x,z,s,q=>hedge(q,cube(q,.50,.46),H,W))
 // Three plants to a vessel, none in the middle, none as high as the next.
 const heap=(q:G,y:number,R:number,h:number,w:Habit,d:readonly T.Color[],n=3)=>{const a=r()*6.3;for(let i=0;i<n;i++){const t=a+i*6.283/n+.5*(r()-.5),o=R*.42;at_(q,o*cos(t),o*sin(t),1,u=>mound(u,y-.04,R*(.62+.16*r()),h*(.74+.42*r()),R*(.60+.14*r()),false,w,d))}}
 const grass_=(q:G,y:number,R:number,h:number,n:number)=>{for(let i=0;i<(low?n>>2:n);i++){const a=i*2.4,o=R*Math.sqrt(r());q.l.tuft('sedge',o*cos(a),y-.02,o*sin(a),h*(.75+.5*r()),.26+.22*r(),2,{pitch:.18+.5*o/R*r(),tint:C(1.25+.45*r(),1.55+.35*r(),.55)})}}
 const bowl=(x:number,z:number,s:number)=>at_(g,x,z,s,q=>{
  const W=.92,H=.36,h=.27,R=.45,y=H-.03;for(const e of [-1,1]){q.k.box(chalk,e*(W/2-.02),(H-sunk)/2,0,.04,H+sunk,W,{b:.004});q.k.box(chalk,0,(H-sunk)/2,e*(W/2-.02),W-.08,H+sunk,.04,{b:.004})}q.k.box(chalk,0,H-.06,0,W-.06,.03,W-.06,{b:0})
  q.k.turn(white,[[.15,y-.02],[.17,y],[.30,y+h*.34],[.41,y+h*.74],[.438,y+h*.84],[R,y+h*.88],[R*1.01,y+h*.97],[R*.985,y+h],[R*.93,y+h*.985],[R*.90,y+h*.86]],0,0,0,{n:low?16:40});q.k.turn(mulch,[[R*.91,0],[0,.03]],0,y+h*.84,0,{n:14})
  const v=y+h*.86;grass_(q,v,.36,.30,46);heap(q,v,.40,.20,{...habits.mum,head:.017,rise:.045,s:.075,n:120,leaf:'broad',ls:.10,ln:170,tint:C(.95,1.12,.62)},buds,4)
  at_(q,.03,-.02,1,u=>mound(u,v,.15,.30,.15,false,{...habits.lavender,up:.34,s:.24,n:low?14:46,leaf:'feather',ls:.16,ln:60},[C(.62,.045,.085),C(.74,.12,.16)]))})
 const drum=(x:number,z:number,s:number,d:readonly T.Color[],h=.50)=>at_(g,x,z,s,q=>{const R=.225;q.k.turn(white,[[R*.96,-sunk],[R,.03],[R,h-.012],[R*.985,h],[R*.93,h],[R*.92,h-.06]],0,0,0,{n:low?12:26});q.k.turn(mulch,[[R*.93,0],[0,.02]],0,h-.05,0,{n:12});const red=d===rust;heap(q,h-.05,.215,red?.20:.17,red?{...habits.heather,up:.22,s:.17,n:88,ls:.13,ln:80}:{...habits.mum,s:.080,head:.018,rise:.030,n:110,leaf:'box',ls:.095,ln:180},d,3)})
 // A dark basket with a cloud of small white flowers that hangs over its rim (0335).
 const basket=(x:number,z:number,s:number,d:readonly T.Color[]=stars)=>at_(g,x,z,s,q=>{q.k.box(dark,0,.10,0,.40,.20+sunk,.30,{b:.012});q.k.box(mulch,0,.205,0,.37,.012,.27,{b:0});mound(q,.18,.25,.17,.19,true,{...habits.mum,s:.075,head:.013,rise:.030,n:230,leaf:'lavender',ls:.12,ln:190,tint:C(.95,1.02,.92)},d)})
 const violet=f.mass==='lavender',wide=f.pot==='tub'
 if(role==='tall')column_(0,0,1.0,1.06+.14*r(),.25)
 else if(role==='bush')wide?bowl(.02,0,1.0):(column_(-.22,.04,.92,.66,.25),drum(.32,-.06,.96,violet?stars:rust))
 else if(role==='mass')violet?(basket(-.27,.02,1.12,petals.lilac),basket(.24,-.02,1.0)):wide?(drum(-.24,.02,.98,rust,.42),basket(.27,-.02,1.05)):(drum(-.26,.01,1.0,rust),drum(.25,-.02,.90,stars,.40))
 else if(role==='shrub')wide?bowl(0,0,.82):drum(0,0,1.10,rust)
 else if(role==='stems')drum(0,0,1.02,violet?stars:rust)
 else if(role==='spill'){basket(-.24,0,1.05);basket(.25,.03,.96,violet?petals.lilac:stars)}
 else if(role==='low')basket(0,0,.66)
 else if(role==='ball')at_(g,0,0,1,q=>hedge(q,cube(q,.42,.34),.40,.21))
 else basket(0,0,.92)
}
function model(g:G,role:Role,f:Florist){
 if(g.site===29){possolo(g,role,f);return}
 if(g.site===18){heath(g,role,f,f.colours.length?petals[f.colours[0]]:petals.red,petals[f.colours[1]??f.colours[0]]);return}
 // Under a roof there is no sun to make white white.
 const {k}=g,less=f.bloom===undefined?1:f.bloom<.2?f.bloom*2.8:min(1,.35+f.bloom*1.1),rare=(q:Habit):Habit=>less<1?{...q,n:round(q.n*less),ln:round((q.ln??190)*(1.25-.25*less))}:q,hall=[5,8].includes(g.site),dye=(c:Colour):T.Color[]=>hall&&c==='white'?petals[c].map(q=>q.clone().multiplyScalar(1.42)):g.site===30&&c==='white'?petals[c].map(q=>q.clone().multiplyScalar(.70)):petals[c],main=dye(f.colours[0]),second=dye(f.colours[1]??f.colours[0]),hy=(y:number,a:number,h:number,b:number,d:readonly T.Color[],size:number)=>{k.ball(inside,0,y,0,[a*.9,h*.75,b*.8],8);hortensia(g,[0,y-.03,0],[a,h,b],d,{heads:round(9+26*a*size),size:.80*size,age:.45})}
 if(f.pot==='pail'&&role==='tall'){const y=vessel(k,'pail',f.paint,'deep'),red=f.tall==='holly'?.8:.15;loose(g,y,1.02+.22*g.r(),.36,red>.5?C(.62,.56,.46):C(.52,.66,.48),red);return}
 if(f.pot==='pail'&&(role==='ball'||role==='stems')){const y=vessel(k,'pail',f.paint,'round');if(role==='ball'){ball(g,0,y+.21,0,.29);if(!k.low)ball({...g,k:new Craft(true,1,.1)},0,y+.21,0,.28)}else mound(g,y,.33,.30,.33,false,habits.geranium,second);return}
 if(f.pot==='wicker'&&(role==='shrub'||role==='stems'||role==='ball')){
  const y=vessel(k,'wicker',f.paint,role==='ball'?'deep':'round'),q=(d:readonly T.Color[],what:Bloom,h:number)=>{const b=habits[what as Exclude<Bloom,'hydrangea'>];mound(g,y-.02,.355,h,.355,false,{...b,s:b.s*.66,up:b.up&&b.up*.62,n:b.n*1.05,ls:b.ls*.92,ln:330},d)}
  if(role==='shrub')q(main,f.shrub as Bloom,.21);else if(role==='stems')q(second,f.low,.26);else column(g,y,1.18+.22*g.r(),.20)
  return
 }
 if(f.pot==='tray'){trays(g,role,f);return}
 if(f.pot==='flat'||f.pot==='cushion'||f.pot==='fir'||f.pot==='pan'||f.pot==='saucer'||f.pot==='rattan'||f.pot==='bank'||f.pot==='nursery'||f.pot==='attic'||f.pot==='canes'||f.pot==='marte'){grass[f.pot](g,role,f,main,second);return}
 if(f.pot==='tub'||f.pot==='terracotta'||f.pot==='cube'){tubs(g,role,f,main,second);return}
 // A fig is lifted off the lorry in its own red pot, whatever stands beside it.
 if(role==='tall'&&f.tall==='ficus'){at_(g,0,0,1.14,q=>talls.ficus(q,vessel(k,'terracotta',f.pot==='terracotta'?f.paint:0xa8593c,'deep')));return}
 if(role==='tall'){talls[f.tall](g,vessel(k,f.pot,f.paint,'deep'));return}
 if(role==='shrub'){const y=vessel(k,f.pot,f.paint,'round'),own=shrubs[f.shrub];own?own(g,y,main):mound(g,y,.29,.33,.29,false,rare(habits[f.shrub as Exclude<Bloom,'hydrangea'>]),main);return}
 // One narrow box, and in it whatever the van still had: no two clumps of one colour.
 if(role==='mass'&&f.pot==='slats'){const y=vessel(k,f.pot,f.paint,'long'),hues:Colour[]=['red','violet','yellow','pink','white','rose'];for(let i=0;i<5;i++){const x=(i-2)*.095+.02*(g.r()-.5),z=.07*(i%2?1:-1),kind=i%2?habits.petunia:habits.geranium;at(g,0,q=>mound(q,y-.02+.05*g.r(),.125,.13+.05*g.r(),.12,true,{...kind,n:round((kind.n??60)*.34),ln:round((kind.ln??190)*.34)},petals[hues[(i*5+round(g.r()*2))%6]]),0,x,z)}return}
 if(role==='mass'){const y=vessel(k,f.pot,f.paint,'long');f.mass==='hydrangea'?hy(y,.47,.23,.20,main,1):mound(g,y,.46,.15,.185,true,rare(habits[f.mass]),main);return}
 // Leaf between the flowers here: a small thing that is white all over looks like a stone.
 if(role==='low'){const y=vessel(k,f.pot,f.paint,'tray'),q=habits[f.low as Exclude<Bloom,'hydrangea'>];mound(g,y,.20,.095,.15,true,{...q,s:q.s*.80,up:q.up&&q.up*.66,ls:q.ls*.8,n:round(q.n*.52*less),ln:round((q.ln??190)*1.9)},second);return}
 if(role==='ball'){ball(g,0,.255,0,.27);if(!k.low)ball({...g,k:new Craft(true,1,.1)},0,.255,0,.262);k.rod(M('bark',0x5d4a38,{wear:.1}),[0,-.03,0],[0,.12,0],.03,.026,6);return}
 // La Baule: whatever grows stands in a tub of boards, nothing lies on the lawn (0212, 0019, 0491).
 if(f.pot==='staves'&&(role==='bush'||role==='filler')){const y=vessel(k,f.pot,f.paint,role==='bush'?'round':'small');at(g,y-.05,q=>role==='bush'?bush(q,f,main):fillers[f.filler](q));return}
 if(role==='bush'){bush(g,f,main);return}
 if(role==='stems'){stems(g,f,f.colours[1]?second:main,vessel(k,f.pot,f.paint,'small'));return}
 if(role==='spill'){const y=vessel(k,f.pot,f.paint,'long');f.mass==='hydrangea'?hy(y,.46,.21,.20,main,.8):mound(g,y,.45,.17,.19,true,{...rare(habits[f.mass]),n:round(habits[f.mass].n*.8*less)},main);over_(g,y,main);return}
 fillers[f.filler](g)
}
// ---- near, half near, far ----
// Fewer leaves, and each that stays is larger, where it was: so nothing jumps when one takes
// the place of the other.
type Flat={pos:number[],nor:number[],uv:number[],col:number[],leaf:number[],idx:number[]}
export function thin(l:Flat,most:number):Flat{
 const parts:{v:number,n:number,i:number,m:number}[]=[];let v=0,i=0
 while(i<l.idx.length){let top=l.idx[i],j=i;do{top=max(top,l.idx[j],l.idx[j+1],l.idx[j+2]);j+=3}while(j<l.idx.length&&min(l.idx[j],l.idx[j+1],l.idx[j+2])<=top);parts.push({v,n:top+1-v,i,m:j-i});v=top+1;i=j}
 // Arched leaves and heads of flowers in fewer pieces: which corners stay, and how they join.
 const fewer=(p:typeof parts[number]):[number[],number[]]=>{
  const n=p.n;if(n<=4)return [[0,1,2,3].slice(0,n),l.idx.slice(p.i,p.i+p.m).map(x=>x-p.v)]
  if(n===5&&p.m===9)return [[0,1,4],[0,1,2]]
  if(p.m/3===n-2){const rows=n/2,mid=2*(rows>>1);return [[0,1,mid,mid+1,n-2,n-1],[0,1,2,1,3,2,2,3,4,3,5,4]]}
  if(n%3===0&&l.idx[p.i+2]-p.v===3)return [[0,2,n-3,n-1],[0,1,2,1,3,2]]
  // From across the ring a flower is a picture on a plate.
  if(most<200&&(n===13||n===19))return [[7,8,10,11],[0,1,2,0,2,3]]
  if(most<200&&n===17)return [[9,11,13,15],[0,1,2,0,2,3]]
  const N=n===17?8:n===15||n===22?7:n===13||n===19?6:n===5?0:5;if(!N)return [[0,1,2,3,4],l.idx.slice(p.i,p.i+p.m).map(x=>x-p.v)]
  const ring=Array.from({length:N},(_,j)=>1+N+j);return [[0,...ring],ring.flatMap((_,j)=>[0,1+j,1+(j+1)%N])]
 }
 // Of the flowers three times as many stay as of the leaves: they are what one sees from the stand.
 const cut=parts.map(fewer),blooms=parts.map(p=>l.leaf[4*p.v+2]>0),sum=(on:boolean)=>cut.reduce((s,c,i)=>s+(blooms[i]===on?c[1].length/3:0),0),A=sum(true),B=sum(false),t=most/(3*A+B),few=min(1,3*t),rest=min(1,few<1?t:max(0,most-A)/max(1,B)),out:Flat={pos:[],nor:[],uv:[],col:[],leaf:[],idx:[]}
 parts.forEach((p,q)=>{
  const bloom=blooms[q],keep=bloom?few:rest,grow=min(bloom?1.9:most<400?2.3:1.65,.10+.90*max(.01,keep)**-.47),chance=sin(q*12.9898+4.1)*43758.5453;if(chance-floor(chance)>=keep)return
  const [who,how]=cut[q],base=out.pos.length/3,c=[0,0,0];for(const w of who)for(let a=0;a<3;a++)c[a]+=l.pos[3*(p.v+w)+a]/who.length
  // A larger leaf sits deeper, so that it does not cover the flowers.
  if(!bloom&&grow>1){const d=1-.11*(grow-1);c[0]*=d;c[1]*=d;c[2]*=d}
  for(const w of who){const e=p.v+w;for(let a=0;a<3;a++){out.pos.push(c[a]+(l.pos[3*e+a]-c[a])*grow);out.nor.push(l.nor[3*e+a]);out.col.push(l.col[3*e+a])}out.uv.push(l.uv[2*e],l.uv[2*e+1]);out.leaf.push(...l.leaf.slice(4*e,4*e+4))}
  for(const h of how)out.idx.push(base+h)
 })
 return out
}
// Of a pot and its stem the large faces stay, up to so many triangles.
type Wood={pos:number[],nor:number[],col:number[],uv:number[],surf:number[],idx:number[]}
export function plain(k:Wood,most:number):Wood{
 const parts:{v:number,n:number,i:number,m:number,area:number}[]=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();let v=0,i=0
 while(i<k.idx.length){let top=0,low=Infinity,j=i,area=0;do{const t=[k.idx[j],k.idx[j+1],k.idx[j+2]];top=max(top,...t);low=min(low,...t);a.fromArray(k.pos,3*t[0]);area+=b.fromArray(k.pos,3*t[1]).sub(a).cross(c.fromArray(k.pos,3*t[2]).sub(a)).length()/2;j+=3}while(j<k.idx.length&&min(k.idx[j],k.idx[j+1],k.idx[j+2])<=top);
  // An eased box has its six faces first and then the edges that join them: they are one part.
  while(low<v){const q=parts.pop()!;v=q.v;i=q.i;area+=q.area}
  parts.push({v,n:top+1-v,i,m:(j-i)/3,area});v=top+1;i=j}
 const out:Wood={pos:[],nor:[],col:[],uv:[],surf:[],idx:[]};let used=0
 for(const p of [...parts].sort((x,y)=>y.area/y.m-x.area/x.m)){
  if(used+p.m>most)continue
  used+=p.m;const base=out.pos.length/3;for(const [n,w] of [['pos',3],['nor',3],['col',3],['uv',2],['surf',4]] as const)for(let e=w*p.v;e<w*(p.v+p.n);e++)out[n].push(k[n][e])
  for(let e=0;e<3*p.m;e++)out.idx.push(base+k.idx[p.i+e]-p.v)
 }
 return out
}
const geo=(o:Record<string,number[]>,names:Record<string,[string,number]>)=>{const g=new T.BufferGeometry();for(const [n,[from,size]] of Object.entries(names))g.setAttribute(n,new T.BufferAttribute(new Float32Array(o[from]),size));g.setIndex(o.idx);g.computeBoundingSphere();return g}
const leafy=(l:Flat)=>geo(l as unknown as Record<string,number[]>,{position:['pos',3],normal:['nor',3],uv:['uv',2],color:['col',3],leaf:['leaf',4]})
const potted=(k:Wood)=>geo(k as unknown as Record<string,number[]>,{position:['pos',3],normal:['nor',3],color:['col',3],craft:['uv',2],surf:['surf',4]})
// Triangles of the leaves at each step, and metres at which the next one takes over, for a lens
// of 55 degrees. A longer lens comes nearer. Performance has the last two alone.
export const steps={rich:{tris:[Infinity,900,140],pots:[1400,190,64],to:[14,30],most:[42,110]},low:{tris:[440,70],pots:[140,36],to:[8],most:[14]}} as const
const roles:Role[]=['tall','shrub','mass','low','ball','filler','bush','stems','spill']
// A bush has more to show than a pot.
const fuller:Partial<Record<Role,number>>={bush:1.9,mass:1.6,stems:1.3,spill:1.15},inTubs:Partial<Record<Role,number>>={bush:1.7,mass:2,spill:2},brushes:Partial<Record<Role,number>>={...fuller,tall:2.3,ball:1.5}
// What is cut to a screw or to balls has gaps by design: with as few sprigs as a full crown gets, only the bare stick was left of it.
const coiled=new Set<Tall>(['screw','pompons'])
type Forms={leaf:T.BufferGeometry[],pot:T.BufferGeometry[]}
export function grown(site:number,low:boolean,f:Florist=loadsOf(site)[0]):Record<Role,Forms>{
 const s=low?steps.low:steps.rich,out={} as Record<Role,Forms>
 roles.forEach((role,n)=>{
  const make=(coarse:boolean,fine:number,broad=false)=>{const k=new Craft(coarse,site*7+n,fine),l=new Leaves(broad,site*13+n*5+2,1);model({k,l,r:l.r,size:'bed',site,paint:[0,0,0],d:[]},role,f);return {k,l}}
  const rich=low?undefined:make(false,.9),half_=make(true,.45),far=make(true,.12),l=(rich??half_).l
  // The shoots of a spruce are narrow brushes. One in twenty of them is a bare pole with three rungs: from across the ring it is
  // grown again from boughs of one broad piece each.
  // So is a fig, whose crown of a thousand small leaves went down to sixty that hung in the air.
  // And the hedges in their cubes at Cascais: of three thousand shoots seventy were left, and what one saw was the box behind them, like felt.
  const firs=f.tall==='ficus'&&role==='tall'||f.tall==='spruce'&&(role==='tall'||f.pot==='fir')||site===29&&(role==='tall'||role==='bush'),broad=firs?make(true,.12,true).l:undefined
  out[role]={leaf:s.tris.map(t=>leafy(t===Infinity?l:broad?thin(t<200?broad:l,t*(t<200?2:1.8)*(f.tall==='ficus'?2.4:1)):thin(l,t*(role==='tall'&&coiled.has(f.tall)?2.2:1)*((f.tall==='podocarp'?brushes:['tub','terracotta','cube'].includes(f.pot)?inTubs:fuller)[role]??1)))),pot:(rich?[rich,half_,far]:[half_,far]).map((o,i)=>potted(plain(o.k,s.pots[i])))}
 })
 return out
}
// ---- set out ----
const potCloth=new Map<string,T.MeshStandardMaterial>()
// The surfaces of the workshop for something that stands in many places.
function potMaterial(site:number,low:boolean){
 const key=site+' '+low;let m=potCloth.get(key);if(m)return m
 for(const [k,old] of potCloth){old.dispose();potCloth.delete(k)}
 const from=craftMaterial(site,low,!!stops[site]?.sand);m=from.clone();m.name='Craft'
 // As the workshop made it. By the time this compiles both may carry the light and the shade of a place, and each its own.
 const made=from.onBeforeCompile,key_=from.customProgramCacheKey.call(from)
 m.onBeforeCompile=(s,r)=>{made.call(from,s,r);s.vertexShader=s.vertexShader.replace('vAt=position;vAtN=normal;','vAt=(batchingMatrix*vec4(position,1.)).xyz;vAtN=normalize(mat3(batchingMatrix)*normal);')
  // The florist came last night: a little is splashed on the foot, more has not had the time.
  s.fragmentShader=s.fragmentShader.replace('mud*=washed;','mud*=washed*.45;').replace('mud*=neat;','mud*=neat*.40;');}
 m.customProgramCacheKey=()=>key_+'-set';potCloth.set(key,m);return m
}
const potShade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
const eye=new T.Vector3()
// Two meshes for the whole ring: all pots and all leaves.
export function setOut(to:T.Object3D,c:Course,low:boolean,feet:Foot[]=feetOf(c)){
 const site=c.circuit?.site??0,plants=feet.flatMap(f=>f.plants);if(!plants.length)return
 const usual=loadsOf(site),own=plants.some(p=>(p.load??0)>=usual.length)?[...usual,...lorry[site]??[]]:usual,which=(a:Pick<Plant,'g'|'load'>)=>a.load===undefined?a.g.num%usual.length:a.load%own.length,every=own.map(f=>grown(site,low,f)),sum=(k:keyof Forms,n:'index'|'position')=>every.reduce((t,forms)=>t+roles.reduce((s,r)=>s+forms[r][k].reduce((q,g)=>q+(n==='index'?g.index!.count:g.getAttribute('position').count),0),0),0)
 const cloth=greens(low),leaves=new T.BatchedMesh(plants.length,sum('leaf','position'),sum('leaf','index'),cloth.lit),pots=new T.BatchedMesh(plants.length,sum('pot','position'),sum('pot','index'),potMaterial(site,low))
 const both=[leaves,pots] as const,ids=every.map(forms=>new Map(roles.map(r=>[r,forms[r].leaf.map((g,i)=>[leaves.addGeometry(g),pots.addGeometry(forms[r].pot[i])] as const)])))
 // Under white lamps from four sides no leaf shades another, and in the photographs of those nights they are darker than ours were.
 const lit=c.night?floods[stops[site]?.place??'']:undefined,under=new T.Color(...(lit?.plants??[1,1,1]) as [number,number,number]),clipped=new T.Color(...(lit?.plants??lit?.box??[1,1,1]) as [number,number,number])
 const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),s=new T.Vector3(),tint=new T.Color(),last=low?1:2,level=new Uint8Array(plants.length).fill(last),there=new Uint8Array(plants.length).fill(1)
 plants.forEach((a,i)=>{
  const f=own[which(a)],[n,k]=ids[which(a)].get(a.role)!.at(-1)!,tall=a.size*(.93+.16*((a.tone*7.3)%1));for(const [o,g] of [[leaves,n],[pots,k]] as const){o.addInstance(g);o.setMatrixAt(i,m.compose(p.set(a.x,a.up??(a.role==='ball'?-.02:0),-a.v),q.setFromAxisAngle(up,a.yaw),s.set(a.size,/* A crown on a stem has its heart and its stem among the pots: with the leaves alone a hand lower, a tree was bald on top. */o===leaves||a.role==='ball'||a.role==='tall'?tall:a.size,a.size)))}
  // Two greens, and no two plants quite the same.
  const g=a.role==='ball'?a.tone<.52?f.greens[0]:f.greens[1]:a.role==='tall'&&f.tall==='palm'?.68:f.pot==='staves'&&(a.role==='tall'||a.role==='filler')?1.5:1,v=(.92+.16*((a.tone*13.7)%1))*g,warm=.06*(((a.tone*5.1)%1)-.5)+(g>1?.05:0)
  leaves.setColorAt(i,tint.setRGB(v*(1+warm),v,v*(1-warm*1.6)).multiply(a.role==='ball'||a.role==='tall'?clipped:under));a.role==='ball'?pots.setColorAt(i,tint):pots.setColorAt(i,tint.setScalar(.90+.14*((a.tone*3.3)%1)))
 })
 const m2=new T.Matrix4(),rest=both.map(o=>{const all=new Float32Array(16*plants.length);plants.forEach((_,i)=>{o.getMatrixAt(i,m);m.toArray(all,16*i)});return all})
 leaves.customDepthMaterial=cloth.cast;pots.customDepthMaterial=potShade;leaves.name='Plants at the fences';pots.name='Pots at the fences'
 // What stands still throws its long shadow on the painted ground once: one lump of the far shapes.
 const lump:number[]=[],index:number[]=[],from:number[]=[]
 plants.forEach((a,i)=>{from.push(lump.length/3);leaves.getMatrixAt(i,m);for(const g of [every[which(a)][a.role].leaf[last],every[which(a)][a.role].pot[last]]){const at=g.getAttribute('position'),base=lump.length/3;for(let j=0;j<at.count;j++){p.fromBufferAttribute(at,j).applyMatrix4(m);lump.push(p.x,p.y,p.z)}for(const j of g.index!.array)index.push(base+j)}});from.push(lump.length/3)
 const stand=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(lump),3)).setIndex(index)
 leaves.userData.stand=stand;pots.userData.stand=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(0),3))
 // Which step each one is drawn in. Asked again when the lens has moved a good metre.
 const order=plants.map((_,i)=>i),far=new Float32Array(plants.length),{to:edge,most}=low?steps.low:steps.rich,seen=new T.Vector3(1e9,0,0),facing=new T.Vector3(),faced=new T.Vector3();let lens=0,shown=-1
 const show=(more:number)=>{if(shown===more)return;shown=more;plants.forEach((a,i)=>{const [n,k]=ids[which(a)].get(a.role)![min(last,level[i]+more)];leaves.setGeometryIdAt(i,n);pots.setGeometryIdAt(i,k)})}
 const look=(camera:T.Camera)=>{
  if(!(camera instanceof T.PerspectiveCamera))return
  eye.setFromMatrixPosition(camera.matrixWorld);const wide=.5206*camera.projectionMatrix.elements[5]
  camera.getWorldDirection(facing);if(eye.distanceToSquared(seen)<.8&&abs(wide/lens-1)<.06&&facing.dot(faced)>1-.015/max(1,wide*wide))return
  // Only so many are drawn leaf by leaf, and none of them behind the camera: through a long lens the bare core of a fern stood in the picture, while the
  // full ones stood beside it.
  const h=hypot(facing.x,facing.z)||1,fx=facing.x/h,fz=facing.z/h,across=1.3/camera.projectionMatrix.elements[0]
  seen.copy(eye);faced.copy(facing);lens=wide;plants.forEach((a,i)=>{const X=a.x-eye.x,Z=-a.v-eye.z,on=X*fx+Z*fz;far[i]=hypot(X,.4+(a.up??0)-eye.y,Z)/wide*(on>-2&&abs(X*fz-Z*fx)<max(0,on)*across+3?/* what stands just beside the picture comes after what stands in it */abs(X*fz-Z*fx)<max(0,on)*across+.7?1:max(1,min(4,.6*wide)):4)});order.sort((a,b)=>far[a]-far[b])
  // A step is left a little later than it was taken, so that nobody sees one change to and fro.
  order.forEach((i,n)=>{let l=0;while(l<last&&(far[i]>edge[l]*(level[i]<=l?1.10:1)||n>=most[l]))l++;level[i]=l});shown=-1
 }
 for(const o of both){
  o.sortObjects=false;o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();o.boundingSphere!.radius+=.6
  const draw=T.BatchedMesh.prototype.onBeforeRender as (...of:unknown[])=>void
  // The lamp gets the next coarser step.
  o.onBeforeShadow=function(this:T.BatchedMesh,r,_o,_c,lamp,g,mat){show(1);draw.call(this,r,null,lamp,g,mat)} as typeof o.onBeforeShadow
  o.onBeforeRender=function(this:T.BatchedMesh,r,sc,camera,g,mat){breeze();look(camera);show(0);draw.call(this,r,sc,camera,g,mat)} as typeof o.onBeforeRender
  to.add(o)
 }
 // From riding 36 on something can fall on a pot or knock it away, and then it goes with its plant. How it stands is told in the
 // space of its fence and about its own foot. A ride of another year has other pots: then nothing here moves.
 const loose=pottedAt(c,feet).flatMap((l,g)=>l.map((a,k)=>({i:plants.indexOf(a),g,k,moved:undefined as number[]|undefined}))),told=loose.length?potsOf(c,feet).map(r=>r.join()):[],turn=new T.Quaternion(),foot=new T.Vector3(),goes=new T.Matrix4(),way=new T.Quaternion()
 const same=new WeakMap<Rails,boolean[]>()
 to.userData.knocked=(rails:Rails|undefined,tick:number)=>{
  if(!rails?.pots)rails=undefined
  let fits=rails&&same.get(rails);if(rails&&!fits)same.set(rails,fits=told.map((r,g)=>rails!.pots![g]?.join()===r))
  for(const l of loose){
   const by=fits?.[l.g]?rails!.stand(l.g,4+l.k,tick):undefined,now=by&&(abs(by[0])+abs(by[1])+abs(by[2])>1e-3||abs(by[3])+abs(by[4])+abs(by[5])>1e-3)?by:undefined,had=l.moved;if(now?had?.every((v,j)=>v===now[j]):!had)continue
   const a=plants[l.i],g=c.g[l.g];l.moved=now
   both.forEach((o,n)=>{
    m.fromArray(rest[n],16*l.i)
    // The fence looks along its way: x to the right of it, and z against it.
    if(now){way.setFromAxisAngle(up,-Math.atan2(g.d[0],g.d[1]));turn.set(-now[3],-now[4],now[5],now[6]).premultiply(way).multiply(way.invert());foot.set(a.x,0,-a.v)
     goes.makeRotationFromQuaternion(turn).setPosition(p.set(now[0]*g.d[1]+now[2]*g.d[0],now[1],now[0]*g.d[0]-now[2]*g.d[1]).add(foot)).multiply(m2.makeTranslation(-foot.x,0,-foot.z));m.premultiply(goes)}
    o.setMatrixAt(l.i,m)
   })
  }
 }
 // The crew carries off what `takes` says, and what comes back puts it there again.
 to.userData.lift=(takes:(x:number,v:number)=>boolean)=>{
  const gone=plants.flatMap((a,i)=>there[i]&&takes(a.x,a.v)?[i]:[]),at=stand.getAttribute('position') as T.BufferAttribute
  const put=(on:boolean)=>{for(const i of gone){there[i]=on?1:0;for(const o of both)o.setVisibleAt(i,on);for(let j=from[i];j<from[i+1];j++)at.setY(j,at.getY(j)+(on?60:-60))}}
  put(false);return ()=>put(true)
 }
 return {leaves,pots,plants}
}
// The feet as the ground and the crew know them, with the points where something stands on it.
export function mark(sc:T.Object3D,feet:Foot[],turned:(f:Foot)=>number,bed:readonly [number,number]){
 for(const f of feet){
  const o=new T.Object3D();o.position.set(f.x,0,-f.v);o.rotation.y=turned(f);o.name='Flower border';o.userData.half=bed;o.userData.foot=true;o.updateMatrixWorld(true)
  o.userData.planters=f.plants.flatMap(p=>{const long=half[p.role]*p.size,r=reach[p.role]*p.size*(p.role==='ball'?.35:.45),n=long>.3?4:long?2:1;return Array.from({length:n},(_,i)=>{const e=n>1?((i+.5)/n*2-1)*long*.92:0;return o.worldToLocal(new T.Vector3(p.x+e*cos(p.yaw),0,-p.v-e*sin(p.yaw)))}).concat(r>.13&&n===1?[o.worldToLocal(new T.Vector3(p.x+.07,0,-p.v)),o.worldToLocal(new T.Vector3(p.x-.07,0,-p.v))]:[])})
  sc.add(o)
 }
}

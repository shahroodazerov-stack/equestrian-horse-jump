// What the public wears: quiet colours that most people share, a few that some
// choose, and one that is noticed because it is rare. By country, by season and
// by the hour. Colours are those of cloth in daylight, not of a poster.
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'

type Shades=number[]
// Three tiers. The shares say how many of a hundred wear each. `calm` is how many of the usual stripes, checks and
// prints are worn: 1 where nothing is said. `linens` are the whites of a place where row after row wears nothing else:
// there nobody is given a coloured shirt because the neighbour has a white one.
export type Dress={most:Shades,some:Shades,rare:Shades,share:[number,number,number],white:number,calm?:number,linens?:Shades}
const navy=0x202b41,ink=0x1b1c20,coal=0x32373f,grey=0x5e6773,ash=0x858d98,denim=0x3d5273,olive=0x474a37,bark=0x4f3e2e,sand=0x9f9480,stone=0x7f7c74,
 linen=0xb5aa95,white=0xbdbbb3,cream=0xb3a78f,sky=0x8ba2ba,steel=0x4b6684,wine=0x532630,bottle=0x233d2f,moss=0x5a5c3e,rust=0x7d4129,red=0x94282a,mustard=0xa67c2e,teal=0x2b5f63,rose=0xa9797c,coral=0xb0604e,lilac=0x7f7690,mint=0x8aa596,royal=0x2c4d86,azure=0x54749f,
 // The light half of a stand in the sun. A photograph of three thousand people has as many shirts like these as dark ones.
 chalk=0xe6e3da,powder=0xa9bfd4,straw=0xc9b88e,blush=0xd0a7a6,lemon=0xcdbd74,aqua=0x8dbab8,peach=0xd0a283,lavender=0xa8a0bd,pistachio=0xa9c0a0,tomato=0xa83a2e,fuchsia=0xa2506f,sun=0xc99a35,orange=0xb85a1a,
 // The pinks of a summer blouse. On photographs of the grass shows every tenth thing in the rows is one of them or a face.
 petal=0xd79ba3,peony=0xc9627c,azalea=0xb93f63,mallow=0xb98fae,
 // Cotton of a hot August, washed twice: team shirts and holiday shirts in full sun, as photograph 1117 of the Versailles list has them.
 marine=0x1d2f5e,jean=0x3f69a8,cobalt=0x2257ba,lagoon=0x1b95ab,ember=0xe0601b,signal=0xc3242a,raspberry=0xce2f6b,canary=0xe2bb36,pine=0x296648,
 // Wool, cashmere and leather, as a hall full of them shows on television.
 soot=0x15161a,midnight=0x181f31,smoke=0x2a2e35,cocoa=0x382d27,camel=0x94785a,taupe=0x6d6459,ivory=0xcdc6b7,claret=0x431c26
const dresses:Record<string,Dress>={
 north:{most:[navy,denim,coal,steel,grey,sky,stone,ink],some:[chalk,powder,sky,white,wine,bottle,blush,linen,olive],rare:[red,mustard,teal,fuchsia,sun,aqua],share:[.575,.38,.045],white:.18},
 isles:{most:[navy,olive,bark,denim,moss,steel,stone,ink],some:[chalk,cream,sky,powder,wine,bottle,sand,blush],rare:[mustard,red,rust,fuchsia,royal,pistachio],share:[.585,.37,.045],white:.17},
 // Waxed jackets and tweed, and between them everything that keeps the rain off in red, blue and turquoise.
 park:{most:[olive,navy,bottle,denim,moss,coal,navy,steel],some:[red,wine,royal,teal,sand,powder,rust,cream,sky,blush],rare:[fuchsia,mustard,coral,sun,aqua,chalk],share:[.50,.38,.12],white:.13},
 // Kentucky in April: shirts and fleeces in the colours of the colleges and of the tack shop.
 spring:{most:[denim,chalk,navy,grey,teal,sky,ash,royal],some:[red,fuchsia,aqua,powder,blush,coral,chalk,pistachio,lavender],rare:[sun,orange,lemon,red,fuchsia,teal],share:[.45,.42,.13],white:.24},
 france:{most:[navy,denim,ink,sky,stone,chalk,grey,navy],some:[chalk,linen,powder,sand,blush,steel,lavender,straw],rare:[red,coral,bottle,lemon,aqua],share:[.52,.435,.045],white:.26},
 // Chantilly on a warm weekend in July: people from the town and from Paris in shirts, white, navy and black, the red of the show here and there.
 // Row by row on a photograph of the south stand: one in ten in red, coral or raspberry, one in ten in a strong blue, and a third in white or near it.
 juillet:{most:[navy,ink,chalk,denim,red,royal,sky,midnight],some:[chalk,coral,powder,red,blush,claret,chalk,teal,tomato,straw,azalea],rare:[sun,fuchsia,lemon,bottle,aqua],share:[.48,.44,.08],white:.30},
 // Chelsea in the first week of August: linen, white shirts and pale blue ones, summer frocks, and blazers only where one is served.
 // August in London: as many black and navy dresses as white shirts, and one in four in a print, pink, sky, lilac or green.
 chelsea:{most:[chalk,navy,powder,ink,chalk,denim,sky,linen,midnight],some:[petal,sky,peony,lavender,pistachio,royal,blush,mint,aqua,mallow,straw,steel],rare:[red,coral,teal,bottle,fuchsia,lemon,tomato,sun],share:[.52,.36,.12],white:.36,linens:[0xe5e3db,0xf0efeb,0xdfe5ea,0xeee9df,0xead6d2,0xe4e4e2]},
 // The coast in the second week of June, when the wind still comes from the sea: navy and black over white, jeans, and red here and there.
 // From across the lawn the stand is dark: every second one in navy or black, much blue and violet between, white in every sixth seat, and red that one sees at once.
 atlantique:{most:[navy,ink,midnight,royal,ink,navy,denim,royal],some:[chalk,powder,red,sky,lavender,red,chalk,mallow,fuchsia,lilac],rare:[red,royal,fuchsia,tomato,sun,lemon],share:[.47,.39,.14],white:.24,calm:.7},
 // A Grand Prix indoors in December. Two thirds of the hall is black, navy and charcoal and one with the dark of the
 // seats. What one sees from the ring are the faces, and one in four in a white shirt, ivory or pale rose.
 gala:{most:[soot,soot,smoke,midnight,ink,soot,coal,cocoa,midnight,ink],some:[ivory,chalk,claret,blush,taupe,ivory,camel,chalk,steel,powder],rare:[red,blush,red,rose,royal],share:[.76,.22,.02],white:.24,calm:.42},
 // Bercy on the evening of 2 December 2026, counted on the photographs of the prize giving and of the oxers: two in five in black, one in five in a white or
 // cream jumper, jeans, and in every row a pink, a yellow, a blue or a green one. Students and riders and not a gala: hardly a blazer.
 soiree:{most:[soot,ink,soot,navy,smoke,ink,grey,denim,soot],some:[ivory,chalk,blush,cream,camel,chalk,claret,petal,taupe,sky,ash],rare:[mustard,royal,bottle,red,peony,sun,teal,lilac],share:[.69,.25,.06],white:.36,calm:.6},
 // Versailles in the first week of August: thirty-two degrees, sixteen thousand in white shirts and straw hats, and those who came for a team in its colour.
 // From the upper seats the far rows are white and red with orange in them, and blue only here and there.
 // Their white is cotton under a blue sky and never cream: on five photographs one in nine reads as pale blue, and one in ten in orange, yellow or bare arms.
 august:{most:[chalk,marine,powder,ink,chalk,jean,marine,powder],some:[signal,ember,coral,powder,cobalt,jean,sky,raspberry,jean,petal],rare:[ember,canary,cobalt,lagoon,pine,fuchsia],share:[.44,.42,.14],white:.42,linens:[0xe3e6ec,0xdde5f0,0xeae9e6,0xe0e4ea,0xcfdcee,0xe9e5dc,0xe4e7ec]},
 // Rome in the last week of May, after five photographs of the bank on the day of the Grand Prix: a fifth to a third of all one sees there is white
 // cotton in the sun, then black and navy, and every tenth thing is pink or red.
 roma:{most:[chalk,ink,powder,marine,chalk,jean,ink,midnight,linen,ink],some:[chalk,powder,petal,marine,sky,blush,jean,red,chalk,linen,peony],rare:[tomato,azalea,red,teal,lemon,cobalt],share:[.50,.42,.08],white:.58},
 south:{most:[denim,stone,navy,chalk,sky,ink,linen,navy],some:[chalk,linen,powder,cream,blush,olive,straw,aqua],rare:[coral,tomato,teal,lemon,royal],share:[.495,.455,.05],white:.33},
 // Skanör in July: white tops and bare arms, black and pale blue between them, pink in every row.
 // Counted on photographs 0115, 0116 and 0161: two in five in black or navy, one in four in white, denim and pale blue, and in every row a red, a pink and a green one.
 // On 0004, the final on Sunday, there is more white and pink in the open stand than on those.
 skane:{most:[navy,chalk,denim,chalk,midnight,navy,ink,sky,petal],some:[petal,powder,red,coral,linen,peony,blush,claret,lavender,royal,chalk],rare:[tomato,bottle,sun,teal,fuchsia,pistachio],share:[.52,.39,.09],white:.32},
 // Pampelonne and Port Hercule in June and July: white linen in every second seat, salmon, sky blue and straw between, navy seldom.
 riviera:{most:[chalk,chalk,powder,linen,sky,chalk,blush,navy],some:[chalk,coral,aqua,peach,chalk,royal,lavender,straw,blush],rare:[tomato,lemon,fuchsia,red,teal,pistachio],share:[.50,.42,.08],white:.48},
 // Barcelona and Vejer under an autumn sun: navy, black and jeans in every other seat, white shirts between them, and red, coral and mustard in every row.
 costa:{most:[navy,ink,denim,chalk,coal,stone,navy,sky],some:[chalk,linen,blush,wine,olive,royal,powder,cream,grey],rare:[red,tomato,mustard,fuchsia,teal,coral],share:[.52,.39,.09],white:.28},
 // Cascais on the last evening of September: from the ring the stand is dark, with white shirts and bare arms in it, and one red dress to a row.
 lusa:{most:[ink,navy,chalk,denim,coal,powder,chalk,grey],some:[chalk,sky,blush,stone,wine,olive,denim,bark],rare:[red,coral,mustard,red,royal,fuchsia],share:[.52,.36,.12],white:.31},
 alps:{most:[navy,ink,coal,olive,denim,bark,grey],some:[chalk,wine,bottle,sand,steel,stone,cream],rare:[red,mustard,sun,teal,fuchsia],share:[.635,.32,.045],white:.10},
 // Al Shaqab on a February night: black and navy, a white shirt or a white thobe in every fifth seat, all of it dark behind the lamps.
 shaqab:{most:[soot,ink,navy,midnight,smoke,ink,soot,coal],some:[chalk,steel,denim,chalk,taupe,claret,olive,sand],rare:[red,teal,rust,royal],share:[.70,.26,.04],white:.22,calm:.6},
 // The terrace at AlUla on a January afternoon, from three photographs of the rail: navy and royal blue, pale shirts, denim, a good deal of white, pink and
 // sage between them, black only here and there.
 oasis:{most:[navy,chalk,powder,denim,linen,royal,ink,sand],some:[blush,chalk,olive,lavender,cream,steel,chalk,pistachio],rare:[fuchsia,teal,wine,mustard,coral],share:[.50,.42,.08],white:.36},
 gulf:{most:[ink,stone,navy,sand,linen],some:[chalk,linen,chalk,sand,steel,cream],rare:[teal,rust,mustard],share:[.52,.44,.04],white:.26},
 prairie:{most:[denim,steel,navy,stone,grey,denim,bark],some:[chalk,sand,sky,red,straw,powder,olive],rare:[red,rust,sun,royal,aqua],share:[.54,.40,.06],white:.22},
 florida:{most:[sky,navy,chalk,denim,powder,ink,navy,linen],some:[chalk,powder,linen,pistachio,blush,straw,aqua],rare:[coral,teal,royal,lemon,fuchsia],share:[.465,.48,.055],white:.34},
 // Lunch on the beach in April: white linen, printed dresses, hardly anything dark.
 beach:{most:[chalk,powder,linen,sky,chalk,navy,blush,chalk],some:[chalk,straw,aqua,peach,pistachio,lavender,denim,linen],rare:[coral,fuchsia,teal,lemon,royal,tomato],share:[.46,.42,.12],white:.42},
 city:{most:[ink,navy,coal,denim,grey,stone,olive],some:[chalk,stone,powder,wine,sand,steel,blush],rare:[red,sun,royal,rust,fuchsia],share:[.605,.35,.045],white:.17},
 latin:{most:[denim,navy,chalk,ink,sky,stone,denim],some:[chalk,cream,powder,sand,peach,olive,aqua,lemon],rare:[red,coral,bottle,sun,teal,fuchsia],share:[.48,.455,.065],white:.30},
 // Black hair over black, navy and charcoal jackets, a white shirt or a beige coat here and there (photo 422 of Shanghai).
 shanghai:{most:[ink,navy,ink,coal,ink,navy,grey],some:[chalk,ash,steel,sand,blush,powder,linen],rare:[red,sun,teal,lavender],share:[.66,.30,.04],white:.20},
 // July in Attica: white, light blue, red shirts, few dark ones (photos 167 and 165).
 hellas:{most:[chalk,ink,chalk,navy,chalk,denim,ink,sky],some:[red,chalk,royal,blush,tomato,aqua,powder,coral,chalk,petal],rare:[lemon,fuchsia,teal,pistachio,red],share:[.50,.38,.12],white:.44},
 asia:{most:[ink,navy,stone,ash,coal,steel],some:[chalk,ash,powder,linen,steel,sand,blush],rare:[red,lavender,teal,lemon],share:[.52,.44,.04],white:.27}
}
// Four real shows as their photographs have them, counted seat by seat: white shirts first, then black and navy, light blue, a few pastels, and
// hardly a pattern. `gulls` is the beach rail in Miami, `campo` the stands of Campo Marte, where every fourth wears a pale straw hat.
Object.assign(dresses,{
 // On the photograph of the gate house two in five are in white, one in four in black or navy, and between them pink, coral and red, hardly a brown.
 harbor:{most:[chalk,ink,chalk,navy,chalk,ink,white,denim],some:[petal,chalk,sky,blush,powder,ink,coral,chalk,peony],rare:[red,tomato,royal,azalea,teal],share:[.54,.37,.09],white:.44,linens:[chalk,0xf1efe9,chalk,0xdde2e6,0xf1efe9,chalk,white],calm:.57},
 gulls:{most:[chalk,powder,navy,linen,chalk,denim,ink,sky,chalk],some:[ink,sky,blush,aqua,chalk,royal,peach,tomato,wine],rare:[coral,fuchsia,teal,lemon,red,royal,orange,azalea],share:[.46,.36,.18],white:.18,calm:.6,linens:[chalk,0xf1efe9,chalk,0xe4e8ea,0xede8dc]},
 campo:{most:[ink,navy,chalk,coal,white,denim,ink,powder,navy],some:[ink,blush,wine,sky,0x1d6840,olive,red,chalk,coal],rare:[0x1d6840,red,bottle,fuchsia,teal,0xd9a13a],share:[.56,.34,.10],white:.34,calm:.6,linens:[chalk,0xf1efe9,chalk,0xe4e8ea,0xede8dc]},
 palm:{most:[navy,chalk,denim,ink,sky,chalk,coal,powder],some:[chalk,linen,blush,stone,steel,aqua,ash],rare:[coral,royal,red,pistachio],share:[.56,.40,.04],white:.30,calm:.55,linens:[chalk,0xf1efe9,chalk,0xe4e8ea,0xede8dc]},
 lagoa:{most:[chalk,navy,denim,ink,chalk,sky,stone],some:[chalk,powder,linen,olive,blush,coal,aqua],rare:[red,bottle,coral,royal],share:[.56,.395,.045],white:.36,calm:.6,linens:[chalk,0xf1efe9,chalk,0xe4e8ea,0xede8dc]}
} satisfies Record<string,Dress>)
// The big grass shows, counted on their photographs in the same way: a fifth in white, a fifth in black or navy, light blue, and more pink than anybody remembers.
// `soers` is Aachen in July, `elbe` the Derby in Hamburg in May, `ballsbridge` Dublin in August with a coat over the arm, `sussex` the ladies' day at
// Hickstead, `foothills` the September evenings of Calgary, `meadow` the families on the bank at St. Gallen.
Object.assign(dresses,{
 // Aachen from the stand at the gate (0417): pink, salmon and brick red between the white shirts, bare arms, black, and blue only here and there.
 soers:{most:[chalk,sky,navy,white,linen,denim,chalk,powder,steel],some:[red,petal,mint,coral,azure,straw,lavender,royal,blush,teal,tomato,bottle],rare:[azalea,orange,sun,aqua,pistachio,fuchsia],share:[.48,.39,.13],white:.38,calm:.6},
 elbe:{most:[chalk,navy,white,ink,denim,linen,powder,sand],some:[chalk,blush,red,olive,petal,linen,ink,azure,straw],rare:[red,tomato,bottle,azure,coral,sun],share:[.50,.40,.10],white:.44,calm:.55},
 ballsbridge:{most:[ink,navy,chalk,coal,denim,navy,azure,grey],some:[chalk,petal,sky,peony,powder,red,royal,steel,olive],rare:[red,azalea,orange,teal,royal,sun],share:[.53,.39,.08],white:.22,calm:.6},
 sussex:{most:[chalk,azure,powder,chalk,sky,white,navy,denim],some:[chalk,petal,sky,mallow,linen,navy,coral,olive,azure],rare:[peony,red,azalea,royal,aqua,tomato],share:[.48,.42,.10],white:.44,calm:.8},
 foothills:{most:[denim,chalk,navy,ink,azure,grey,sky,white],some:[chalk,petal,powder,red,peony,royal,azure,coal],rare:[red,azalea,sun,rust,teal,red],share:[.52,.38,.10],white:.27,calm:.8},
 // Counted on the bank in photographs 0001, 0035, 0048 and 0057: white and undyed cloth on two of five, navy or black on one of four, few in blue. Rose is the skin.
 meadow:{most:[chalk,navy,linen,sand,chalk,ink,cream,denim],some:[linen,straw,red,sand,peach,olive,coal,petal,camel,powder,rust],rare:[tomato,orange,azalea,sun,bottle,aqua],share:[.52,.38,.10],white:.32,calm:.8}
} satisfies Record<string,Dress>)
// Where the whole country wears one colour, the few who stand out have chosen that one.
Object.assign(dresses,{
 oranje:{...dresses.north,rare:[orange,red,teal,sun,orange],share:[.52,.38,.10]},
 // Stockholm in June, counted on photographs 0004 and 0632: white, black and sand, light blue, hardly a strong colour.
 sverige:{most:[chalk,ink,navy,chalk,coal,denim,white,stone],some:[linen,powder,chalk,blush,ink,petal,steel,cream,sky],rare:[red,royal,wine,bottle,coral],share:[.55,.405,.045],white:.40,calm:.55},
 carioca:{...dresses.latin,rare:[sun,sun,bottle,sun,royal],share:[.41,.43,.16]},
 mexicana:{...dresses.latin,rare:[bottle,red,bottle,fuchsia,sun],share:[.43,.44,.13]},harbourside:{...dresses.florida,rare:[sun,bottle,sun,coral,teal],share:[.42,.46,.12]}
} satisfies Record<string,Dress>)
// Where a show stands, how warm it is on the day it is ridden (0 a heat wave,
// 1 summer, 2 a coat over the arm, 3 winter or a hall in December), how well it
// sells, and who comes: g the robes of the Gulf, a Asia, b darker skin.
type Place={dress:keyof typeof dresses,cool:number,draw:number,who?:{g?:number,a?:number,b?:number},brim?:number,hats?:Hat[],
 // How much of that comes by day already.
 noon?:number,
 // How far people dress up for it, from 0 to 1: more blazers, and hardly a hoodie, a T-shirt or a lumberjack's check.
 smart?:number,
 // How many blocks sit there in the colour of one club, 1 where nothing is said. A real show in town has none.
 clubs?:number,
 // How much of the daylight is left for those under a roof, 1 where nobody has measured it on photographs.
 lid?:number,
 // The share of dark hair, black to brown, among those whose hair is not grey. The library people are half of them fair.
 dark?:number,
 // How many of those with long loose hair have had the sun on it for days, 0 to 1.
 faded?:number,
 // How many of the women wear long hair loose, half of them where nobody has counted, and how many more women come than the sheets
 // have: on photographs of any show in Europe they are two of three.
 long?:number,women?:number,
 // How many of the small flags are those of the country beyond the usual half, and how warm-hearted its public is: 1 like everywhere.
 flags?:number,heart?:number,
 // How much of the light that comes in under the front of a roof falls on faces and shirts alone, .55 where nothing is said. The rest of it is everywhere.
 front?:number,
 // How dark it is between two people in the open, 1 shoulder to shoulder and less where they sit on the grass.
 loose?:number,
 // How many wave a small flag at all, against one in eighty. In photographs of some shows there is not one.
 wave?:number,
 // The share who wave a white handkerchief on the lap of honour (crowd-linen.ts).
 linen?:number,
 // The share of those with free arms who hold up a scarf when the pair comes past, and its three fields.
 scarf?:{share:number,dyes:[number,number,number]},
 // Whether they send a wave round the stands on the lap of honour, sitting down between two of them.
 ola?:boolean}
// A hat many people have on in one place and hardly anybody in the next. `share` of those on dry seats, and in
// `dye` the crown with its peak or ribbon. No more than two kinds, for they are one draw (crowd-hats.ts).
export type HatKind='cap'|'visor'|'bucket'|'stetson'|'sombrero'|'boater'|'panama'
export type Hat={kind:HatKind,share:number,dye:[number,number][]}
const hat=(kind:HatKind,share:number,...dye:[number,number][]):Hat=>({kind,share,dye})
const night=0x1a2236,black=0x191a1d,felt=0xd8d2c2,plait=0xc8b48a,brown=0x5a3d28,visors:[number,number][]=[[chalk,chalk],[chalk,chalk],[navy,navy],[powder,chalk],[blush,chalk]]
const ball:[number,number][]=[[night,night],[night,night],[black,black],[navy,red],[0x23355c,0x23355c],[coal,coal],[linen,navy],[denim,bark],[olive,olive],[wine,wine],[stone,stone]]
const western:[number,number][]=[[felt,0x8d8270],[felt,0x8d8270],[felt,black],[felt,0x8d8270],[plait,brown],[0x8c6d4d,brown],[black,0x55504a],[felt,red]]
// Hats that have been worn for some summers: darker than the shop sells them, no two alike.
const plaited:[number,number][]=[[0xb79c6b,brown],[0xc4ab7c,night],[0x9c8258,black],[0xcbb891,brown],[0xa88f66,coal]]
const panama:[number,number][]=[[0xd9ccac,night],[0xcdbb93,brown],[0xded3bb,black],[plait,brown],[0xb59a69,0x6b4a2e],[0xd2c4a2,bottle],[0xbfa97c,coal],[0xd6cdba,navy],[0x927a54,black],[0xd9ccac,wine]]
const hats:Record<string,Hat[]>={
 newyork:[hat('cap',.17,...ball,[chalk,chalk],[navy,navy]),hat('panama',.02,...panama)],wellington:[hat('cap',.17,...ball,[chalk,chalk]),hat('visor',.03,...visors)],miami:[hat('cap',.26,[chalk,chalk],[chalk,chalk],[navy,navy],[night,night],[0xd9ccac,0xd9ccac],[stone,stone],[black,black]),hat('panama',.13,[0xe2d6b8,black],[0xd3bd8e,brown],[plait,brown],[0xe2d6b8,0xe2d6b8],[chalk,black],[0xb08c5a,black],[0xe2d6b8,night])],
 alpine:[hat('stetson',.075,...western),hat('cap',.12,[red,chalk],[red,red],[night,night],[denim,bark],[bottle,chalk])],
 mexico:[hat('stetson',.17,[0xdccfa8,brown],[0xe4dcc6,black],[0xdccfa8,0xdccfa8],[0xe4dcc6,0xe4dcc6],[plait,brown],[0xdccfa8,black]),hat('cap',.08,[night,night],[chalk,chalk],[black,black],[chalk,navy],[0x23355c,chalk])],
 rio:[hat('cap',.13,[chalk,chalk],[night,night],[black,black],[stone,stone],[sun,bottle]),hat('visor',.03,[chalk,chalk])],
 sydney:[hat('stetson',.17,[brown,black],[0x6b5236,brown],[0x8c6d4d,brown],[plait,brown],[0x4b4a3c,black]),hat('cap',.14,...ball,[bottle,sun],[bottle,sun])],
 falsterbo:[hat('cap',.09,[navy,navy],[chalk,chalk],[night,night],[navy,chalk]),hat('bucket',.03,[chalk,chalk],[navy,navy],[stone,stone]),hat('panama',.02,...panama)],stockholm:[hat('bucket',.055,[royal,sun],[navy,navy],[stone,stone],[linen,linen],[navy,navy]),hat('cap',.07,[navy,navy],[chalk,chalk],[night,night],[stone,stone])],
 rotterdam:[hat('bucket',.035,[orange,orange],[chalk,chalk],[navy,navy],[navy,navy]),hat('cap',.06,[navy,navy],[night,night],[orange,orange])],
 stgallen:[hat('bucket',.09,[red,red],[chalk,chalk],[linen,linen],[olive,olive])],hamburg:[hat('cap',.05,[night,night],[navy,red],[stone,stone])],iron:[hat('bucket',.07,[bottle,chalk],[bottle,bottle],[olive,olive],[navy,navy])],
 cable:[hat('cap',.085,[chalk,chalk],[chalk,chalk],[navy,navy],[stone,stone],[0x23355c,0x23355c],[blush,blush],[night,night],[olive,olive]),hat('panama',.02,...panama)],
 athens:[hat('visor',.15,...visors),hat('bucket',.07,[linen,linen],[chalk,chalk],[denim,denim],[olive,olive])],villa:[hat('cap',.085,[chalk,chalk],[navy,navy],[night,night],[chalk,chalk],[sand,sand],[black,black]),hat('panama',.028,...panama)],
 harbour:[hat('panama',.12,...panama),hat('visor',.10,...visors)],versailles:[hat('panama',.225,...plaited,[0xe8e2d2,night],[0xe8e2d2,black],[0xdfd3b4,brown],[0xe8e2d2,navy],[0xe0d6bd,wine],[0xe8e2d2,0xe8e2d2]),hat('cap',.235,[chalk,chalk],[navy,navy],[chalk,chalk],[chalk,chalk],[sand,sand],[red,red],[linen,linen]),hat('bucket',.13,[linen,linen],[chalk,chalk],[chalk,chalk],[denim,denim]),hat('visor',.04,...visors)],chantilly:[hat('panama',.018,...plaited),hat('cap',.13,[navy,navy],[chalk,chalk],[ink,ink],[denim,denim],[sand,sand]),hat('visor',.03,...visors)],
 labaule:[hat('panama',.022,...plaited),hat('cap',.16,[navy,navy],[chalk,chalk],[ink,ink],[denim,denim],[sand,sand]),hat('visor',.03,...visors)],hickstead:[hat('panama',.075,...panama),hat('cap',.055,[navy,navy],[bottle,bottle],[linen,linen],[red,red],[0x23355c,0x23355c],[stone,stone])],royal:[hat('cap',.13,[chalk,chalk],[navy,navy],[chalk,chalk],[night,night],[linen,linen],[blush,blush]),hat('panama',.21,...panama)],
 ramatuelle:[hat('panama',.07,...panama),hat('visor',.10,...visors)],cascais:[hat('panama',.035,...panama),hat('cap',.10,[night,night],[navy,navy],[red,red],[chalk,chalk])],vejer:[hat('boater',.07,[0x1d1c1e,black],[0x8d8a84,black],[plait,black],[plait,brown]),hat('visor',.05,...visors)],barcelona:[hat('panama',.022,...panama),hat('visor',.035,...visors)],
 shanghai:[hat('visor',.09,...visors),hat('bucket',.07,[linen,linen],[black,black],[navy,navy])],tokyo:[hat('cap',.05,[night,night],[black,black],[stone,stone])],crescent:[hat('cap',.04,[black,black],[wine,chalk],[night,night])],alula:[hat('cap',.16,[linen,linen],[navy,navy],[black,black],[stone,stone],[chalk,chalk],[olive,olive]),hat('panama',.09,...panama)],hall:[hat('cap',.03,[black,black],[red,chalk])],
 // The countryside.
 attica:[hat('visor',.10,...visors),hat('bucket',.12,[linen,linen],[chalk,chalk],[olive,olive])],alps:[hat('stetson',.22,...western),hat('cap',.16,...ball)],jungle:[hat('cap',.17,[sun,bottle],[bottle,sun],[night,night],[chalk,chalk]),hat('bucket',.09,[linen,linen],[olive,olive])],
 bluegrass:[hat('cap',.24,[royal,royal],[royal,chalk],...ball),hat('panama',.09,...panama)],lavender:[hat('panama',.18,...panama),hat('visor',.06,...visors)],blossom:[hat('bucket',.13,[linen,linen],[navy,navy],[black,black],[blush,blush]),hat('visor',.06,...visors)],
 shore:[hat('cap',.07,[navy,navy],[bottle,bottle],[olive,olive],[linen,linen])],autumn:[hat('cap',.08,[navy,navy],[bottle,bottle],[olive,olive],[wine,wine])],heather:[hat('bucket',.07,[olive,olive],[navy,navy],[moss,moss])]
}
const scarf=(share:number,...dyes:[number,number,number])=>({share,dyes})
const scarves={france:scarf(.17,0x24427f,0xc9c6bd,0xa3262d),hellas:scarf(.14,0x1f4f94,0xc9c6bd,0x1f4f94),italia:scarf(.16,0x1f6b45,0xc9c6bd,0xa3262d),monaco:scarf(.09,0xa8232b,0xc9c6bd,0xa8232b),swiss:scarf(.17,0xa8232b,0xc9c6bd,0xa8232b),eire:scarf(.20,0x1f6b45,0xc9c6bd,0xc06a28),
 union:scarf(.12,0x1c2f5e,0xc9c6bd,0xa3262d),german:scarf(.16,0x17181b,0xa3262d,0xcf9d2c),sverige:scarf(.18,0x20569a,0xd8ae33,0x20569a),oranje:scarf(.05,0xe0701f,0xe0701f,0xc9c6bd),states:scarf(.10,0x1c2f5e,0xc9c6bd,0xa3262d),canada:scarf(.13,0xa8232b,0xc9c6bd,0xa8232b),
 mexico:scarf(.18,0x1f6b45,0xc9c6bd,0xa3262d),brasil:scarf(.20,0xd3b02b,0x1d7a49,0xd3b02b),nippon:scarf(.10,0xc9c6bd,0xa8232b,0xc9c6bd),china:scarf(.12,0xa8232b,0xcf9d2c,0xa8232b),gold:scarf(.13,0x1f5b3a,0xcfa02e,0x1f5b3a),catalunya:scarf(.12,0xcf9d2c,0xa3262d,0xcf9d2c),portugal:scarf(.12,0x1f6b45,0xa3262d,0xa3262d)}
const places:Record<string,Place>={
 athens:{dress:'hellas',clubs:0,lid:.36,dark:.82,scarf:scarves.hellas,cool:.1,draw:.96,brim:.5},cable:{dress:'soers',dark:.17,wave:.4,lid:.46,clubs:0,smart:.35,cool:.30,brim:.12,draw:1,flags:.3,heart:1.12,linen:.8},alpine:{dress:'foothills',wave:.2,lid:.72,front:.34,loose:.6,clubs:0,cool:.62,draw:.98,brim:.6,flags:.6,heart:1.12},iron:{dress:'ballsbridge',dark:.34,wave:.3,lid:.42,front:.36,clubs:0,smart:.2,cool:1.15,draw:.97,flags:.4,heart:1.06},
 bercy:{dress:'soiree',front:.36,long:.86,women:2.9,smart:.22,scarf:scarf(.11,0x17181b,0xa3262d,0x17181b),cool:1.85,draw:1,flags:.2,wave:.15,heart:1.08,dark:.52,clubs:0},villa:{dress:'roma',dark:.84,long:.70,women:1.7,clubs:0,scarf:scarves.italia,cool:.3,draw:.97},glass:{dress:'gala',smart:1,scarf:scarves.france,cool:2.1,draw:.97},harbour:{dress:'riviera',dark:.66,flags:0,scarf:scarves.monaco,cool:.15,draw:.94,brim:.3,lid:.33,clubs:0},crescent:{dress:'shaqab',women:1.1,cool:1.7,draw:.82,dark:.8,clubs:0,who:{g:.60,a:.08,b:.08},flags:.5,heart:.80},
 hall:{dress:'gala',smart:.7,scarf:scarves.swiss,cool:2.7,draw:1,flags:.4,heart:1.06},royal:{dress:'chelsea',long:.6,women:1.6,clubs:0,cool:.3,draw:1,flags:.5,wave:.4,heart:.85,brim:.12},
 hickstead:{dress:'sussex',dark:.30,wave:.3,lid:.30,front:.24,clubs:0,smart:.3,cool:.85,draw:.93,flags:.3,heart:.92},versailles:{dress:'august',dark:.20,clubs:0,scarf:scarves.france,cool:.5,draw:.93,brim:-.05,flags:.8,wave:.5,heart:1.1},chantilly:{dress:'juillet',dark:.5,clubs:0,cool:.45,draw:.95,brim:-.14,flags:.04,wave:.12,heart:.9},labaule:{dress:'atlantique',dark:.42,clubs:0,scarf:scarves.france,cool:.3,draw:.97,brim:-.10,flags:.06,wave:.15,heart:1},hamburg:{dress:'elbe',dark:.40,wave:.2,lid:.46,front:.18,clubs:0,smart:.25,cool:.75,draw:.96,brim:.4},
 stockholm:{dress:'sverige',long:.72,women:1.9,clubs:0,smart:.2,cool:.75,draw:.97,flags:.5,heart:1.05},stgallen:{dress:'meadow',dark:.38,wave:.25,lid:1.1,front:.24,loose:.16,clubs:0,cool:.10,draw:.97,brim:.6,flags:.8},rotterdam:{dress:'oranje',dark:.30,clubs:0,scarf:scarves.oranje,cool:1.0,draw:.93,flags:.7,heart:1.1},falsterbo:{dress:'skane',cool:.35,draw:.985,flags:1,clubs:0},
 wellington:{dress:'palm',lid:.34,cool:.6,draw:.74,clubs:0,heart:.9},miami:{dress:'gulls',lid:.36,dark:.32,faded:.75,long:.74,women:1.8,cool:.05,draw:.86,brim:.19,clubs:0},newyork:{dress:'harbor',flags:.6,lid:.36,cool:.12,draw:.92,who:{b:.12,a:.10},clubs:0,heart:1.05},mexico:{dress:'campo',lid:.30,dark:.94,scarf:{...scarves.mexico,share:.03},cool:.4,draw:.94,brim:.35,clubs:0,flags:1,heart:1.2,ola:true},rio:{dress:'lagoa',flags:.8,lid:.34,dark:.80,cool:.2,draw:.62,who:{b:.22},clubs:0,heart:1.1},
 shanghai:{dress:'shanghai',clubs:0,wave:.3,lid:.32,dark:.97,smart:.25,scarf:scarves.china,cool:1.3,draw:.93,noon:.34,who:{a:.86,b:.01},flags:.4,heart:.86},tokyo:{dress:'asia',clubs:0,lid:.36,dark:.96,scarf:scarves.nippon,cool:2.5,draw:.86,who:{a:.92,b:.01},flags:.4,heart:.74},sydney:{dress:'harbourside',clubs:0,lid:.38,dark:.5,scarf:scarves.gold,cool:.9,draw:.82,brim:.5,flags:.5,heart:1.05},alula:{dress:'oasis',clubs:0,lid:.55,dark:.42,smart:.22,cool:1.1,draw:.74,who:{g:.58,b:.10},flags:.5,heart:.78},
 ramatuelle:{dress:'riviera',dark:.62,flags:0,cool:.1,draw:.82,brim:.4,lid:.36,clubs:0},cascais:{dress:'lusa',dark:.82,flags:0,scarf:scarves.portugal,cool:.7,draw:.97,lid:.34,clubs:0},vejer:{dress:'costa',dark:.88,cool:.8,draw:.80,brim:.3,lid:.34,clubs:0},barcelona:{dress:'costa',dark:.88,scarf:scarves.catalunya,cool:.9,draw:.95,lid:.36,clubs:0}
}
// The countryside: rain jackets and tweed in Burghley in October, shirts under the pines of Lazio.
const fields:Record<string,Place>={
 attica:{dress:'south',cool:.35,draw:1,brim:.7},alps:{dress:'spring',cool:1.5,draw:1,brim:.4},jungle:{dress:'latin',cool:.35,draw:1,who:{b:.34},brim:.5},shore:{dress:'park',cool:1.7,draw:1},autumn:{dress:'park',cool:1.95,draw:1},
 blossom:{dress:'asia',cool:1.35,draw:1,who:{a:.88,b:.01}},lavender:{dress:'south',cool:.5,draw:1,brim:.7},heather:{dress:'park',cool:1.9,draw:1},bluegrass:{dress:'spring',cool:1.1,draw:1,brim:.4,who:{b:.10,a:.05}}
}
for(const all of [places,fields])for(const [name,p] of Object.entries(all))p.hats=hats[name]
export function placeOf(c?:Course):Place{
 if(c?.mode===2)return fields[c.land??'attica']??fields.attica
 const s=stops[c?.circuit?.site??0]
 return places[s.scene==='survey'?s.place??'':s.hall==='bercy'?s.hall:s.scene]??places.athens
}
// The share of those on seats who hold a small flag.
export const waving=(site:number)=>.0115*(placeOf({mode:0,circuit:{site}} as unknown as Course).wave??1)
// How cool it is where the public sits. An evening asks for a jacket, but not where it stays as warm as it was at noon.
export const coolness=(c?:Course)=>{const p=placeOf(c),hall=stops[c?.circuit?.site??0].scene==='hall';return Math.min(3,p.cool+(c?.circuit?.hour==='evening'||c?.night&&!hall?.75*Math.min(1,.2+1.6*p.cool):0))}
// Under a roof with lamps nobody needs a hat with a brim or dark glasses.
export const indoors=(c?:Course)=>{const s=c?.home||c?.mode===2?'':stops[c?.circuit?.site??0].scene;return s==='hall'||s==='glass'}
export const dressOf=(c?:Course)=>dresses[placeOf(c).dress]

// The figures of the two sheets, in the order of tools/assets/people/crowd.py.
// S for summer, M for a day that may turn, W for winter, F formal, G the Gulf, w the white robe of it,
// K a child; then skin: a Asian, b dark; h a hat with a wide brim.
export const seatedKit=['S','S','S','Sh','Sa','S','Sb','SMa','SK','SK','SM','SM','M','M','SMF','SMF','Mb','M','M','M','MW','Wa','Gw','W','G','MW','WK','SMa',
 // Three with a flag, whom nobody invites, and then the bodies that the others do not have.
 '','','','SM','SM','SMW','SM','SM','SM','Sb','S','SM','SMK']
export const standingKit=['S','S','SMF','SM','M','S','M','S','M','SMb','Sh','MWa','SM','M','Gw','G']
export const railKit=['M','M','M','M','SM','S','SM','M','MW','S','SM','MWa','M','SMb','SM','M','W','M','S','SK','M','SMF','G','G','M','S','S','SM','M','MW','M','SM']
export const kitOf=(g:{sheet:string,who?:number})=>(g.sheet==='seated'?seatedKit:g.sheet==='standing'?standingKit:railKit)[g.who??0]??''
// Whose long trousers can be shorts on a hot day: those dressed for summer. 1 for pale legs, 2 for dark ones. Those whose legs were
// painted bare stay as they are.
const painted={seated:[2,13,31],standing:[4,22],rail:[3,7,20]}
export const hemmed=(sheet:'seated'|'standing'|'rail')=>(sheet==='seated'?seatedKit:sheet==='standing'?standingKit:railKit).map((k,i)=>!k.includes('S')||painted[sheet].includes(i)?0:k.includes('b')?2:1)
// How many come like that: on the photograph of New York's stand in September every other pair of legs is bare, at a race day in town nobody's.
export const hotLegs=(c?:Course)=>!c||indoors(c)||c.home||c.night?0:.54*Math.max(0,Math.min(1,(.95-coolness(c))/.7))*(1-Math.min(1,1.6*(placeOf(c).smart??0)))
// Those of the seated with a straw hat that is no wide one: nobody keeps it on in a hall.
const strawHats=[2,34]
// What people wear at home: T-shirts, hoodies, a check from the garden, a cap from the petrol station.
export const everyday={seated:[0,4,5,11,16,18,35,36,37,38],standing:[0,1,5,7,9],rail:[4,5,8,9,17,19]}
// The women on the sheets, for a show whose public has been counted.
const women={seated:[1,3,5,7,12,15,16,21,23,25,29,32,36,39],standing:[1,3,6,7,9,10,11,13],rail:[0,2,4,6,8,9,11,15,16,18,21]}
// A Grand Prix in town is an evening out for riders and their friends: fewer white heads than on a weekday, more women under forty.
const evening:Record<number,number>={10:.5,12:1.25,15:1.1,17:1.2,19:.5,25:1.35,31:.5,32:.65,33:.3,39:1.35}
const amount=(kit:string,t:number)=>{
 const s=Math.max(0,Math.min(1,1.62-.72*t)),w=Math.max(0,Math.min(1,(t-1.55)/1.1)),m=Math.max(0,Math.min(1,t*.62))*(1-.45*w)
 return Math.max(kit.includes('S')?s:0,kit.includes('M')?m:0,kit.includes('W')?w:0)
}
// How often each figure comes to this show. Sun hats stay at home at night.
// Who dresses for it when the rain is on the radar: shirts and tweed stay in the wardrobe, jackets and scarves come out.
export function guestList(kits:string[],c?:Course,chill=0){
 const p=placeOf(c),t=Math.min(3,coolness(c)+chill),mix={g:0,a:.05,b:.06,...p.who},n={a:0,b:0,g:0,o:0}
 const smart=p.smart??0,home=kits===seatedKit?everyday.seated:kits===standingKit?everyday.standing:kits===railKit?everyday.rail:[]
 const kind=(k:string)=>k.includes('G')?'g':k.includes('a')?'a':k.includes('b')?'b':'o',raw=kits.map((k,i)=>indoors(c)&&(k.includes('h')||kits===seatedKit&&strawHats.includes(i))?0:k.includes('G')?k.includes('w')?2.2:1:amount(k,t)*(home.includes(i)?1-.88*smart:1)*(kits===seatedKit?1+smart*((evening[i]??1)-1):1)*(k.includes('K')?0:k.includes('F')?(.55+.75*smart)*(chill>.9?.6:1):chill>.9&&k.includes('S')?.34:k.includes('h')?(chill?.1:1)*(.35+1.6*(p.brim??0))*(c?.night?.12:c?.circuit?.hour==='evening'?.5:1):1))
 for(const i of kits===seatedKit?women.seated:kits===standingKit?women.standing:kits===railKit?women.rail:[])raw[i]*=p.women??1.45
 raw.forEach((v,i)=>n[kind(kits[i])]+=v)
 const rest=1-mix.g-mix.a-mix.b,to={g:mix.g,a:mix.a,b:mix.b,o:Math.max(0,rest)}
 return raw.map((v,i)=>{const k=kind(kits[i]);return n[k]?v/n[k]*to[k]:0})
}
export const childrenOf=(kits:string[],c?:Course,chill=0)=>{const t=Math.min(3,coolness(c)+chill);return kits.map((k,i)=>k.includes('K')&&amount(k,t)>.15?i:-1).filter(i=>i>=0)}
// Jackets, padded vests and jumpers in the order of the sheets. None of them is white:
// a pale one is wool or canvas.
export const warmth={seated:[10,12,13,16,17,18,19,20,21,23,25,26],standing:[4,6,8,9,11,13],rail:[0,1,2,3,8,11,12,14,15,16,17]}
export const pale=(c:number)=>c===white||c===cream||c===linen||c===chalk
// On a hot day it is no wool but thin cotton: whoever has such a body wears one more of the colours of the place.
export const wool=(q:number,d?:Dress,cool=9)=>d&&cool<.7?d.some.filter(c=>!pale(c))[Math.floor(q*d.some.filter(c=>!pale(c)).length)]:[0x8d8474,0x74736e,ash,0x9a8c74,grey,olive][Math.floor(6*q)]
// One colour for one person. r and q are two numbers from 0 to 1.
export function colourFor(d:Dress,cool:number,r:number,q:number){
 const pick=(a:number[])=>a[Math.min(a.length-1,Math.floor(q*a.length))],pale=d.white*(cool<1?1.:cool>2?.45:.86-.2*(cool-1))
 if(r<pale)return d.linens?pick(d.linens):q<.55?chalk:q<.8?white:cream
 // Beside a photograph of a full stand there were too few who stand out.
 const x=(r-pale)/(1-pale)*1.03,[a,b]=d.share
 return x<a?pick(d.most):x<a+b?pick(d.some):pick(d.rare)
}
// Two shirts of one colour. White does not count: on a hot day there are three of them in a row.
export const alike=(a:number,b:number)=>{const c=[16,8,0].map(k=>[a>>k&255,b>>k&255]);return !c.every(([p,q])=>p>198&&q>198)&&c.reduce((n,[p,q])=>n+Math.abs(p-q),0)<54}
// The colour of a club, dulled as cloth that has been washed.
export function clubColour(c:Course|undefined,r:number){
 const s=stops[c?.circuit?.site??0]
 return r<.55?s.trim:r<.72?navy:r<.86?white:bottle
}

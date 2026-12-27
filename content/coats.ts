// The colours of horses. Reflectances are linear and were set against
// photographs: the body, the soft parts under the belly and in the flank,
// and the points. Mane and tail go with the coat, as they do in life.
type Tone=[number,number,number]
// rust: what the sun has made of the outermost hairs, and of no others. A bay has a black mane and not a brown one.
export type Hair={mane:number,streak:number,tip:number,tail:number[],silver?:boolean,rust?:number}
export type Coat={
 label:string,group:string
 coat:Tone,pale:Tone,dark:Tone
 points:number,mealy:number      // how far the dark points and the soft parts reach
 top?:number                     // how much darker the back is than the barrel, 1 if not given
 gloss:number,sheen:number
 dapple?:[number,number,number]  // how many, depth of the net between them, darkness of the legs
 roan?:number                    // share of white hairs over the body
 fleck?:number                   // rust-coloured flecks in a white coat
 line?:number                    // stripe along the back and bars on the legs
 pied?:number                    // which arrangement of patches
 hair:Hair
}
const blackHair:Hair={mane:0x161312,streak:0x1c1816,tip:0x2c201a,rust:0x623d29,tail:[0x1c1816,0x161312,0x1f1a17,0x231d19,0x171413,0x151313]}
const inkHair:Hair={mane:0x131212,streak:0x1c1a1a,tip:0x252120,rust:0x40312b,tail:[0x171515,0x1a1716,0x1e1b1a,0x181717,0x1b1816,0x201c1b]}
// Copper, and never redder than the coat: cherry it was a wig.
const redHair:Hair={mane:0x5e3422,streak:0x7b4529,tip:0x99603a,tail:[0x6b412b,0x5a301f,0x7a4c34,0x6e4028,0x4f2b1c,0x5e3525]}
const steelHair:Hair={mane:0x5f5e60,streak:0xa8a7a4,tip:0xd2cfc8,tail:[0x918e8b,0x706e70,0x969699,0xa8a5a1,0x646369,0x7e7c7c],silver:true}
const whiteHair:Hair={mane:0xb8b4ab,streak:0xdad7ce,tip:0xebe7de,tail:[0xcbc7be,0xb9b5ad,0xd2cfc7,0xdad7cf,0xadaaa2,0xc2beb6],silver:true}
const flaxHair:Hair={mane:0xb48c69,streak:0xdab895,tip:0xf1dcc2,tail:[0xc39b78,0xab825e,0xcdaa86,0xdaba98,0x99704c,0xb58c69]}
const creamHair:Hair={mane:0xc9bda4,streak:0xe6dcc6,tip:0xf6efde,tail:[0xd8ccb3,0xc4b79c,0xdfd5bf,0xe8dfcb,0xb9ab8e,0xcec2a8]}
const seal:Hair={mane:0x181413,streak:0x231b18,tip:0x2b1f19,rust:0x4e3226,tail:[0x201917,0x181413,0x261d19,0x1c1715,0x151312,0x1a1615]}
const dusk:Hair={mane:0x161313,streak:0x211b19,tip:0x2e231e,rust:0x614433,tail:[0x1b1717,0x151313,0x231c1a,0x1a1614,0x191614,0x151314]}
const mixed:Hair={mane:0x3b3a3e,streak:0x7d7b7c,tip:0xb3aea6,tail:[0x55535a,0x3a393f,0x6a686c,0x7c797a,0x2c2b30,0x4a484e],silver:true}
// A colour of light, for a page.
export const css=(c:readonly number[],k=1)=>'rgb('+c.map(v=>Math.round(255*Math.pow(Math.min(1,v*k),1/2.2))).join(' ')+')'
export const coats={
 bright:{label:'Bright bay',group:'Bay',coat:[.160,.0635,.0205],pale:[.345,.178,.066],dark:[.0125,.0092,.0080],points:1,mealy:.8,gloss:1.02,sheen:.18,hair:blackHair},
 darkbay:{label:'Dark bay',group:'Bay',coat:[.0345,.0142,.0086],pale:[.086,.0385,.0195],dark:[.0100,.0080,.0074],points:1,mealy:.75,top:1.7,gloss:1.05,sheen:.18,hair:blackHair},
 dappledbay:{label:'Dappled bay',group:'Bay',coat:[.110,.0410,.0145],pale:[.240,.106,.041],dark:[.0115,.0088,.0078],points:1,mealy:.8,gloss:1.1,sheen:.16,dapple:[.8,.52,0],hair:blackHair},
 seal:{label:'Seal brown',group:'Bay',coat:[.0168,.0102,.0080],pale:[.052,.0250,.0142],dark:[.0088,.0075,.0072],points:1,mealy:.85,top:1.3,gloss:1.1,sheen:.10,hair:seal},
 chestnut:{label:'Chestnut',group:'Chestnut',coat:[.124,.0372,.0148],pale:[.232,.094,.042],dark:[.095,.0345,.0170],points:.72,mealy:.7,gloss:1.05,sheen:.18,hair:redHair},
 liver:{label:'Liver chestnut',group:'Chestnut',coat:[.062,.0215,.0098],pale:[.138,.054,.024],dark:[.040,.0135,.0072],points:.7,mealy:.7,gloss:1.1,sheen:.14,hair:{mane:0x3a1c12,streak:0x5c3020,tip:0x8a5436,tail:[0x47241a,0x371a11,0x532c1f,0x4a2518,0x2d150e,0x3d1f16]}},
 flaxen:{label:'Flaxen chestnut',group:'Chestnut',coat:[.150,.0555,.0210],pale:[.305,.148,.064],dark:[.098,.036,.0175],points:.6,mealy:.95,gloss:1.02,sheen:.18,hair:flaxHair},
 black:{label:'Black',group:'Black and grey',coat:[.0070,.0067,.0070],pale:[.031,.0185,.0118],dark:[.0066,.0063,.0066],points:1,mealy:.8,gloss:1.15,sheen:.05,hair:inkHair},
 steel:{label:'Steel grey',group:'Black and grey',coat:[.150,.147,.150],pale:[.270,.262,.252],dark:[.020,.0190,.0200],points:.95,mealy:.7,gloss:.92,sheen:.12,dapple:[1.05,.86,.92],hair:mixed},
 dapple:{label:'Dapple grey',group:'Black and grey',coat:[.40,.385,.365],pale:[.56,.54,.50],dark:[.052,.049,.050],points:.82,mealy:.8,gloss:.72,sheen:.18,dapple:[1,.62,.62],fleck:.45,hair:steelHair},
 fleabitten:{label:'Flea-bitten grey',group:'Black and grey',coat:[.60,.575,.535],pale:[.62,.585,.54],dark:[.150,.130,.122],points:.62,mealy:.5,gloss:.62,sheen:.18,fleck:1,hair:{...whiteHair,mane:0xa39c90}},
 white:{label:'White grey',group:'Black and grey',coat:[.655,.635,.60],pale:[.63,.595,.555],dark:[.175,.160,.158],points:.52,mealy:.5,gloss:.60,sheen:.18,hair:whiteHair},
 palomino:{label:'Palomino',group:'Dun and cream',coat:[.445,.248,.094],pale:[.640,.460,.270],dark:[.330,.180,.070],points:.45,mealy:.9,gloss:1,sheen:.2,hair:creamHair},
 buckskin:{label:'Buckskin',group:'Dun and cream',coat:[.335,.196,.092],pale:[.545,.395,.250],dark:[.0125,.0095,.008],points:1,mealy:.95,top:1.9,gloss:.95,sheen:.18,dapple:[.8,.20,0],hair:dusk},
 dun:{label:'Dun',group:'Dun and cream',coat:[.290,.178,.092],pale:[.470,.335,.205],dark:[.030,.0205,.0150],points:.95,mealy:.95,gloss:.74,sheen:.18,line:1,hair:{mane:0x2b211b,streak:0xa98d68,tip:0xb9a07c,tail:[0x3a2d25,0x261d19,0x4d3d31,0x7a654d,0x1f1815,0x2f2520]}},
 blue:{label:'Blue dun',group:'Dun and cream',coat:[.142,.128,.114],pale:[.265,.235,.200],dark:[.0150,.0130,.0125],points:1,mealy:.8,gloss:.76,sheen:.14,line:1,hair:{mane:0x1b1819,streak:0x6b655f,tip:0x7d766e,tail:[0x2a2627,0x1b1819,0x393536,0x58524e,0x151314,0x242122]}},
 cremello:{label:'Cremello',group:'Dun and cream',coat:[.650,.545,.385],pale:[.700,.625,.500],dark:[.560,.440,.310],points:.4,mealy:.6,gloss:.85,sheen:.2,hair:creamHair},
 bayroan:{label:'Bay roan',group:'Roan',coat:[.116,.0440,.0175],pale:[.235,.108,.046],dark:[.0115,.0088,.0078],points:1,mealy:.6,gloss:.82,sheen:.16,roan:.42,hair:blackHair},
 redroan:{label:'Strawberry roan',group:'Roan',coat:[.170,.0600,.0220],pale:[.320,.150,.066],dark:[.104,.0380,.0185],points:.72,mealy:.6,gloss:.8,sheen:.18,roan:.42,hair:redHair},
 blueroan:{label:'Blue roan',group:'Roan',coat:[.0135,.0105,.0096],pale:[.036,.024,.017],dark:[.0100,.0082,.0076],points:1,mealy:.6,gloss:.88,sheen:.08,roan:.35,hair:inkHair},
 piebald:{label:'Piebald',group:'Coloured',coat:[.0074,.0070,.0072],pale:[.031,.0185,.0118],dark:[.0066,.0063,.0066],points:1,mealy:.5,gloss:1.1,sheen:.05,pied:1,hair:inkHair},
 skewbald:{label:'Bay skewbald',group:'Coloured',coat:[.103,.0385,.0148],pale:[.205,.092,.037],dark:[.0115,.0088,.0078],points:1,mealy:.6,gloss:1.02,sheen:.16,pied:2,hair:blackHair},
 painted:{label:'Chestnut skewbald',group:'Coloured',coat:[.150,.0540,.0200],pale:[.300,.138,.058],dark:[.098,.0350,.0170],points:.7,mealy:.6,gloss:1.02,sheen:.18,pied:3,hair:redHair}
} as const satisfies Record<string,Coat>
export type CoatId=keyof typeof coats
export const coat=(id:string):Coat=>(coats as Record<string,Coat>)[id]??coats.darkbay
// Where the colour lies on a coloured horse. Each patch is a ball in the
// frame of the standing horse: metres ahead, up and to the right, radius.
// White crosses the back, the legs are white and the head keeps its colour.
export const patches:[number,number,number,number][][]=[
 [[1.22,1.80,0,.40],[.98,1.66,.05,.24],[.62,1.18,0,.36],[.74,1.38,.18,.22],[-.62,1.30,-.24,.34],[-.88,1.42,.20,.33],[-.15,1.02,.30,.22],[.10,1.20,-.36,.23]],
 [[1.24,1.78,0,.42],[.95,1.72,-.10,.27],[.72,1.34,0,.38],[.45,1.20,-.30,.24],[-.72,1.40,0,.42],[-.48,1.12,.28,.26],[-.98,1.18,0,.24],[-.05,1.34,.40,.22]],
 [[1.24,1.78,0,.41],[.88,1.52,.12,.25],[.66,1.20,-.12,.32],[.20,1.12,.34,.27],[-.40,1.24,-.32,.31],[-.80,1.36,.16,.36],[-1.0,1.10,-.15,.2],[.02,.98,0,.20]]
]

// How people build in each part of the world: walls, roofs and windows for
// the houses on the map, and the colours of the ground between them.
import type {Fair} from './village'
import type * as T from 'three'
import type {Building} from './estate'
import type {Plant} from './groves'
import type {Mark} from './landmarks'
import type {Plan as CityPlan} from './skyline/city'

// kind: 0 plain, 1 casements, 2 tall windows, 3 ribbon windows, 4 glass curtain
// wall, 5 balconies, 6 shed or hall, 7 shops below tall windows, 8 church.
// A wall or roof is a photograph (see tools/assets/places/walls.py) and a tint.
export type Skin=readonly [number,number]
export type Style={kind:number,walls:readonly Skin[],roofs:readonly Skin[],deck:Skin,trim:readonly number[],storey:number,pitch:number,parapet:number,chimneys?:number,/* Its narrow ends have the long balconies too, and they go on round the corner. */wrap?:true}
export type Region={grand?:number,house:Partial<Style>,block:Partial<Style>,office?:Partial<Style>,hall?:Partial<Style>,barn?:Partial<Style>,church?:Partial<Style>,palace?:Partial<Style>,hut?:Partial<Style>,stand?:Partial<Style>,
 shutter?:number,balconies?:number,fronts?:boolean,/* Lit flats have a lamp, a curtain and a dark rail before them, and are no bright squares. */rooms?:boolean,spires?:number,woods:string,/* A valley floor of sand: dark gravel in sheets, old wheel tracks, ripples. */barren?:boolean,lawn:number,field:number,earth:number,soil?:number,paving:number,stripes?:boolean,tufts?:boolean,/* How much a show has walked its lawn down, 0 to 1. */worn?:number,crag?:number,cliffs?:boolean,fair?:Fair|null,beach?:boolean,parasols?:number[],hut_?:number,surf?:number,breakers?:boolean,chop?:number,/* Rows of single crests out to the horizon, so many metres long. */crests?:number,open?:number,fall?:number,deep?:number,shallow?:number,
 // The water half a kilometre out, where the bank ends and it turns blue. Without it the deep colour runs to the horizon.
 offing?:number,/* The other side of the water is built and reaches below the edge of the sea: web/arena/newyork-shore.ts. */met?:true,scans:{turf?:T.Texture,relief?:T.Texture},
 // `earth` is the sand of a beach. `soil`: the bare ground away from the water, where that is another colour.
 // What a place of its own clears away, and the trees it plants instead. See arena/places.ts.
 // Half the width and half the length of what an arena has built its own floor over: the survey stays below it there, however its ground lies.
 pit?:readonly [number,number],
 // The green of its conifers beside the scans, which were made in autumn.
 needles?:readonly [number,number,number],
 // At night, behind a ring whose floods are shut off from it, the wood is a dark shape: what share of its colour is left.
 gloom?:number,/* The green of every surveyed tree by where it stands, for woods that were studied tree by tree. */greens?:(x:number,z:number)=>readonly [number,number,number],
 // Ground steeper than `steep` inside the box [x0,z0,x1,z1] is overgrown, a plant every `gap` metres.
 thickets?:{box:readonly [number,number,number,number],gap:number,steep:number,over?:number,spires?:number,low?:readonly string[],/* How light its leaves are in each colour, 1 where nothing is said. */dye?:readonly [number,number,number],
  // Only on the higher presets.
  rich?:boolean}[],
 // Behind this line, from z to z, bare rock is the exception: gardens, walls and macchia fill what the houses leave.
 overgrown?:readonly [number,number],
 // How high a crown may reach above zero at a place, for walls that in fact stand free over the wood at their foot.
 crown?:(x:number,z:number)=>number|undefined,
 // The survey has a point every fifteen metres and turns a wall of rock into a slope: what the ground really is there.
 carve?:(x:number,z:number,y:number)=>number,
 // The towns round it where a photograph shows them clearer and lighter than the rule has it, as streets and roofs throw a high sun up
 // at the walls: how much of the usual air lies before those on the horizon, their light by day, and that of the houses this side of it.
 // dusk: at night, while the sky is not black yet: its light on their walls and in the air before them, red, green and blue, and where in it the sun went down, x and z.
 // low: how light all walls are under a low sun.
 distant?:{air:number,light:number,near:number,dusk?:readonly [number,number,number,number,number],low?:number},
 // What share of the sky's light, in each colour, falls by day on the walls of its town. A front that looks away from the sun has other houses
 // before it and half a sky over it, and the light that the ring counts with is that of an open field.
 // Three more numbers are the same for the houses at the ring itself, which stand over sunlit ground: up to 170 metres, and none of it left at 420.
 umbra?:readonly [number,number,number]|readonly [number,number,number,number,number,number],
 // The same after sunset, while the sky over the hills still gives a blue light of its own.
 gloaming?:readonly [number,number,number],
 // afterglow: in the evening class, when the sun has gone, what its last light is worth on the houses, red, green and blue. Without it they have the blue of a harbour.
 afterglow?:readonly [number,number,number],
 // Its class under lamps is ridden before it is dark: few windows are lit, no street lamp yet, and one still sees every house.
 dusk?:boolean,
 // `sown`: what grows where the map has a tree, if the place knows better.
 sown?:(p:Plant)=>Plant|undefined,
 keep?:(x:number,z:number,h:number)=>boolean,plants?:(Omit<Plant,'y'>&{up?:number,on?:number,at?:number})[],town?:(b:Building,far:boolean)=>Building|Building[]|undefined,built?:Building[],/* Trees round the houses beyond the edge of the survey. */uphill?:(far:readonly Building[])=>(Omit<Plant,'y'>&{at:number})[],mark?:(m:Mark)=>Mark|undefined,quay?:number,
 // Water that leaves the survey ahead goes on in these triangles, and the place brings the land beside it, `free` from x to x beyond z. walls: the trees that
 // the water shows, left and right of it, where they begin and how high they stand over it. Beyond the other edges is land.
 canal?:{v:number[],i:number[],free:[number,number,number],walls:[number,number,number,number]},
 // A town of its own architecture, see web/skyline/city.ts. The water shows it.
 city?:CityPlan}
const brick=0,stock=1,render=2,ashlar=3,concrete=4,boards=5,sheet=6,clay=7,slate=8,gravel=9,limestone=10
const base:Style={kind:1,walls:[[render,0xe4ddcc]],roofs:[[clay,0x9a5236]],deck:[gravel,0x8f8c84],trim:[0xeeebe2],storey:3.0,pitch:.72,parapet:1}
const generic:Record<string,Partial<Style>>={
 office:{kind:4,walls:[[render,0x6f8c98],[render,0x54707f],[render,0x7f8f8c],[render,0x47606a]],roofs:[[sheet,0x8c9294]],trim:[0xaab0b2,0x6b7174,0xd9dcda],storey:3.9},
 hall:{kind:6,walls:[[sheet,0xb9bfbe],[sheet,0x8b9aa0],[sheet,0xd6d5cc],[concrete,0xb9b4a6]],roofs:[[sheet,0x9aa0a0]],deck:[gravel,0xb5b3ab],trim:[0xe2e2dc,0x5d6a70],storey:9,pitch:.2},
 barn:{kind:6,walls:[[boards,0x4b3a2c],[boards,0x2e2924],[brick,0x93503c]],roofs:[[clay,0x8a4a34],[sheet,0x77807f],[slate,0x5a5d60]],trim:[0xd8d4c6,0x4a4036],storey:8,pitch:.62},
 church:{kind:8,walls:[[ashlar,0xb5a78a],[limestone,0xa79f8d]],roofs:[[slate,0x54585e]],trim:[0xd5ccb8],storey:40,pitch:1.02},
 tent:{kind:16,walls:[[render,0xeeeeea]],roofs:[[render,0xf1f1ed]],trim:[0xf5f5f1],storey:9,pitch:.5},
 stand:{kind:3,walls:[[concrete,0xb9b6ac],[sheet,0xd4d6d4]],roofs:[[sheet,0xc9cdcd]],trim:[0xe6e6e1],storey:4,pitch:.12,parapet:.3},
 hut:{kind:0,walls:[[boards,0x6a4f39],[render,0xd8d2c4],[brick,0x935541]],roofs:[[sheet,0x80807b],[clay,0x8d4c36],[slate,0x5c5f63]],trim:[0xe4e1d7],storey:3,pitch:.5},
 arena:{kind:8,walls:[[brick,0x6d554e]],roofs:[[slate,0x3c3a3a],[sheet,0x4a3a30]],trim:[0xa99a86],storey:11,pitch:.42},
 palace:{kind:2,walls:[[ashlar,0xcbb890],[limestone,0xc9bd9f]],roofs:[[slate,0x596470]],trim:[0xe5dcc6],storey:4.8,pitch:.9}
}
export function styles(region:Region,b:Building):Style{
 const kind=['house','block','office','hall','barn','church','tent','stand','hut','palace','arena'][b.k]
 // A tall slab of flats is not a town house, whatever the map calls it.
 const tall=b.h>30&&(kind==='block'||kind==='house')&&b.m!=='brick'
 // The great house of the place stands above its neighbours.
 if(region.grand&&b.h>=region.grand&&kind==='block')return {...base,...generic.palace,...region.palace}
 const own=tall?region.office??generic.office:(region as unknown as Record<string,Partial<Style>|undefined>)[kind]
 const style={...base,...generic[kind],...own},laid=b.m==='brick'?style.walls.filter(w=>w[0]===brick):[]
 return b.own?{...style,...b.own}:laid.length?{...style,walls:laid}:style
}
const england={house:{walls:[[brick,0x96503c],[brick,0x8a4a3a],[stock,0xa98f63],[render,0xe9e4d6]],roofs:[[clay,0x8a4a36],[slate,0x575a5f],[clay,0x74402f]],trim:[0xf0eee7],chimneys:0x8a4a3a},
 block:{kind:1,walls:[[brick,0x93503d],[render,0xe6dfcf],[stock,0xa58b60]],roofs:[[slate,0x565a60],[clay,0x7f4634]],chimneys:0x8a4a3a}} as const
export const regions:Record<string,Omit<Region,'scans'>>={
 // ---- the first ten
 attica:{house:{kind:1,walls:[[render,0xf3efe4],[render,0xeadfc8],[render,0xf0e2c6]],roofs:[[clay,0xa9603f],[gravel,0xd8d2c4]],trim:[0xf7f4ea],pitch:.38},block:{kind:5,walls:[[render,0xf1ede2],[render,0xe6dcc8]],roofs:[[gravel,0xc9c3b4]],trim:[0xf8f6ef],deck:[gravel,0xc9c3b4]},barn:{kind:6,walls:[[render,0xf0ebdd]],roofs:[[clay,0xa65c3d]],trim:[0xe8e2d2],storey:6,pitch:.34},
  hall:{kind:6,walls:[[render,0xeee9dc],[sheet,0xe4e4de]],roofs:[[sheet,0xc9cdcb],[clay,0xa65c3d]],trim:[0xf3f0e6],storey:7,pitch:.26},office:{kind:3,walls:[[render,0xeee9dc]],trim:[0xf5f2ea],storey:3.6},shutter:0x4d7c9c,spires:.05,
  woods:'mesogeia',needles:[1.85,1.75,2.05],lawn:0x6f8640,field:0xbfa968,earth:0xcdb184,paving:0x86827a},
 soers:{house:{walls:[[render,0xe4dfd3],[render,0xd9d1c0],[render,0xc9bda6],[render,0xeceae3],[brick,0x6f6257]],roofs:[[slate,0x43474d],[clay,0x5a3b32],[slate,0x50545a],[clay,0x6a4539]],trim:[0xf1efe8],pitch:.82,chimneys:0x7f4636},block:{walls:[[render,0xe7e2d5],[brick,0x995744]],roofs:[[slate,0x50555b],[clay,0x74402f]],trim:[0xefece4]},stand:{kind:3,walls:[[concrete,0xc2bfb6],[sheet,0xe2c33a]],roofs:[[sheet,0xc9cdcd]],trim:[0xe6e6e1],storey:4.4,pitch:.1,parapet:.3},
  woods:'avenue',lawn:0x5b7f36,field:0x74894a,earth:0xa9987a,paving:0x757470,stripes:true},
 foothills:{house:{kind:1,walls:[[render,0xe9dfc8],[boards,0x8a6a4a],[render,0xd6cbb4]],roofs:[[slate,0x5b5048],[slate,0x474b4e]],trim:[0xf1ece0],pitch:.6},block:{kind:1,walls:[[render,0xe6dac0],[boards,0x9a7a58]],roofs:[[slate,0x52493f]],trim:[0x5a3d28],pitch:.62},barn:{kind:6,walls:[[boards,0xe6dcc6],[boards,0x6a4a34]],roofs:[[sheet,0x35523f]],trim:[0x5a3d28],storey:7,pitch:.5},hall:{kind:6,walls:[[boards,0xe9e0cb],[sheet,0xdfd8c6]],roofs:[[sheet,0x35523f],[sheet,0x4a5f50]],trim:[0x5a3d28],storey:7.5,pitch:.34},
  woods:'foothills',lawn:0x5f7f38,field:0xa39a60,earth:0xae9a74,paving:0x7b7a76},
 ballsbridge:{house:{walls:[[brick,0x9a5340],[brick,0x8a4838],[brick,0xa7654d],[render,0xeae5d8]],roofs:[[slate,0x4f555c],[clay,0x8a4a38]],trim:[0xf4f2ea],pitch:.76,chimneys:0x9a5340},block:{kind:1,walls:[[brick,0x96503d],[brick,0xa8684f]],roofs:[[slate,0x50565c]],trim:[0xf0ede4],deck:[gravel,0x8f8d87],chimneys:0x9a5340},office:{kind:4,walls:[[render,0x6b838d],[render,0x8a9a9d]],trim:[0xb9bfc0],deck:[gravel,0x94928b],storey:3.8},hall:{kind:6,walls:[[brick,0x9a5a45],[render,0xe0dccf]],roofs:[[slate,0x5a5f64],[sheet,0x9aa1a2]],trim:[0xeae6da],storey:8,pitch:.36},palace:{kind:2,walls:[[brick,0x9a5744],[ashlar,0xb8ae98]],roofs:[[slate,0x50565c]],trim:[0xe6dfce],storey:4.6,pitch:.6},
  woods:'avenue',lawn:0x557f34,field:0x64873f,earth:0x9f8f74,paving:0x73736f,stripes:true,deep:0x18281f,shallow:0x36452f,chop:.35},
 borghese:{house:{kind:1,walls:[[render,0xd9a566],[render,0xe2c08a],[render,0xc98a58]],roofs:[[clay,0xa9683f]],trim:[0xe9dcc2],pitch:.36},block:{kind:2,walls:[[render,0xdfae6e],[render,0xe6c896],[render,0xd29a6a]],roofs:[[clay,0xa3643f]],trim:[0xe8dcc4],storey:4,pitch:.34},palace:{kind:2,walls:[[render,0xe0b276],[ashlar,0xd6c6a2]],roofs:[[clay,0xa3643f]],trim:[0xeee3cb],storey:4.8,pitch:.32},hall:{kind:0,walls:[[render,0xd9b27e]],roofs:[[clay,0xa3643f]],trim:[0xe9dcc2],storey:6,pitch:.3},shutter:0x6c6a4a,spires:.03,
  woods:'borghese',lawn:0x6b813e,field:0x8f8a52,earth:0xc7ab7f,paving:0x827d74},
 riviera:{house:{kind:1,walls:[[render,0xdfd4c2],[render,0xdbc7b3],[render,0xe8e3da],[render,0xcfb8a7]],roofs:[[clay,0x9c6f5e]],trim:[0xf0eee8],pitch:.34},block:{kind:5,walls:[[render,0xdfd6c5],[render,0xcdb7a1],[render,0xe8e3da],[render,0xbe9f8d],[render,0xd7c6b2],[brick,0x9f6d59],[render,0xe2dccd]],roofs:[[clay,0x976857],[gravel,0xc8c4bd]],trim:[0xf3f1ec,0xe9e3d8],deck:[gravel,0xc5c1ba],pitch:.3},office:{kind:5,walls:[[render,0xe6e1da],[render,0xdbd2c6],[render,0xdad7d0]],trim:[0xf1efea],deck:[gravel,0xc0bcb6],storey:3.1},palace:{kind:2,walls:[[render,0xdbcbb8],[render,0xe2d7c5]],roofs:[[clay,0x976857]],trim:[0xf0ede6],storey:4.6,pitch:.28},hall:{kind:3,walls:[[render,0xe4e0d8],[concrete,0xc7c2ba]],trim:[0xedebe6],storey:4.2},shutter:0x747a72,spires:.14,
  fronts:true,woods:'corniche',lawn:0x4d6634,field:0x5f6a40,earth:0x9c8f74,paving:0x8e8b84,crag:0x7d7863,cliffs:true,balconies:.93,deep:0x0b2a31,shallow:0x23524f,chop:.30,fall:2.6},
 rayyan:{house:{kind:1,walls:[[render,0xe9dcc2],[render,0xdfcdac],[render,0xf0e8d8]],roofs:[[gravel,0xd9ccb2]],trim:[0xf3ecdc]},block:{kind:2,walls:[[render,0xe6d7ba],[render,0xefe6d4]],trim:[0xf5efe2],deck:[gravel,0xd3c6ac]},office:{kind:4,walls:[[render,0x7a94a0],[render,0xb7a98d]],trim:[0xd9cfba],deck:[gravel,0xc9bda4]},hall:{kind:0,walls:[[render,0xe2d3b4],[render,0xd9c8a6]],trim:[0xefe6d2],deck:[gravel,0xcfc2a8],storey:7},barn:{kind:6,walls:[[render,0xe6d8bb]],roofs:[[sheet,0xcbbfa6]],trim:[0xf0e7d4],storey:7,pitch:.2},hut:{kind:0,walls:[[render,0xe0d0b0]],roofs:[[gravel,0xd3c6ac]],trim:[0xf0e7d4]},
  woods:'desert',lawn:0x5f8a3c,field:0xc9ae7f,earth:0xd9bf92,paving:0x9a948a,deep:0x123a42,shallow:0x2f7a7c},
 chelsea:{...england,house:{walls:[[brick,0x8d5e50],[brick,0x7a5046],[render,0xf0ebdf],[stock,0xb59a6c]],roofs:[[slate,0x53585e]],trim:[0xf5f2ea],storey:3.3,chimneys:0x8f4d3b},block:{kind:1,walls:[[brick,0x90604f],[brick,0x7f5448],[render,0xefe9dc]],roofs:[[slate,0x53585e]],trim:[0xf2eee4],deck:[gravel,0x8f8c85],chimneys:0x8f4d3b},palace:{kind:2,walls:[[brick,0x856355]],roofs:[[slate,0x565b61]],trim:[0xe6dcc4],storey:4.6,pitch:.72,chimneys:0x8f4d3b},hall:{kind:3,walls:[[brick,0x9c5b46],[render,0xe0dace]],trim:[0xe9e4d8],deck:[gravel,0x928f88],storey:4.2},office:{kind:4,walls:[[render,0x6a8490],[render,0x96a3a5]],trim:[0xc0c5c5],deck:[gravel,0x918f88]},
  woods:'avenue',lawn:0x5f7f38,field:0x71854a,earth:0xb09c7a,paving:0x787671,stripes:true,deep:0x2b2f26,shallow:0x4a4a38,chop:.6},
 weald:{...england,palace:{kind:1,walls:[[render,0xece8dc]],roofs:[[clay,0x7d4533]],trim:[0x3a3430],storey:3.1,pitch:.85,chimneys:0x8a4a3a},woods:'weald',tufts:true,lawn:0x5f7a35,field:0x7d8a48,earth:0x9c8a66,paving:0x74736f,stripes:true},
 ile:{house:{walls:[[render,0xe6dac0],[limestone,0xcdbf9f],[render,0xeee6d4]],roofs:[[slate,0x555d68],[clay,0x92553d]],trim:[0xe9e1cd],pitch:.9,chimneys:0x9b6a52},
  block:{kind:2,walls:[[ashlar,0xd3c19b],[render,0xe5d8bb],[ashlar,0xcbb890]],roofs:[[slate,0x525b67]],trim:[0xe9dfc8],storey:3.3,pitch:.95,chimneys:0x9b6a52},shutter:0xb9bcb4,
  woods:'avenue',lawn:0x50711b,field:0x66702c,earth:0xcdb996,paving:0x8d8a80,deep:0x3b544d,shallow:0x54695a,chop:.9},
 // The Great Stables: one order of tall arched windows below a deep slate roof.
 oise:{grand:19,house:{walls:[[render,0xe6dac0],[limestone,0xcdbf9f],[render,0xeee6d4]],roofs:[[slate,0x555d68],[clay,0x92553d]],trim:[0xe9e1cd],pitch:.9,chimneys:0x9b6a52},
  block:{kind:2,walls:[[ashlar,0xd3c19b],[render,0xe5d8bb]],roofs:[[slate,0x525b67]],trim:[0xe9dfc8],storey:3.3,pitch:.95,chimneys:0x9b6a52},palace:{kind:9,walls:[[ashlar,0xd2c09a]],roofs:[[slate,0x566069]],trim:[0xe8dcc2],storey:14,pitch:1.05},shutter:0xb9bcb4,
  woods:'avenue',lawn:0x667f3a,field:0x76854a,earth:0xb8a27a,paving:0x7b7973,deep:0x12251f,shallow:0x2b4030,chop:.35},
 atlantic:{house:{walls:[[render,0xeeebe2],[render,0xf0ede6],[render,0xe6dfcf]],roofs:[[slate,0x515a65],[slate,0x5c636c],[slate,0x495260]],trim:[0xf2efe7],pitch:1.0,chimneys:0xe4ddce},block:{kind:5,walls:[[render,0xefece4],[render,0xe6dfd0]],roofs:[[slate,0x565f6b]],trim:[0xf5f3ee]},shutter:0x7f97a4,
  woods:'atlantic',lawn:0x667f3b,field:0x7f8a4d,earth:0xc3ae84,paving:0x7c7a74,deep:0x14313a,shallow:0x47695c},
 elbe:{house:{walls:[[render,0xefece3],[brick,0x8f4b3a],[brick,0x7b4335],[render,0xf3f1ea]],roofs:[[clay,0x7f4231],[slate,0x4e5359],[clay,0x5b3b33]],trim:[0xf3f1ea],pitch:.86,chimneys:0x7b4335},block:{walls:[[brick,0x8b4a39],[render,0xe9e5da],[brick,0x9c5b44]],roofs:[[clay,0x74402f],[slate,0x50555a]],trim:[0xf0eee6],chimneys:0x7b4335},
  woods:'avenue',tufts:true,lawn:0x7b9c3c,field:0x86a048,earth:0xa9987a,paving:0x757470,stripes:true},
 stockholm:{house:{walls:[[render,0xe3c27f],[render,0xd9a86b],[boards,0x7e2f22]],roofs:[[clay,0x8f4b37],[sheet,0x3f4a45]],trim:[0xf0ece0],chimneys:0x8d5240},block:{kind:2,walls:[[brick,0x7f5244],[render,0xdcb77a],[render,0xd59c68],[render,0xe5d3ad],[brick,0xa0583f]],roofs:[[sheet,0x4b5a52],[clay,0x8b4a38],[sheet,0x35393b]],trim:[0xe9dfc9],storey:3.3,pitch:.62,chimneys:0x8d5240},palace:{kind:2,walls:[[brick,0x7d5448]],roofs:[[sheet,0x57705f]],trim:[0xc9b492],storey:4.4,chimneys:0x8d5240},
  woods:'nordic',lawn:0x5f7c38,field:0x70844a,earth:0xa39378,paving:0x73726f},
 alps:{house:{walls:[[boards,0x7a5133],[render,0xece7d9],[render,0xe8dcc2]],roofs:[[clay,0x7d4534],[slate,0x5b5148]],trim:[0xeae4d4],pitch:.52,chimneys:0xb5aa98},block:{kind:5,walls:[[render,0xe9e5da],[render,0xd9d2c1]],roofs:[[clay,0x7b4636]],trim:[0xeeece5]},hall:{kind:3,walls:[[concrete,0xc2beb3],[sheet,0xb6bcbc]],trim:[0xe2e2dc],storey:4.4},shutter:0x5b7a5a,
  woods:'mittelland',tufts:true,lawn:0x7d9f3a,field:0x87a546,earth:0xa1906f,paving:0x767571},
 maas:{house:{walls:[[brick,0x8f4f3b],[brick,0xa3664c],[stock,0xb29a72]],roofs:[[clay,0x84452f],[clay,0x4e4642]],trim:[0xf2f0e9],chimneys:0x8f4f3b},block:{kind:5,walls:[[brick,0x9a5a45],[render,0xdcd8cd]],roofs:[[gravel,0x908d85]],trim:[0xeceae3]},
  woods:'kralingen',lawn:0x5b7d36,field:0x688546,earth:0xa89878,paving:0x767571,deep:0x182c30,shallow:0x30463c,chop:.6},
 skane:{house:{walls:[[render,0xf3f1ea],[brick,0xb48e63],[boards,0x7a2e22],[boards,0xe7e3d6],[stock,0xb79b6b]],roofs:[[clay,0x9d5038],[clay,0x5a4540],[slate,0x4d4f52]],trim:[0xf5f4ef],pitch:.8,chimneys:0xa7694d},block:{walls:[[stock,0xb79b6b],[render,0xefece3]],roofs:[[clay,0x964e38]],trim:[0xf2f0ea]},
  woods:'ljung',lawn:0x6d8440,field:0x8b8c55,earth:0xc9b78f,paving:0x7c7b76,deep:0x12323b,shallow:0x3f6b62},
 florida:{house:{walls:[[render,0xf0e6d0],[render,0xe8d3b0],[render,0xf4f0e6]],roofs:[[clay,0xb27a58],[clay,0x9a6a50],[slate,0x8f8a80]],trim:[0xf7f4ec],pitch:.46},block:{kind:5,walls:[[render,0xf1e7d3],[render,0xe6cfa9]],roofs:[[clay,0xae7656]],trim:[0xf7f4ec]},barn:{kind:6,walls:[[sheet,0xe9e7df],[render,0xeee7d7]],roofs:[[sheet,0x54715f],[sheet,0xb9bcb9]],trim:[0xf5f3ec],storey:8,pitch:.42},hall:{kind:6,walls:[[render,0xeee8da],[sheet,0xe3e2da]],roofs:[[sheet,0xc6c8c4]],trim:[0xf3f1ea],storey:9,pitch:.3},
  woods:'tropics',lawn:0x5d8a34,field:0x7a9048,earth:0xd8c9a4,paving:0x868480,deep:0x1c3434,shallow:0x3d5a47,chop:.4},
 miami:{house:{kind:1,walls:[[render,0xf6efe0],[render,0xf3d9c4],[render,0xcfe3da]],roofs:[[gravel,0xd9d5ca]],trim:[0xfaf8f2]},block:{kind:5,walls:[[render,0xf7f3ea],[render,0xf5e3cf],[render,0xe9efe9],[render,0xf9ead8],[render,0xd9e6e2]],roofs:[[gravel,0xdedbd1]],deck:[gravel,0xd2cfc4],trim:[0xffffff,0xf4e6d2]},office:{kind:5,walls:[[render,0xf5f3ec],[render,0xe9e9e4]],trim:[0xffffff],deck:[gravel,0xcfccc3],storey:3.2},palace:{kind:5,walls:[[render,0xf6efe2]],trim:[0xffffff],storey:3.3},
  woods:'tropics',lawn:0x64883a,field:0x7d8d4b,earth:0xf0e3c6,paving:0x8d8b86,beach:true,surf:1,chop:.9,fall:.55,open:.5,deep:0x1d899c,shallow:0x6abac0,offing:0x1c748f},
 harbour:{house:{kind:1,walls:[[stock,0xc7ac78],[render,0xe9d9ae],[brick,0x8f4a38]],roofs:[[slate,0x565b60]],trim:[0xf2efe6],chimneys:0x8a4a3a},block:{kind:1,walls:[[brick,0x8c4a38],[brick,0x9a5540]],roofs:[[slate,0x555b61]],trim:[0xeeeae0],deck:[gravel,0x8b8983],chimneys:0x8a4a3a},palace:{kind:2,walls:[[ashlar,0x9b7f66],[brick,0x8c4a38]],roofs:[[slate,0x565b60]],trim:[0xd9cfba],storey:4},
  office:{kind:4,walls:[[render,0x4f86a6],[render,0x86b0c6],[render,0xb39670],[render,0x355f7c],[render,0xc9b693],[render,0x6ba0b8]],trim:[0xc3cdd2,0x7d8f9a,0xd8c8a6,0xb89c78],deck:[gravel,0x8f8d87],storey:3.9},
  woods:'avenue',lawn:0x63803a,field:0x75864a,earth:0xa99a80,paving:0x7b7a77,deep:0x10262a,shallow:0x23403b,chop:1.1,met:true},
 anahuac:{house:{walls:[[render,0xe6d6ba],[render,0xc9705a],[render,0xf0ebde]],roofs:[[gravel,0xa9a49a]],trim:[0xefe9da]},block:{kind:5,walls:[[render,0xe9e3d5],[concrete,0xbdb6a6],[render,0xd8b99b]],trim:[0xf0ece2]},palace:{kind:3,walls:[[concrete,0xb9b1a0],[ashlar,0xc3b59a]],roofs:[[gravel,0x9c988f]],trim:[0xd9d3c5],storey:5},
  woods:'altiplano',lawn:0x5f8237,field:0x7b8a4d,earth:0xb39a76,paving:0x7c7a75,deep:0x1d3028,shallow:0x33473a},
 guanabara:{house:{walls:[[render,0xf1ebdc],[render,0xe9d2a8]],roofs:[[clay,0xb06a48]],trim:[0xf6f3ea],pitch:.46},block:{kind:5,walls:[[render,0xf0ebe0],[render,0xd9d0bf],[render,0xe6d3bd],[concrete,0xc4bdae]],trim:[0xf5f3ec],deck:[gravel,0xb1ada3]},office:{kind:5,walls:[[render,0xeeeae0],[concrete,0xc9c2b3]],trim:[0xf5f3ec],deck:[gravel,0xaaa69c],storey:3.1},
  woods:'lagoon',lawn:0x4f7330,field:0x5f8038,earth:0xcab58c,paving:0x807e79,deep:0x15332f,shallow:0x35544a},
 huangpu:{house:{walls:[[brick,0x7d4a3c],[render,0xd9d6cc]],roofs:[[clay,0x4b4645]],trim:[0xe5e2d8]},block:{kind:5,walls:[[render,0xdcd5c6],[render,0xc9b7a2],[render,0xe6e2d8]],trim:[0xeeece4]},palace:{kind:0,walls:[[sheet,0xa3201a]],roofs:[[sheet,0x9a1f1a]],trim:[0xb3261e],deck:[gravel,0x9d9a93]},
  woods:'parkland',lawn:0x638239,field:0x748649,earth:0xb0a083,paving:0x868580,deep:0x2c3a35,shallow:0x4a5345,chop:.5},
 setagaya:{house:{walls:[[render,0xe6e1d6],[render,0xcfc7b8],[sheet,0xb7b3a9],[render,0xf0eee8]],roofs:[[slate,0x4b5057],[slate,0x6a5b52],[sheet,0x5d6468]],trim:[0xefede6],pitch:.5},block:{kind:5,walls:[[render,0xd9d3c6],[brick,0xa8806a],[render,0xe9e6de]],trim:[0xefede7],deck:[gravel,0xa3a19a]},barn:{kind:6,walls:[[boards,0x6b4a33],[render,0xe6e0d2]],roofs:[[slate,0x4b4f55]],trim:[0xe5e2d8],storey:7,pitch:.5},
  woods:'musashino',lawn:0x5b7f36,field:0x708749,earth:0xab9a7c,paving:0x7a7975},
 cumberland:{house:{walls:[[brick,0xa4674c],[render,0xe5d9c1],[stock,0xb99f72]],roofs:[[clay,0x8c4a34],[sheet,0x8a9394],[clay,0x5b4c46]],trim:[0xf1efe7],pitch:.42},block:{walls:[[brick,0xa4674c]],roofs:[[clay,0x8c4a34]]},barn:{kind:6,walls:[[sheet,0xcfd0c8],[sheet,0x9fb0a4]],roofs:[[sheet,0xb6bcb9]],trim:[0xe9e8e1],storey:8,pitch:.3},
  woods:'gums',lawn:0x7b8a45,field:0xa89c62,earth:0xb08a62,paving:0x84827c,deep:0x2c3a30,shallow:0x4a5340},
 hejaz:{house:{kind:1,walls:[[render,0xc99b72],[render,0xb98a63]],roofs:[[gravel,0xb58f69]],trim:[0xd9b28a]},block:{kind:2,walls:[[render,0xc39570]],trim:[0xdcb68e],deck:[gravel,0xb58f69]},hall:{kind:0,walls:[[render,0xb98d68]],trim:[0xcfa680],deck:[gravel,0xa98662]},hut:{kind:0,walls:[[render,0xbf946d]],roofs:[[gravel,0xb58f69]],trim:[0xd6b08a]},
  woods:'desert',crag:0xb5643c,lawn:0x6d8a44,field:0xd7b57e,earth:0xe6c790,paving:0x8d8276,beach:true},
 maures:{house:{kind:1,walls:[[render,0xe5c79c],[render,0xe0b088],[render,0xefe2c9],[limestone,0xc9b48f]],roofs:[[clay,0xb8724f],[clay,0xa96547]],trim:[0xf1e8d6],pitch:.36},block:{kind:1,walls:[[render,0xe6cba2],[render,0xe3b48d]],roofs:[[clay,0xb46f4e]],trim:[0xf1e8d6],pitch:.36},hut:{kind:0,walls:[[boards,0xb9a689],[boards,0xd9d2c2]],roofs:[[boards,0xcdbf9f]],trim:[0xf3efe6],storey:3,pitch:.3},shutter:0x7fa0a6,spires:.12,
  woods:'south',lawn:0x6d843e,field:0x8f8d56,earth:0xe9d8b4,paving:0x827f79,beach:true,surf:.7,parasols:[0xf3ead6,0xf3ead6,0x2d5f8a,0xc7a66b,0xf6f3ea],chop:.55,fall:.5,deep:0x06384f,shallow:0x4fb7ae},
 // Villas under the pines and the beach clubs on the sand, one storey of white boards.
 pampelonne:{house:{kind:1,walls:[[render,0xf1eadc],[render,0xe9dac0],[render,0xf5f2ea],[limestone,0xc9b48f]],roofs:[[clay,0xb58064],[clay,0xa8735a]],trim:[0xf1e8d6],pitch:.36},block:{kind:1,walls:[[render,0xf0e6d2],[render,0xf4f0e6]],roofs:[[clay,0xb27a5e]],trim:[0xf1e8d6],pitch:.36},hut:{kind:0,walls:[[boards,0xe8e4d9],[boards,0xc9bda6],[boards,0xf0eee8]],roofs:[[boards,0xd5d0c4],[boards,0xb9ad98]],trim:[0xf3efe6],storey:3,pitch:.3},shutter:0x7fa0a6,spires:.12,
  woods:'pinede',lawn:0x6d843e,field:0x8f8d56,earth:0xe9d8b4,paving:0x827f79,beach:true,surf:.7,parasols:[0xf3ead6,0xf3ead6,0x2d5f8a,0xc7a66b,0xf6f3ea],chop:.55,fall:.5,deep:0x06384f,shallow:0x4fb7ae},
 estoril:{house:{kind:1,walls:[[render,0xf5f1e6],[render,0xf0d6a8],[render,0xe9b9a0]],roofs:[[clay,0xb4623f],[clay,0xa65a3c]],trim:[0xfbf9f3],pitch:.5,chimneys:0xf0ece0},block:{kind:5,walls:[[render,0xf2efe6],[render,0xe9dcc2]],roofs:[[clay,0xaa5e3f]],trim:[0xf9f7f1]},shutter:0x3f6b57,spires:.08,
  woods:'estuary',lawn:0x65803a,field:0x8a8b52,earth:0xd6bf94,paving:0x82807a,deep:0x0a3040,shallow:0x3b7f80},
 gades:{house:{kind:1,walls:[[render,0xf9f7f1],[render,0xf5f2ea]],roofs:[[clay,0xb3683f],[gravel,0xe5e0d3]],trim:[0xf7f5ee],pitch:.36},block:{kind:1,walls:[[render,0xf9f7f1]],roofs:[[clay,0xb3683f]],trim:[0xf7f5ee],pitch:.36},barn:{kind:6,walls:[[render,0xf5f2ea]],roofs:[[clay,0xaa6440],[sheet,0xbdbfba]],trim:[0xe9e4d6],storey:7,pitch:.36},hall:{kind:6,walls:[[render,0xefece4]],roofs:[[sheet,0xc9cac4]],trim:[0xe9e4d6],storey:7,pitch:.3},shutter:0x3a5f7a,spires:.04,
  woods:'dehesa',lawn:0x74863f,field:0xb5a263,earth:0xd2b27e,paving:0x86827a},
 pedralbes:{house:{kind:1,walls:[[render,0xe9ddc6],[brick,0xb0724f],[limestone,0xcbbb9a]],roofs:[[clay,0xa9603f]],trim:[0xf0e9da],pitch:.4},block:{kind:5,walls:[[brick,0xa9694a],[render,0xe5dac5],[concrete,0xc2b8a4],[render,0xd2b391]],roofs:[[gravel,0xb9aa92]],trim:[0xf0ebe0],deck:[gravel,0xb39a7f]},shutter:0x5f7259,spires:.08,
  woods:'collserola',lawn:0x64803a,field:0x87884f,earth:0xcdb48a,paving:0x7f7d77},
}

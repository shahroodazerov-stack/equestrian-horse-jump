// Where the florist puts the plants at the feet of the fences: a group at each wing, the tall
// one behind and outside, boxes in front, something low that comes round the upright. Pure,
// because the planting and the ways through the ring both ask.
import {design} from './fence-style'
import {wayIn,type Course,type Gate} from '../../content/courses'
import {floorOf,open} from '../../content/small'
const {hypot,atan2,min,max,abs,sin,PI}=Math
// What stands there. `low` stays under the knee: it is the only one
// that may reach in front of the poles.
// Loose ones: `bush` is an arm's length wide, `stems` stand high and lean, `spill` hangs over its box.
export type Role='tall'|'shrub'|'mass'|'low'|'ball'|'filler'|'bush'|'stems'|'spill'
// `load` is the load of the nursery it came with, else the number of the fence says so.
export type Plant={g:Gate,side:number,role:Role,x:number,v:number,yaw:number,size:number,tone:number,out:number,z:number,load?:number,up?:number,under?:true}
export type Foot={g:Gate,side:number,x:number,v:number,plants:Plant[]}
// How far each reaches from its middle, in metres at size 1, and half the length of the boxes.
export const reach:Record<Role,number>={tall:.30,shrub:.34,mass:.19,low:.17,ball:.27,filler:.27,bush:.50,stems:.33,spill:.22}
export const half:Record<Role,number>={tall:0,shrub:0,mass:.46,low:.19,ball:0,filler:0,bush:0,stems:0,spill:.46}
// The vessels: radius or half the breadth, height, and half the length of a long one. And in which of them each thing
// grows. The others stand in the ground with their roots.
export type Shape='round'|'deep'|'long'|'tray'|'small'
export const vessels:Record<Shape,[r:number,h:number,long:number]>={round:[.205,.25,0],deep:[.205,.36,0],long:[.165,.235,.46],tray:[.125,.115,.19],small:[.15,.16,0]}
export const potted:Partial<Record<Role,Shape>>={tall:'deep',shrub:'round',mass:'long',low:'tray',stems:'small',spill:'long'}
// Nothing of a group is further out than this, so the crew walks behind it.
export const outmost=2.2,middle=1.12
export const bed=[.75,.60] as const
type Slot=[role:Role,out:number,z:number,size:number,yaw?:number]
// Where somebody clips (a palace, a hall, a Japanese garden) there may be balls of box, one large
// and one small. Everywhere else the florist brings what grows as it likes.
const clips=[5,8,11]
// Ways to dress a foot, `out` metres outside the end of the poles, z towards the horse that comes.
// Neighbours grow into each other. The first ones are always there, the others where more is wanted.
// Two of three have the large loose bush, the third is quiet.
const loose:Slot[][]=[
 [['bush',.74,.70,1.06],['tall',1.62,-.34,1.16],['stems',.58,-.66,1],['low',-.20,.62,.96,-.06],['filler',1.34,.58,1.10],['stems',1.14,-.62,.86],['filler',.20,-.60,.9]],
 [['spill',.52,.70,1.04,.06],['bush',1.40,.52,1.02],['stems',.66,-.66,1.04],['tall',1.58,-.52,1.10],['low',-.20,.66,.94,.08],['filler',1.10,-.60,1.05],['filler',.86,1.12,.80]],
 [['spill',.50,.74,1.02,-.08],['tall',1.50,-.30,1.18],['filler',1.20,.66,1.16],['filler',.52,-.62,1],['low',-.21,.66,1,.08],['stems',1.12,-.68,.9],['shrub',1.80,.44,.84]],
 [['stems',.44,.74,1.02],['bush',1.18,.62,1.10],['tall',1.60,-.44,1.14],['mass',.62,-.68,1,.06],['low',-.23,.62,.9,-.12],['filler',1.24,-.66,1],['filler',.10,-.60,.8]],
 [['bush',.66,.74,1.12],['filler',1.40,.62,1.18],['shrub',.62,-.64,1],['tall',1.40,-.40,1.12],['low',-.19,.60,.92,.10],['filler',1.12,-.66,.9],['stems',1.86,.10,.82]]
]
const cut:Slot[][]=[
 [['spill',.52,.72,1.06,.05],['tall',1.60,-.24,1.22],['bush',1.24,.70,1.04],['ball',.60,-.66,1.1],['filler',1.66,.70,1.06],['low',-.22,.64,1,-.06],['stems',1.12,-.60,.94]],
 [['bush',.70,.72,1.02],['tall',1.50,-.32,1.22],['ball',1.42,.70,.86],['shrub',.92,-.64,1.02],['low',-.19,.60,.92,.10],['filler',.40,-.62,1.02],['stems',1.84,.16,.84]],
 [['mass',.48,.76,1.02,-.09],['bush',1.22,.68,1.08],['tall',1.52,-.36,1.22],['ball',.48,-.62,.96],['filler',1.68,.62,1.0],['low',-.20,.68,1,.08],['stems',1.02,-.64,1],['ball',.90,1.22,.60]],
 [['shrub',.46,.76,1.02],['bush',1.22,.66,1],['tall',1.56,-.32,1.22],['spill',.70,-.66,1,.06],['low',-.23,.62,.9,-.12],['filler',1.30,-.70,.96],['ball',.80,1.20,.64]]
]
// Baji Koen, 2021: two or three young conifers close together, a white trough of flowers before them, or
// one loose shrub and ferns. The photographs show no foot with more than that.
const groves:Slot[][]=[
 [['tall',1.18,-.10,1.04],['tall',1.56,.22,.90],['mass',.86,.66,1,.10],['filler',1.62,.74,1.0],['tall',1.62,-.42,.98],['low',.24,.68,.9,.10],['filler',.66,-.60,.9]],
 [['bush',.96,.20,1.30],['filler',.42,.66,1.12],['filler',1.52,.60,1.2],['mass',1.10,.86,.98,-.12],['filler',1.30,-.50,1],['low',.18,.72,.9,-.08],['shrub',.70,-.62,1]],
 [['tall',1.02,.02,1.08],['tall',1.42,-.34,.94],['mass',.62,.70,1.02,-.06],['mass',1.52,.62,1,.14],['filler',.56,-.58,1],['tall',1.78,.16,.82],['low',-.12,.72,.9,.05]],
 [['shrub',.82,.30,1.24],['mass',.60,.80,1,.04],['filler',1.32,.62,1.2],['tall',1.50,-.22,1.02],['filler',.60,-.58,1.0],['mass',1.52,.84,.96,-.10],['bush',1.10,-.56,.9]]
]
// Shanghai, 2025: four or five cushions heaped into one low bank, flowers on the front of it and a dark shrub at the back.
const heaps:Slot[][]=[
 [['filler',.60,.36,1.26],['filler',1.06,.42,1.20],['tall',1.12,-.24,.80],['mass',.74,-.04,.86,.10],['filler',1.46,.10,1.16],['filler',.62,-.52,1.1],['shrub',1.52,-.36,.9]],
 [['mass',.70,.44,.92,-.06],['filler',1.24,.36,1.28],['filler',.60,.02,1.12],['tall',1.10,-.16,.86],['filler',1.54,-.06,1.10],['filler',.98,-.60,1.16]],
 [['filler',.64,.40,1.30],['shrub',1.02,.02,1.12],['filler',1.30,.40,1.18],['filler',.58,-.10,1.08],['tall',1.40,-.34,.76],['mass',.80,-.62,.9,.12],['filler',1.62,.12,1]]
]
// Markopoulo: one tall thing at the wing and a few low ones beside it, never a bank. No foot like the next.
const attic:Slot[][]=[
 [['tall',1.42,-.06,1.10],['mass',1.50,.66,1,.05],['low',1.88,.10,1]],
 [['bush',1.48,.16,1.06],['stems',1.86,-.34,1]],
 [['stems',1.36,.04,1.06],['mass',1.66,.62,1,-.06]],
 [['tall',1.42,-.12,1.04],['bush',1.72,.50,.90]],
 [['shrub',1.42,.10,1.12],['shrub',1.84,-.32,.90],['filler',1.30,.66,1]]
]
// Horsley Park: one or two things to a wing and no more, bare sand between them.
const sparse:Slot[][]=[
 [['tall',1.22,-.12,1],['mass',.78,.64,1,.06]],
 [['tall',1.06,.16,1.06]],
 [['mass',.98,.52,1,-.10],['tall',1.52,-.30,.94]],
 [['mass',.84,.58,1.02,.05],['mass',1.62,.24,.94,.42]],
 [['tall',.96,-.44,1.02],['filler',.92,.60,1.05]]
]
// White tubs in a row before each wing, two or three, as the crew sets them down from the trolley (Chantilly).
const tubs:Slot[][]=[
 [['shrub',.60,.52,1.08],['ball',1.26,.44,.94],['stems',.52,-.66,.98]],
 [['ball',.54,.56,.98],['stems',1.18,.60,1.04],['tall',1.72,.06,1.10],['shrub',1.10,-.70,.94]],
 [['stems',.58,.50,1.0],['shrub',1.22,.56,1.10],['ball',.62,-.62,.90]],
 [['tall',.62,.62,1.02],['shrub',1.28,.54,1.04],['ball',1.84,.22,.96],['stems',1.30,-.60,.96],['ball',.60,-.66,.92]],
 [['shrub',.52,.58,1.02],['shrub',1.16,.48,1.12],['ball',1.74,.40,.90]]
]
// Wide pans of white and of yellow daisies side by side, two or three to a wing, a clipped column at the upright (Rome).
const pans:Slot[][]=[
 [['shrub',.60,.58,1.08],['shrub',1.34,.50,1.0],['ball',.46,-.62,1.0],['tall',1.70,-.34,1.08]],
 [['stems',.58,.62,1.10],['shrub',1.32,.66,1.04],['stems',1.86,.10,.92],['ball',.52,-.60,.96]],
 [['ball',.42,.52,1.0],['stems',1.06,.62,1.12],['stems',1.80,.44,1.0],['shrub',.70,-.68,.96]],
 [['shrub',.64,.60,1.12],['tall',1.42,.34,1.10],['stems',.62,-.66,1.02],['shrub',1.34,-.62,.92]],
 [['stems',.60,.58,1.06],['stems',1.34,.54,1.14],['shrub',1.90,.02,.9],['ball',.44,-.60,1.04],['tall',1.16,-.52,1.06]]
]
// Barcelona, the final of 2025 (0246, 0259): four or five trays of one colour pushed together at each foot, so that it is one low bed as long as a
// man, a fern in the middle of it, and nothing that is higher than the lowest pole.
const nursery=[31],beds:Slot[][]=(['mass','spill','shrub','stems'] as const).map((a,i):Slot[]=>[[a,.60,.62,1.14,.06-.05*i],[a,1.56,.70,1.10,-.08+.04*i],[a,1.02,1.12,1.06,.10],['filler',1.08,.78,.96],[a,.68,-.70,1.10,-.08],[a,1.60,-.62,1.04,.12],[i%2?'tall':'filler',1.14,-.98,1.0]])
// The grass shows are dressed by gardeners, not by a florist: at Aachen and Calgary one closed bank of flowers from the
// upright outwards with shrubs over it, at St. Gallen a large bowl and little else, at Hickstead a few young firs.
const banks:Slot[][]=[
 [['mass',.50,.80,1.04,.05],['spill',1.42,.72,1.02,-.20],['bush',.78,.24,1.08],['tall',1.72,-.10,1.12],['low',-.20,.64,1.0,-.06],['shrub',1.34,.08,1.06],['mass',.56,-.72,1,.05],['stems',1.30,-.66,1],['filler',.44,-.30,1]],
 [['bush',.62,.36,1.10],['mass',.52,.88,1.02,-.04],['tall',1.44,-.32,1.14],['mass',1.44,.70,1.0,-.24],['low',-.21,.62,.98,.10],['stems',1.10,.10,.98],['spill',.58,-.72,1,-.06],['shrub',1.36,-.70,1],['low',1.92,.34,1.0,1.3]],
 [['spill',.54,.78,1.04,.08],['shrub',.62,.26,1.02],['mass',1.44,.62,1.0,-.30],['bush',1.24,.06,1.06],['low',-.20,.64,1.0,-.10],['tall',.70,-.62,1.10],['mass',1.36,-.66,1,.10],['filler',1.80,-.12,1],['stems',.46,-.62,.92]]
]
const bowls:Slot[][]=[
 [['bush',.66,.70,1.02],['tall',.98,-.36,1.10],['shrub',1.58,.42,1.0],['low',-.19,.62,1,.06],['mass',.56,-.76,1,.04],['stems',1.62,-.52,1],['low',1.24,1.02,1.05]],
 [['spill',.62,.74,1.02,.16],['tall',.56,.14,1.06],['bush',1.52,.38,.96],['low',-.20,.62,1,.06],['stems',1.10,-.62,1.02],['shrub',.50,-.68,1],['filler',1.86,-.28,.9]],
 [['shrub',.52,.74,1.04],['bush',1.28,.62,1.02],['stems',.62,-.30,1.04],['low',-.20,.64,1.04,.06],['tall',1.42,-.40,1.10],['mass',.60,-.86,1,-.05],['low',1.86,.90,1]]
]
const firs:Slot[][]=[
 [['bush',.70,.62,1.08],['tall',1.42,-.18,1.10],['stems',.54,-.62,1.06],['low',-.18,.62,1.0],['shrub',1.18,-.72,1.0],['mass',1.52,.74,1.0,-.12],['filler',.44,.98,1]],
 [['tall',.62,-.18,1.04],['stems',.56,.70,1.02],['shrub',1.26,.44,1.10],['low',-.18,.66,.94],['bush',1.24,-.62,.98],['spill',1.70,.92,1,.20],['filler',.44,-.66,1]],
 [['shrub',.56,.64,1.06],['bush',1.30,.30,1.04],['low',-.19,.60,1.0],['tall',.66,-.70,1.06],['stems',1.50,-.62,1.10],['mass',1.10,1.0,1.0,.10],['filler',1.92,.10,.9]]
]
// At Versailles a bank of fern lies before and behind every wing and grows into it, the white behind the green.
const banked:Slot[][]=[
 [['bush',.70,.44,1.10],['filler',.46,.92,1.04],['filler',1.12,.86,1.10],['stems',1.34,.36,1.02],['filler',.52,-.62,1.02],['filler',1.66,.70,1.0],['tall',1.62,-.06,1.0],['shrub',1.14,-.58,1.0],['low',-.20,.66,1.0]],
 [['shrub',.52,.50,1.08],['stems',.94,.84,1.04],['filler',.44,.94,1.02],['filler',1.48,.60,1.10],['filler',1.0,.30,1.06],['bush',.90,-.66,1.0],['ball',1.52,.10,.92],['filler',1.86,.26,.96],['low',-.21,.64,1.0]],
 [['bush',.98,.40,1.12],['filler',.44,.70,1.08],['filler',.98,1.0,1.04],['filler',1.60,.72,1.04],['shrub',.54,-.64,1.0],['stems',.60,.98,.94],['tall',1.70,.02,1.02],['filler',1.20,-.60,1.0],['low',-.19,.66,.96]]
]
// The tour on sand: two or three great ferns at each wing that touch, flowers in the middle of them, and at one foot in three something higher.
const sands:Slot[][]=[
 [['bush',.62,.74,1.06],['shrub',1.42,.50,1.06],['stems',.60,-.68,1.06],['low',-.20,.62,.98,-.06],['filler',1.78,-.30,1.10],['mass',1.20,-.74,1,.08],['filler',1.96,.62,1]],
 [['mass',.54,.76,1.04,.06],['bush',1.44,.58,1.02],['shrub',.58,-.68,1.06],['tall',1.52,-.46,1.0],['low',-.21,.64,.94,.08],['stems',1.86,.02,.94],['filler',1.06,-.80,1]],
 [['shrub',.46,.74,1.08],['stems',1.14,.70,1.10],['bush',.70,-.76,.98],['filler',1.72,.48,1.16],['spill',1.52,-.60,1,-.10],['low',-.20,.62,.96,.10],['filler',1.30,.02,1]],
 [['spill',.52,.76,1.04,-.05],['filler',1.24,.60,1.16],['stems',.52,-.66,1.04],['ball',1.34,-.58,1.05],['shrub',1.78,.40,1],['filler',.92,-.76,1.1]]
]
// Mexico City: deep beds. A ball of box or a podocarpus as high as the wing, flowers of one colour before it, ferns along the front.
const beds_:Slot[][]=[
 [['ball',.88,.76,1.10],['mass',1.50,.60,1.04,.10],['filler',.42,1.00,1.10],['filler',.92,1.26,1.14],['low',1.34,1.12,1.30],['tall',1.62,-.34,1.04],['shrub',.62,-.76,1.04]],
 [['tall',1.44,.34,1.10],['shrub',1.22,.84,1.08],['bush',.66,.80,1.04],['filler',1.84,.70,1.16],['low',-.20,.62,.96,.10],['spill',1.34,-.64,1,-.08],['filler',.62,-.74,1.12]],
 [['bush',.58,.78,1.06],['tall',1.28,.62,1.02],['low',.98,1.10,1.30],['filler',1.50,1.06,1.14],['ball',1.26,-.70,1.02],['mass',.60,-.78,.98,.05],['filler',1.90,.10,1.05]],
 [['shrub',.52,.76,1.10],['filler',1.10,.74,1.18],['low',.80,1.18,1.25],['stems',.56,-.70,1.04],['tall',1.60,-.06,1.06],['filler',1.24,-.76,1.12]]
]
// Rio: palms at the outside, red leaves and ferns before them, and a pot of flowers where one looks first.
const clubs:Slot[][]=[
 [['tall',.60,.70,1.04],['bush',1.28,.66,1.0],['mass',1.44,-.34,1.02],['ball',.64,-.70,1.0],['low',-.20,.62,.95],['filler',1.92,.44,1.1]],
 [['shrub',.56,.72,1.08],['shrub',1.16,.54,.94],['stems',1.60,.10,1.02],['bush',.62,-.72,1.04],['filler',1.24,-.64,1.16],['low',-.21,.64,1]],
 [['mass',.58,.74,1.02,.05],['ball',1.22,.80,1.0],['tall',1.50,-.02,.94],['shrub',.60,-.70,1.0],['spill',1.26,-.74,.94],['filler',1.96,.60,1]],
 [['stems',.50,.70,1.04],['mass',1.14,.62,1.0,-.10],['shrub',1.78,.20,1.04],['tall',.70,-.62,1.0],['filler',1.30,-.70,1.16],['low',-.20,.62,.94,.10]]
]
// Before a pool there are no poles to look at, so the front corners carry it all.
const water:Slot[]=[['spill',.62,.42,1,.10],['filler',.42,-.10,.94],['tall',1.06,-.34,.86],['stems',.62,-.74,.90],['filler',1.26,.34,.84],['filler',.46,-1.24,.92],['shrub',.96,-1.24,.72]]
// In a ring half as wide as a field the track, or the way to another fence, often takes the ground of a whole group. There one or two small tubs
// stand close under the wing.
const small:Slot[]=[['filler',.44,.56,.86],['stems',.42,-.58,.84],['mass',.62,.60,.84,.05],['filler',.36,-.56,.80],['mass',.60,-.62,.80,-.05],['filler',.34,1.02,.76],['shrub',.42,-1.02,.76],['low',-.20,.60,.90]]
const heapWater:Slot[]=[['filler',.56,.40,1.2],['filler',1.0,.34,1.15],['mass',.62,-.12,.9,.1],['tall',1.10,-.30,.8],['filler',.60,-.70,1.15],['filler',1.02,-.98,1.1]]
// AlUla: pots set down one by one where the camera looks, two or three to a wing, some wings with none in front.
const pots:Slot[][]=[
 [['tall',1.38,.10,1.05],['low',.74,.60,1.30,.06],['low',1.10,.74,1.16,1.2]],
 [['mass',1.02,.56,.96,-.08],['shrub',1.50,-.24,.92]],
 [['low',.66,.56,1.24,.10],['shrub',1.12,.50,.80],['tall',1.62,-.12,.98]],
 [['tall',1.34,-.30,1.0]],
 [['shrub',1.10,.36,.96],['low',1.52,.58,1.28,.7],['low',.60,-.58,1.2,.12]],
 [['low',1.04,.48,1.36,.3]]
]
const dice=(a:number,b:number,c:number)=>{const q=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return q-Math.floor(q)}
// Metres ahead of a fence and to its right.
export const across=(g:Gate,x:number,v:number):[number,number]=>{const a=x-g.p[0],b=v-g.p[1];return [a*g.d[0]+b*g.d[1],a*g.d[1]-b*g.d[0]]}
// Port Hercule (0059, 0062, 0119): big white tubs that touch, a red one beside a white one before the foot of the wing and a clipped tree out
// of their middle, never a single small pot.
const port:Slot[][]=[
 [['shrub',.46,.64,1.24],['tall',.82,.30,1.02],['filler',.96,.78,1.18],['shrub',1.38,.44,1.18],['low',-.20,.62,.98],['filler',.20,-.60,.9]],
 [['filler',.44,.62,1.26],['tall',.72,.16,1.05],['shrub',1.00,.62,1.20],['filler',1.46,.28,1.14],['low',-.21,.62,.96],['stems',.44,-.62,1.0]],
 [['shrub',.50,.58,1.28],['shrub',.98,.74,1.18],['tall',1.30,.20,1.06],['filler',1.64,.66,1.14],['low',-.20,.62,.98],['filler',.52,-.62,1]],
 [['filler',.42,.60,1.22],['shrub',.88,.46,1.26],['filler',1.32,.70,1.16],['tall',1.12,-.30,1.02],['low',-.23,.62,.9],['filler',.10,-.60,.8]]
]
const grounds:Partial<Record<number,Slot[][]>>={6:port,0:attic,24:heaps,25:groves,26:sparse,27:pots,11:banked,1:banks,2:banks,3:bowls,4:pans,10:firs,12:tubs,14:banks,16:bowls,19:sands,20:sands,21:sands,22:beds_,23:clubs},baskets:Slot[]=[['tall',.66,-.46,1.22],['shrub',1.44,.10,1.16]]
export function feetOf(c:Course):Foot[]{
 const jumps=c.g.filter(g=>g.k===1||g.k===2),floor=floorOf(c),site=c.circuit?.site??0,out:Foot[]=[],set:Plant[]=[],way=[...c.route,...wayIn(c)]
 const free=(g:Gate,x:number,v:number,r:number,low:boolean)=>open(floor,x,-v)>r+.55
  &&!way.some(p=>hypot(x-p[0],v-p[1])<r+(low||floor.tight?1.18:1.46))
  &&!c.g.some(o=>{
   if(o===g)return false
   const [a,s]=across(o,x,v),wide=abs(s)-o.w/2,to=o.l??0
   // Between the two flags of the start and the finish there is only the line; at a flag itself nobody sets a tub.
   if(floor.tight&&!o.k&&abs(across(g,x,v)[1])-g.w/2+r<1.2)return abs(wide)<.5+r&&abs(a)<.7+r
   // In a narrow ring one fence stands before the next at five metres. What is no wider than its own wing takes nothing more from the way.
   if(floor.tight&&o.k&&abs(across(g,x,v)[1])-g.w/2+r<1.2)return wide<1.9+r&&a>-1.3-r&&a<to+1.3+r
   // Its own wings and what stands at them, and the way to it and from it.
   return o.k?wide<1.9+r&&a>-1.3-r&&a<to+1.3+r||wide<.35+r&&a>-9&&a<to+7:wide<1.9+r&&a>-1.6-r&&a<1.6+r||wide<.4+r&&abs(a)<6
  })
  &&!set.some(o=>o.g!==g&&hypot(o.x-x,o.v-v)<r+reach[o.role]*o.size+.3)
 // Monaco, final of 2023: before an upright of plain poles three tubs of red ginger stand between the wings, their leaves reach through it.
 const beneath=(g:Gate,own:number)=>{const d=design(c,g);if(site!==6||!floor.tight||g.k!==1||g.l||!d||d.hung.length||d.room||d.level<1.12||d.level-(d.rails-1)*.305<.6)return []
  return [-.27,.02,.30].map((t,i):Plant=>{const e=t*g.w+.10*(dice(own,i,3)-.5),z=-.27-.08*dice(own,i,4);return {g,side:t<0?-1:1,role:'tall',x:g.p[0]+e*g.d[1]+z*g.d[0],v:g.p[1]-e*g.d[0]+z*g.d[1],yaw:6.28*dice(own,i,5),size:.64+.09*dice(own,i,6),tone:dice(own,i,7),out:abs(e)-g.w/2,z,load:1,under:true}})}
 const plans=nursery.includes(site)?beds:grounds[site]??(clips.includes(site)?cut:loose),many=plans.length
 for(const g of jumps){
  const first=g.num===1&&g.part<2,sponsor=design(c,g)?.kind==='sign'||g===jumps[jumps.length-1],pool=g.k===2,own=g.num*5+site*3
  // The parts of a combination share one choice, and its later parts are thinner: there the eye wants poles.
  const rail=beneath(g,own);if(rail.length)out.push({g,side:0,x:g.p[0],v:g.p[1],plants:rail})
  const big=!pool&&design(c,g)?.giant,woven=site===0&&design(c,g)?.own===3,plan=woven?baskets:pool?site===24?heapWater:water:plans[own%many],rich=first||sponsor?3:pool?1:g.part>1?0:1
  for(const side of [-1,1]){
   const seed=own+g.part*.37+(side>0?.5:0),slots=woven||pool&&!nursery.includes(site)?plan:pool?beds[3]:nursery.includes(site)||side>0===(own%3>0)?plan:plans[(own+1+(g.num&1))%many],more=rich+(dice(seed,site,1)<.4?1:0)-(dice(seed,site,2)<.35?1:0),plants:Plant[]=[]
   const put=([was,o,z,size,yaw=0]:Slot,i:number)=>{
    if(big&&was==='tall')return
    // One ball to a foot, never two beside each other.
    const kind=big&&z>0&&was!=='low'?many===4&&i%3===0?'ball':grounds[site]?was==='mass'||was==='spill'?was:'low':'filler':was,role=kind==='ball'&&plants.some(p=>p.role==='ball')?'filler':kind
    const q=(n:number)=>dice(seed,i+n*.31,site+n),s=size*(role==='low'?.94+.10*q(1):.90+.22*q(1)),r=reach[role]*s,h=half[role]*s
    let far=o+.07*(q(2)-.5),deep=z+.09*(q(3)-.5)
    // The great fence of the show is as deep as a cart, and nothing stands before its feet.
    if(big)deep+=deep>0?.16:-.24
    if(role==='low')far=max(far,h+r-.44)
    // On the side with the number nothing hides it.
    if(side>0&&!pool&&far>1.05&&deep>-.1&&role!=='low'){if(role==='tall')deep=-.42;else if(role==='shrub'||role==='stems')deep=min(deep,-.95);else if(far>1.3)deep=max(deep,.86)}
    if(big&&far<1.2&&abs(deep)<.37+r)deep=(deep<0?-1:1)*(.37+r)
    // What stands behind goes behind the back plane of a spread, or beside its cups.
    if(!pool&&g.l&&deep<-.5)deep-=g.l
    else if(!pool&&g.l&&deep<-.2)deep-=g.l*.45
    const X=side*(g.w/2+far),turn=side*yaw+.22*(q(4)-.5)
    const at=(e:number):[number,number]=>{const a=X+e*Math.cos(turn),b=deep-e*sin(turn);return [g.p[0]+a*g.d[1]-b*g.d[0],g.p[1]-a*g.d[0]-b*g.d[1]]}
    if(far+h+r>outmost)return
    if(!(h?[-h,0,h]:[0]).every(e=>{const [x,v]=at(e);return free(g,x,v,r,role==='low')}))return
    const [x,v]=at(0);if(plants.some(p=>hypot(p.x-x,p.v-v)<.62*min(r+reach[p.role]*p.size,.6)))return
    plants.push({g,side,role,x,v,yaw:atan2(-g.d[0],g.d[1])+turn+(h||site===22&&(role==='bush'||role==='shrub')?0:PI*2*q(5)),size:s,tone:q(6),out:far,z:deep})
   }
   slots.slice(0,5+more).forEach(put);if(floor.tight&&!pool&&plants.filter(p=>p.out+reach[p.role]*p.size<1.15).length<2)small.forEach((s,i)=>{if(plants.length<4)put(s,30+i)})
   // Along a spread stands one more, between the two planes.
   if(!pool&&g.l>.9&&side===(own%2?1:-1))put(['filler',.50,-g.l/2+.28,.92],19)
   if(!plants.length)continue
   const X=side*(g.w/2+middle),e=[g.p[0]+X*g.d[1],g.p[1]-X*g.d[0]]
   // The ground the group takes as a whole. Where the track runs by too close only what stands under the wing stays.
   const clear=!way.some(p=>hypot(e[0]-p[0],e[1]-p[1])<2.8)&&!out.some(o=>hypot(o.x-e[0],o.v-e[1])<2.42)
   const left=clear?plants:plants.filter(p=>p.out+reach[p.role]*p.size<1.15)
   if(!left.length)continue
   set.push(...left);out.push({g,side,x:e[0],v:e[1],plants:left})
  }
 }
 return out
}

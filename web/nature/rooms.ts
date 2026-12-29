// Rooms along the ride: a wood that he gallops into out of the sun, a sunken lane, a belt of trees before a view. Each
// land has a list of them by metre of the course, each of one kind, and everything here is built from that list: which
// trees stand where, how high the banks rise, how narrow the way gets, where the sun falls in. The meshes that belong to
// them alone (cut banks, roots, bamboo, walls, hedges) are in rooms-build.ts. A new room is a new line in the table.
import {clip,rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {groundAt,suggested,type Course,type P as Flat} from '../../content/courses'
import {riverOf,tide} from '../../content/country'
import {ofLand,planted} from './of-land'
import {wayOf,type Way} from './progress'
import {skirts} from './skirts'
import type {Plant,Species} from '../groves'
import type {Dead} from './deadwood'
import type {Keep} from './moments/cue'
import {passages} from './beside'
import {reaching,type Bough} from './boughs'
import {views} from './close'
import {ringKeep} from './gneiss'
import {boxed,boxKeep} from './box-place'

// A kind of tree, how tall it grows, how often it comes, and how wide its crown is against the usual one.
export type Stem=readonly [name:string,h:number,share:number,wide?:number]
export type Room={
 kind:'wood'|'hollow'|'screen'|'open',name:string
 from:number,to:number              // metres along the course
 sides?:readonly (-1|1)[]           // -1 is his left hand. Both, if nothing is said
 deep?:number                       // how far the wood reaches from the way, metres
 near?:number                       // where the first trunks stand, metres from the middle of the way
 roof?:readonly Stem[]              // the great trees
 mid?:readonly Stem[]               // those that close the view under their crowns
 front?:readonly Stem[]              // more for the front row: slender ones whose crowns begin high up
 step?:number                       // metres from one trunk of the front row to the next, about
 young?:readonly Stem[]             // saplings, most of them at the mouths and at the back
 brush?:readonly Stem[]             // what stands under them, up to the way
 full?:readonly [number,number,number,number]   // how many of each for a hundred metres and one side
 bank?:readonly [left:number,right:number]      // how high the land rises beside the way
 top?:'hedge'|'wall'|'yew'          // what a bank or a side is crowned with
 rails?:-1|1                        // a board fence on this hand
 stones?:number                     // boulders for a hundred metres
 culms?:'giant'|'moso'              // bamboo that is built: it meets above the way
 roots?:boolean,lianas?:boolean     // of great trees, across the litter and down from the crowns
 dead?:number                       // of a hundred metres so many stumps, dead trees and fallen ones
 way?:number                        // half the width of the trodden way, metres
 beams?:number                      // shafts of light for a hundred metres
 lone?:readonly (readonly [m:number,off:number,name:string,h:number,wide:number])[]   // single trees that were chosen
 rank?:readonly [name:string,h:number,step:number,off:number,wide:number]              // set by hand, one like the other, on both sides
 // What runs along beside the way: split rails, a sand fence, a dry stone wall, a rough hedge, rushes, marram. 0 is both hands.
 line?:readonly (readonly [what:'split'|'sand'|'dry'|'hedge'|'rushes'|'posts'|'live'|'iron'|'bamboo'|'marram',side:-1|0|1,off:number,from?:number,to?:number])[]
 // One thing at a place (rooms-things.ts): which, at what metre, how far to the side, turned by how much, how large.
 things?:readonly (readonly [what:string,m:number,off:number,turn?:number,size?:number])[]
 gates?:readonly number[]           // torii that stand across the way
 // Running water beside the way: its middle, half its width, how far below the way. With `steps` it is a mountain stream
 // (streams.ts) that falls over a step every so many metres, and `fall` is how much deeper it lies at its end.
 creek?:{side:-1|1,off:number,wide:number,drop:number,stones:number,steps?:number,fall?:number}
 // Still water beside the way (pond.ts): its level is measured from the way at metre `at`; the shore in points of metre, near edge, far edge.
 pond?:{side:-1|1,at:number,drop:number,deep:number,shore:readonly (readonly [m:number,near:number,far:number])[]}
 place?:string                      // a place that sites.ts builds
 wild?:number                       // no tree of the woods stands nearer than this many metres: the place is built by a file of its own
}
export const rooms:Record<string,readonly Room[]>={
 // Rio. Out of the glare into the hall of the fig trees, a red lane that the rain has cut, a tunnel of bamboo.
 jungle:[
  {kind:'wood',name:'Hall of the fig trees',from:463,to:583,deep:34,near:5.8,roof:[['giant2',29,.38,1.05],['giant3',24,.62,1.1]],front:[['palm3',14,.35],['giant5',15,.2],['giant7',14,.1]],mid:[['giant4',15.5,.46,1.25],['giant4!',14,.16,1.2],['giant5',14,.12],['palm3',13,.26]],young:[['giant6',7.6,.34],['palm3',7.5,.44],['giant5',7,.22]],brush:[['treefern0',4.0,.40],['banana1',4.6,.28],['banana0',4.0,.20],['treefern0',2.4,.12]],full:[13,20,16,44],bank:[.9,.7],roots:true,lianas:true,dead:4,way:3.3,beams:16},
  {kind:'open',name:'Trees by the ford road',from:1355,to:1415,near:7.6,step:26,line:[['live',1,6.0,1358,1396]],roof:[['giant4',18,.5,1.2],['giant7',17,.5,1.25]],brush:[['treefern0',2.6,1]],way:4.2},
  {kind:'hollow',name:'Red lane',from:1619,to:1719,deep:26,near:7.6,roof:[['giant3',22,.5,1.1],['giant2',27,.5]],mid:[['giant4',13,.6,1.2],['palm3',12,.4]],young:[['giant6',7,.4],['palm3',6.5,.4],['giant5',6.5,.2]],brush:[['treefern0',3.6,.5],['banana1',4.2,.3],['treefern0',2.2,.2]],full:[6,12,8,40],bank:[2.5,2.1],roots:true,lianas:true,dead:2,way:3.0,beams:6},
  {kind:'open',name:'Ipes in the pasture',from:2095,to:2192,near:7.8,step:34,line:[['live',-1,5.9,2098,2164]],roof:[['giant7',18,.6,1.25],['giant4',18,.4,1.2]],brush:[['treefern0',2.6,1]],way:4.2},
  {kind:'wood',name:'Bamboo tunnel',from:2752,to:2900,deep:28,near:9.5,roof:[['giant3',23,1,1.1]],step:11,mid:[['bamboo0',10,.7],['giant4',13,.3,1.1]],young:[['bamboo0',7.5,1]],brush:[['treefern0',3.2,.6],['banana1',4,.4]],full:[4,26,12,26],culms:'giant',way:2.9,beams:15}
 ],
 // The Highlands. The moor is open; so the birches of one glen, the old road of the drovers between its walls, and one
 // stand of the pines that were always there, count for more than a forest would.
 heather:[
  {kind:'open',name:'Ring of stones',from:106,to:166,near:9,place:'ring',wild:0,way:2.9},
  {kind:'open',name:'Peat burn',from:311,to:368,near:9,place:'clapper',wild:14,creek:{side:1,off:8.5,wide:1.25,drop:.52,fall:.25,steps:12,stones:0},lone:[[322,-6.9,'birch1',13,.95]],line:[['dry',-1,6.0,311,354]],way:3.2},
  {kind:'wood',name:'Birch glen',from:662,to:783,deep:32,near:5.7,step:3.6,roof:[['birch1',15.5,.62,.95],['pine3',18,.16],['birch1+',15,.22,.95]],front:[['birch1',16.5,.5,.9]],mid:[['birch1',12.5,.45],['birch2',10.5,.35],['birch1+',12,.2]],young:[['birch2',5.6,.7],['birch1',6,.3]],brush:[['hazel1',1.7,.36],['briar0',1.2,.40],['bush1',1.1,.24]],full:[15,22,16,22],bank:[.95,.6],dead:7,stones:16,way:3.1,beams:12},
  {kind:'open',name:'Deserted street',from:1530,to:1631,near:9,place:'clachan',wild:19,lone:[[1556,-9.6,'birch2',7.5,.8],[1601,9.4,'birch2',6.5,.8]],way:3.0},
  {kind:'open',name:'Peat cutting',from:1686,to:1763,near:9,place:'peatbank',wild:12,things:[['peats',1700,8.6],['peats',1706,8.9,.3,.85],['peats',1722,-9.0,.2],['peats',1729,-8.8],['peats',1744,8.8,.2,.9]],way:3.0},
  {kind:'open',name:'Two pines',from:1828,to:1926,near:7.6,step:34,line:[['dry',1,5.9,1832,1880],['posts',-1,5.8,1896,1926]],roof:[['pine3',18,.6],['pine4',15,.4]],stones:8,way:4.4},
  {kind:'hollow',name:'Drove road',from:2050,to:2145,deep:22,near:8.6,roof:[['birch2',9.5,1]],mid:[['birch2',8,1]],young:[['birch2',4.5,1]],brush:[['hazel1',1.9,.5],['briar0',1.3,.5]],full:[2,2,2,16],bank:[1.55,1.35],top:'wall',stones:10,way:3.1},
  {kind:'wood',name:'Old pines',from:2650,to:2772,deep:36,near:6.0,step:6.5,roof:[['pine3',18.5,.62],['pine4',15,.38]],mid:[['pine4',12.5,.5],['pine3',13.5,.35],['birch2',8.5,.15]],young:[['pine4',5.5,.6],['birch2',4.5,.4]],brush:[['briar0',1.0,.4],['bush1',1.0,.35],['hazel1',1.4,.25]],full:[11,9,7,14],bank:[.7,1.0],roots:true,dead:7,stones:12,way:3.3,beams:9}
 ],
 // Kentucky. The wood along the creek, white limbs over the way; a farm lane between a hedge and white boards; and the
 // oaks that stood there before the first farmer came.
 bluegrass:[
  {kind:'wood',name:'Creek wood',from:443,to:549,deep:34,near:6.0,step:5,roof:[['maple3+',25,.62,.95],['oak1+',21,.38,.9]],front:[['maple3+',27,.5,.9]],mid:[['maple1+',15.5,.40],['maple0+',14,.34],['maple3+',16,.26]],young:[['maple2+',6,.5],['maple0+',6.5,.5]],brush:[['hazel0',2.6,.4],['hazel1',1.9,.3],['briar0+',1.3,.3]],full:[11,20,13,30],bank:[.8,.35],roots:true,dead:6,creek:{side:1,off:9.4,wide:1.5,drop:.55,fall:.30,steps:13,stones:0},way:3.2,beams:13},
  {kind:'open',name:'Oaks on the hill',from:680,to:783,near:7.6,step:44,roof:[['oak1+',22,.6,1.1],['maple3+',23,.4,1.1]],way:4.4},
  {kind:'hollow',name:'Hedge lane',from:1177,to:1284,deep:24,near:7.6,step:13,roof:[['oak0+',17,.5],['maple1+',17,.5]],mid:[['maple0+',12,.6],['oak2+',11,.4]],young:[['maple2+',5.5,1]],brush:[['hazel0',2.7,.5],['hazel1',2.1,.3],['briar0+',1.5,.2]],full:[2,5,5,22],bank:[1.35,1.15],top:'hedge',rails:-1,way:3.1},
  {kind:'wood',name:'Bur oaks',from:2458,to:2577,deep:36,near:6.9,step:6.4,roof:[['oak1+',23,.55,.95],['oak0+',22,.25,.9],['maple1+',21,.20,.9]],mid:[['maple1+',15,.5],['oak1+',15,.5]],young:[['maple0+',6,1]],brush:[['hazel1',1.7,.5],['briar0+',1.2,.5]],full:[11,12,5,10],roots:true,dead:4,way:3.4,beams:9}
 ],
 // Burghley in October: an old ride of oak and beech deep in its own leaves, a walk between yews that have been clipped
 // for three hundred years, and a hanger of beeches whose roots hold up the bank.
 autumn:[
  {kind:'wood',name:'Oak and beech ride',from:453,to:564,deep:34,near:6.0,step:5,roof:[['beech1',25,.42,.95],['oak1',21,.26,.95],['beech0',23,.18,.85],['oak1+',20,.14,.95]],front:[['beech1',28,.6,.85],['oak1',23,.4,.9]],mid:[['beech0',14,.34],['maple1!',13,.14],['oak1+',14,.22],['birch1',14,.30]],young:[['beech0',6,.4],['maple0',6,.3],['birch2',6,.3]],brush:[['hazel0',2.5,.36],['briar0',1.4,.36],['hazel1',1.9,.28]],full:[12,20,12,26],bank:[.9,1.1],roots:true,dead:7,way:3.3,beams:14},
  {kind:'open',name:'Oaks of the park',from:700,to:810,near:7.8,step:42,line:[['iron',1,5.9,704,768],['iron',-1,6.1,752,806]],roof:[['oak1',22,.4,1.1],['oak1+',21,.35,1.1],['oak3',20,.25,1.1]],brush:[['briar0',1.3,1]],way:4.4},
  {kind:'screen',name:'Yew walk',from:1394,to:1496,deep:20,near:10,top:'yew',mid:[['beech1',17,.4],['oak1',15,.6]],full:[0,5,0,0],way:3.6},
  {kind:'wood',name:'Beech hanger',from:2508,to:2655,deep:34,near:6.8,step:6.5,roof:[['beech1',26,.7,.95],['beech0',24,.3,.85]],front:[['beech1',29,1,.85]],mid:[['beech1',15,.5],['beech0',13,.5]],young:[['beech0',6,.6],['maple1!',6,.4]],brush:[['hazel1',1.8,.5],['briar0',1.3,.5]],full:[11,14,8,12],bank:[2.0,1.5],roots:true,dead:6,way:3.2,beams:11},
  {kind:'open',name:'Last oaks',from:2790,to:3010,near:7.8,step:52,line:[['iron',-1,5.9,2796,2862],['dry',1,6.2,2874,2930],['iron',1,6.0,2944,3006]],roof:[['oak1',22,.4,1.1],['beech1',26,.25,.95],['oak1+',21,.35,1.1]],brush:[['briar0',1.3,1]],way:4.4}
 ],
 // The Flathead: old spruces and larches with the dead ones between them, a burn that comes down beside the ride, aspens
 // that tremble when nothing else moves, and a lane between split rails.
 alps:[
  {kind:'wood',name:'Old spruces',from:684,to:800,deep:36,near:6.2,step:5.2,roof:[['spruce1',29,.40,.95],['spruce4',26,.34,.95],['pine1',25,.26]],front:[['spruce1',31,.6,.9],['pine1',26,.4]],mid:[['spruce1',19,.46],['spruce4',17,.24],['spruce3',15,.30]],young:[['spruce3',6,.7],['spruce0',7,.3]],brush:[['hazel1',1.8,.4],['briar0+',1.2,.6]],full:[12,20,12,18],bank:[.8,.55],roots:true,dead:9,stones:22,way:3.1,beams:14},
  {kind:'wood',name:'Aspens',from:1757,to:1894,deep:30,near:5.7,step:3.1,roof:[['birch1+',17,.8,.9],['birch2+',14,.2,.9]],front:[['birch1+',18.5,.8,.85]],mid:[['birch1+',14,.6,.9],['birch2+',11.5,.4]],young:[['birch2+',5.5,.8],['spruce3',5,.2]],brush:[['hazel1',1.6,.5],['briar0+',1.1,.5]],full:[18,26,14,16],dead:6,stones:7,way:3.2,beams:10},
  {kind:'open',name:'Beaver pond',from:1068,to:1157,near:9,place:'pond',wild:12,pond:{side:-1,at:1150,drop:.55,deep:1.2,shore:[[1073,21,28],[1081,15.5,34],[1090,11.6,39],[1099,9.2,42],[1110,8.1,44],[1122,7.5,45],[1135,7.0,44],[1146,7.0,38],[1152,7.3,30],[1156,9,22]]},way:3.4},
  {kind:'open',name:'The burn',from:2166,to:2332,near:8.6,place:'burnt',wild:27,creek:{side:1,off:8.9,wide:2.35,drop:.42,fall:.75,steps:12,stones:0},line:[['split',-1,5.4,2170,2206],['split',-1,5.5,2268,2300]],way:3.5},
  {kind:'screen',name:'Lane between split rails',from:2660,to:2788,deep:20,near:9.5,line:[['split',0,5.7]],mid:[['birch1+',12,.6],['spruce3',12,.4]],young:[['birch2+',5,1]],brush:[['hazel1',1.7,.5],['briar0+',1.2,.5]],full:[0,4,4,14],things:[['logs',2694,7.6],['gate',2741,-6.3]],way:3.2}
 ],
 // Norfolk: the way out through the dunes until the sea stands in the gap; the bones of a ship; a creek with boats that
 // wait for the tide; the pines that the wind has bent; and two hollow ways between dunes with marram on the rim.
 shore:[
  {kind:'hollow',name:'Gap in the dunes',from:246,to:316,deep:20,near:9,bank:[3.0,2.6],line:[['sand',-1,5.6,250,292],['sand',1,5.7,272,308]],way:3.4},
  {kind:'open',name:'Bones of a ship',from:408,to:500,near:9,things:[['groyne',415,5.2],['ship',454,.001],['groyne',492,5.2]],way:4},
  {kind:'open',name:'Creek at low water',from:1152,to:1280,near:9,creek:{side:1,off:9.8,wide:3.0,drop:.9,stones:0},line:[['rushes',1,6.6]],things:[['boat',1176,-7.6,.10,1],['jetty',1196,6.0],['dinghy',1212,8.9,.22,1],['boat',1236,9.4,-.12,.9],['pots',1248,-6.3],['dinghy',1263,-6.7,1.2,.95]],way:3.7},
  {kind:'wood',name:'Pines in the wind',from:1348,to:1445,deep:34,near:6.6,step:5.0,roof:[['pine1',21,.75,.95],['pine2',19,.25]],front:[['pine1',22,1,.9]],mid:[['pine1',15,.5],['pine2',13,.5]],young:[['pine2',5,.5],['birch2',5,.5]],brush:[['bush1',1.0,.5],['bush2',1.1,.5]],full:[14,20,9,12],bank:[1.3,.9],roots:true,dead:6,way:3.0,beams:9},
  {kind:'hollow',name:'Marram way',from:1528,to:1635,deep:22,near:9,bank:[3.3,3.0],line:[['sand',-1,5.5,1534,1588],['sand',1,5.6,1600,1632]],way:3.0},
  {kind:'hollow',name:'High dunes',from:1703,to:1790,deep:22,near:9,bank:[2.7,3.5],lone:[[1722,11.5,'pine1',15,1],[1766,-11,'pine1',17,.95]],line:[['sand',1,5.5,1708,1752],['posts',-1,5.4,1748,1786]],way:3.0},
  {kind:'open',name:'Last sand',from:1988,to:2050,near:9,line:[['marram',0,5.4],['sand',-1,5.8,1990,2028]],things:[['groyne',2036,5.4]],way:3.8}
 ],
 // Karuizawa: out of the pink into the green of a bamboo grove, nine gates that nine families gave, and the cherries by the stream.
 blossom:[
  {kind:'wood',name:'Bamboo grove',from:646,to:768,deep:28,near:9.5,step:11,roof:[['spruce6',26,.7],['spruce6',22,.3]],mid:[['bamboo0',10.5,.8],['spruce5',11,.2]],young:[['bamboo0',7.5,1]],brush:[['hazel1',1.5,.5],['azalea1',1.6,.5]],full:[4,30,12,12],culms:'moso',things:[['lantern',668,6.0],['lantern',740,-6.0]],way:2.8,beams:15},
  {kind:'wood',name:'Nine gates',from:1706,to:1792,deep:30,near:7.9,step:5.4,roof:[['spruce6',28,.8,.95],['spruce6',23,.2]],mid:[['spruce6',17,.6],['spruce5',12,.4]],young:[['spruce5',5.5,.5],['cherry2',6,.5]],brush:[['azalea1',1.5,.6],['hazel1',1.5,.4]],full:[16,28,10,26],roots:true,gates:[1713,1721.5,1729.5,1738,1746,1755,1763.5,1772,1781],things:[['lantern',1708,6.5],['lantern',1708,-6.5]],stones:6,way:3.0,beams:12},
  {kind:'wood',name:'Cherries over the stream',from:2408,to:2541,deep:24,near:8.0,step:4.2,roof:[['cherry1',14.6,.6,.95],['cherry0',14,.4,.95]],mid:[['cherry1',11,.5],['cherry0',11.5,.5]],young:[['cherry2',6.5,1]],brush:[['azalea1',1.5,.7],['hazel1',1.4,.3]],full:[13,14,6,16],stones:12,way:3.2,beams:7},
  // A trellis on his left, blue flags in the water on his right (wisteria.ts).
  {kind:'open',name:'Wisteria walk',from:2866,to:2970,near:9,wild:15,creek:{side:1,off:7.9,wide:1.15,drop:.52,stones:14},things:[['lantern',2872,-6.4],['lantern',2961,6.2]],way:2.9}
 ],
 // The Alban hills: a grove that was old when the Romans came, cypresses in rank, a field one rides through instead of
 // past, and the white road that they cut into the tufa.
 lavender:[
  {kind:'wood',name:'Olives',from:452,to:562,deep:30,near:7.4,step:5.6,roof:[['olive2',9.2,.7,.82],['olive2',8.4,.3,.9]],mid:[['olive2',8,.55,.9],['olive3',6.6,.45]],young:[['olive3',5.2,1]],brush:[['bush1',.9,.5],['bush2',1.0,.5]],full:[14,24,10,8],roots:true,stones:9,line:[['dry',-1,6.0,470,520]],way:3.2,beams:8},
  {kind:'wood',name:'Cypresses in rank',from:694,to:802,deep:26,near:9.5,rank:['cypress2',15.5,4.7,6.55,.82],mid:[['olive2',7.6,.5,.9],['olive3',6,.5]],young:[['olive3',5,1]],brush:[['bush2',.8,1]],full:[0,20,16,4],way:2.9},
  {kind:'open',name:'Through the lavender',from:2276,to:2386,near:9,lone:[[2330,9.6,'olive2',8.6,.8]],way:2.7},
  {kind:'hollow',name:'White road in the tufa',from:2898,to:3012,deep:24,near:8.6,roof:[['stone2',16,.5,.95],['stone3',13,.5]],mid:[['olive2',7,.6,.9],['cypress3',11,.4]],young:[['olive3',4.8,1]],brush:[['bush1',1.0,.5],['bush2',1.1,.5]],full:[3,5,5,20],bank:[2.9,2.7],roots:true,way:2.8}
 ]
}
// Where the field comes up to the way on both sides: from, to, and how far it reaches.
export const sown:Record<string,readonly (readonly [from:number,to:number,near:number,deep:number])[]>={lavender:[[2280,2382,5.5,10.9]]}
// The rooms first, and then what stands between them: a room keeps its number, and with it its trees.
const all=new Map<string,readonly Room[]>()
export const roomsOf=(c:Course)=>{const id=c.land??'';let l=all.get(id);if(!l)all.set(id,l=[...rooms[id]??[],...passages[id]??[]]);return l}
export const sidesOf=(o:Room)=>o.sides??[-1,1] as const

// The nearest point of the ride among those of one room: its metre, how far to the side (right is above nought).
export type Line={m0:number,m1:number,x:Float32Array,v:Float32Array,dx:Float32Array,dv:Float32Array}
const lineOf=(way:Way,m0:number,m1:number):Line=>{const n=Math.ceil(m1-m0)+1,o:Line={m0,m1,x:new Float32Array(n),v:new Float32Array(n),dx:new Float32Array(n),dv:new Float32Array(n)},p:[number,number,number]=[0,0,0];for(let i=0;i<n;i++){way.point(m0+i,0,p);o.x[i]=p[0];o.v[i]=p[1];o.dx[i]=Math.cos(p[2]);o.dv[i]=Math.sin(p[2])}return o}
export function beside(l:Line,x:number,v:number):[m:number,off:number]{let b=1e9,k=0;for(let i=0;i<l.x.length;i++){const d=(l.x[i]-x)**2+(l.v[i]-v)**2;if(d<b){b=d;k=i}}return [l.m0+k,(x-l.x[k])*l.dv[k]-(v-l.v[k])*l.dx[k]>0?Math.sqrt(b):-Math.sqrt(b)]}

// Banks beside a sunken way. They begin where nobody rides: four and a half metres from both ways that a horse can take.
export const foot=4.4
export function raiseBanks(c:Course,g:{x0:number,z0:number,nx:number,nz:number,step:number,route:Float32Array,level:Float32Array,h:Float32Array}){
 for(const o of roomsOf(c)){
  if(!o.bank)continue
  const way=wayOf({c} as Relief),l=lineOf(way,o.from-16,o.to+16),far=34;let x0=1e9,x1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<l.x.length;i++){x0=Math.min(x0,l.x[i]);x1=Math.max(x1,l.x[i]);v0=Math.min(v0,l.v[i]);v1=Math.max(v1,l.v[i])}
  for(let j=Math.max(0,Math.floor((-v1-far-g.z0)/g.step));j<=Math.min(g.nz-1,Math.ceil((-v0+far-g.z0)/g.step));j++)for(let i=Math.max(0,Math.floor((x0-far-g.x0)/g.step));i<=Math.min(g.nx-1,Math.ceil((x1+far-g.x0)/g.step));i++){
   const n=j*g.nx+i,d=g.route[n];if(d<=foot||d>far||g.level[n]>-50)continue
   const x=g.x0+i*g.step,v=-(g.z0+j*g.step),[m,off]=beside(l,x,v),a=Math.abs(off);if(a>far)continue
   // Not beside ground that was built for a fence: its edges are cut into the land as the riding knows it.
   const built=(c.steps??[]).reduce((k,q)=>Math.min(k,Math.hypot(q.p[0]-x,q.p[1]-v)),1e9)
   g.h[n]+=bankAt(o,m,off<0?-1:1)*(c.land==='shore'?smooth(6.4,10.4,d):smooth(foot,8,d))*(1-smooth(13,far-1,a))*smooth(46,60,built)
  }
 }
}
// Running water beside the way: a bed of its own that winds a little. Its water falls with the ride, and by the sea it is the tide.
export const creekAt=(o:Room,m:number):[off:number,half:number]=>o.creek!.steps?[o.creek!.off+2.5*(noise(m*.052+3,o.from)-.5)+1.0*(noise(m*.17+9,o.from)-.5),o.creek!.wide*(.58+.72*noise(m*.095,o.to)+.30*noise(m*.31,o.from+3))]:[o.creek!.off+(o.creek!.stones?3.6:1.5)*(noise(m*.043+3,o.from)-.5),o.creek!.wide*(.62+.8*noise(m*.085,o.to))]
// A mountain stream is still in its pools and falls between them. The steps of a room: metre, height, and the level below.
export type Step={m:number,drop:number,low:number}
const flights=new WeakMap<Room,Step[]>(),told=new WeakMap<Room,Course>()
export function stepsOf(o:Room):readonly Step[]{
 const made=flights.get(o);if(made)return made;const every=o.creek?.steps,out:Step[]=[];if(!every)return out
 let m=o.from+6+3*noise(o.from*.7,1);while(m<o.to-7){out.push({m,drop:.28,low:0});m+=every*(.55+.9*noise(m*.37+4,o.to))}return out
}
function flight(c:Course,way:Way,o:Room){
 const made=flights.get(o);if(made&&told.get(o)===c)return made;told.set(o,c);const l=stepsOf(o) as Step[],p:[number,number,number]=[0,0,0],base=(m:number)=>{let y=0;for(const d of [-12,-6,0,6,12]){way.point(m+d,0,p);y+=groundAt(c,p[0],p[1])/5}return y-o.creek!.drop-(o.creek!.fall??0)*(m-o.from)/(o.to-o.from)}
 let last=base(o.from+2);const out=l.map((s,i)=>{const next=l[i+1]?.m??o.to,low=Math.min(last-.13,base((s.m+next)/2)+.16*(noise(s.m*1.3,7)-.5)),drop=last-low;last=low;return {m:s.m,drop,low}});flights.set(o,out);return out
}
const plainTop=(c:Course,way:Way,o:Room,m:number)=>{if(riverOf(c)!.l.strand)return tide+.015;const p:[number,number,number]=[0,0,0];let y=0;for(const d of [-12,-6,0,6,12]){way.point(m+d,0,p);y+=groundAt(c,p[0],p[1])/5}return y-o.creek!.drop}
export function creekTop(c:Course,way:Way,o:Room,m:number){
 if(!o.creek!.steps)return plainTop(c,way,o,m)
 const l=flight(c,way,o);let y=l[0].low+l[0].drop,from=o.from;for(const s of l){if(m<s.m-.15)break;const u=smooth(s.m-.15,s.m+.75,m);y+=(s.low-y)*u;from=s.m}return y-.006*Math.min(12,Math.max(0,m-from))
}
export function cutCreeks(c:Course,g:{x0:number,z0:number,nx:number,nz:number,step:number,route:Float32Array,level:Float32Array,h:Float32Array}){
 for(const o of roomsOf(c)){
  if(!o.creek)continue
  const way=wayOf({c} as Relief),l=lineOf(way,o.from-4,o.to+4),far=20,steep=!!o.creek.steps;let x0=1e9,x1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<l.x.length;i++){x0=Math.min(x0,l.x[i]);x1=Math.max(x1,l.x[i]);v0=Math.min(v0,l.v[i]);v1=Math.max(v1,l.v[i])}
  for(let j=Math.max(0,Math.floor((-v1-far-g.z0)/g.step));j<=Math.min(g.nz-1,Math.ceil((-v0+far-g.z0)/g.step));j++)for(let i=Math.max(0,Math.floor((x0-far-g.x0)/g.step));i<=Math.min(g.nx-1,Math.ceil((x1+far-g.x0)/g.step));i++){
   const n=j*g.nx+i,d=g.route[n];if(d<=foot||d>far)continue
   const [m,off]=beside(l,g.x0+i*g.step,-(g.z0+j*g.step));if(off*o.creek.side<0)continue
   const [mid,half]=creekAt(o,m),e=Math.abs(Math.abs(off)-mid),top=creekTop(c,way,o,m),k=(1-smooth(half*(steep?.95:.7),half+(steep?2.8:2.6),e))*smooth(foot,6.0,d)*smooth(o.from,o.from+9,m)*(1-smooth(o.to-9,o.to,m)),bed=steep?Math.min(top,creekTop(c,way,o,m+1.4))-.50-.30*noise(m*.33,off*.5):top-.34-.3*noise(m*.21,off*.3)
   if(k<=0||g.h[n]<bed)continue;g.h[n]+=(bed-g.h[n])*k;if(steep?e<half+4.4&&k>.0:e<half+.9&&k>.6)g.level[n]=top
  }
 }
 for(const o of roomsOf(c)){
  const w=o.pond;if(!w)continue
  const way=wayOf({c} as Relief),S=w.shore,L=pondTop(c,o),l=lineOf(way,S[0][0]-14,S[S.length-1][0]+14),far=Math.max(...S.map(e=>e[2]))+16;let x0=1e9,x1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<l.x.length;i++){x0=Math.min(x0,l.x[i]);x1=Math.max(x1,l.x[i]);v0=Math.min(v0,l.v[i]);v1=Math.max(v1,l.v[i])}
  for(let j=Math.max(0,Math.floor((-v1-far-g.z0)/g.step));j<=Math.min(g.nz-1,Math.ceil((-v0+far-g.z0)/g.step));j++)for(let i=Math.max(0,Math.floor((x0-far-g.x0)/g.step));i<=Math.min(g.nx-1,Math.ceil((x1+far-g.x0)/g.step));i++){
   const n=j*g.nx+i,d=g.route[n];if(d<=foot)continue
   const [m,off]=beside(l,g.x0+i*g.step,-(g.z0+j*g.step));if(off*w.side<0)continue
   const e=pondEdge(o,m,Math.abs(off)),bank=1-smooth(-.4,Math.abs(off)<S[S.length>>1][1]+6?3.2:9,e),hold=smooth(foot,5.8,d)*bank,bed=L-.22-w.deep*smooth(.4,-6,e)-.12*noise(i*.7,j*.7),want=e>0?L+.10+.16*e:bed
   if(hold>0&&(e<0||g.h[n]>want))g.h[n]+=(want-g.h[n])*hold;else if(hold>0&&g.h[n]<L+.25&&e<4)g.h[n]=L+.25
   if(e<1.4)g.level[n]=L
  }
 }
}
// The water of a pond stands level: so far under the way at one metre of it. `pondEdge` is the way to its shore in
// metres, below nought in the water.
export const pondTop=(c:Course,o:Room)=>{const p:[number,number,number]=[0,0,0];wayOf({c} as Relief).point(o.pond!.at,0,p);return groundAt(c,p[0],p[1])-o.pond!.drop}
export function pondEdge(o:Room,m:number,off:number){
 const S=o.pond!.shore;let i=0;while(i<S.length-2&&S[i+1][0]<m)i++;const a=S[i],b=S[i+1],t=(m-a[0])/(b[0]-a[0]),u=clip(t),s=u*u*(3-2*u),near=a[1]+(b[1]-a[1])*s,far=a[2]+(b[2]-a[2])*s,rag=1.5*(noise(m*.17+3,off>(near+far)/2?9:2)-.5)*smooth(0,1,b[2]-b[1]+a[2]-a[1]),side=Math.max(near-off,off-far)+rag,over=Math.max(S[0][0]-m,m-S[S.length-1][0])
 return over>0?Math.hypot(over,Math.max(0,side)):side
}
// How high the bank is at a metre. It runs out at both ends, and no hand has levelled it.
export const bankAt=(o:Room,m:number,side:-1|1)=>(o.bank?.[side<0?0:1]??0)*smooth(o.from-5,o.from+13,m)*(1-smooth(o.to-13,o.to+3,m))*(.80+.42*noise(m*.075+side*7,3.1))

// Metres to the nearer of the two ways that a horse can take: exact near them, from the map further off.
export function clearOf(r:Relief){
 const all=new Map<number,number[]>(),key=(x:number,v:number)=>Math.floor(x/8)*8192+Math.floor(v/8);const put=(p:readonly number[])=>{const k=key(p[0],p[1]);if(!all.has(k))all.set(k,[]);all.get(k)!.push(p[0],p[1])}
 r.c.route.forEach(put);suggested(r.c,true).forEach((p,i)=>{if(p!==r.c.route[i])put(p)})
 return (x:number,v:number)=>{let b=1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=all.get(key(x+8*i,v+8*j));if(l)for(let k=0;k<l.length;k+=2){const d=(l[k]-x)**2+(l[k+1]-v)**2;if(d<b)b=d}}return b<64?Math.sqrt(b):Math.max(8,r.near(x,v))}
}
// What has to stay free so that a fence is seen in full from forty-five metres: from every place that the lens comes
// through on the way to it, the wedge between it and both flags. And twenty metres behind it, where he lands.
export const ahead=45,behind=20
export type Sight={ex:number,ev:number,gx:number,gv:number,half:number}
export function sightsOf(c:Course):Sight[]{
 const out:Sight[]=[],ways:readonly (readonly Flat[])[]=[c.route,suggested(c,true)]
 for(const g of c.g){if(!g.k)continue
  for(const w of ways){let k=0,b=1e9;w.forEach((p,i)=>{const d=(p[0]-g.p[0])**2+(p[1]-g.p[1])**2;if(d<b){b=d;k=i}});if(b>9)continue
   let run=0,next=0;for(let i=k;i>0&&run<ahead+7;i--){if(run>=next){out.push({ex:w[i][0],ev:w[i][1],gx:g.p[0],gv:g.p[1],half:g.w/2+1.7});next+=5}run+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1])}
   run=next=0;for(let i=k;i<w.length-1&&run<behind;i++){if(run>=next){out.push({ex:w[i][0],ev:w[i][1],gx:w[i][0],gv:w[i][1],half:5.2});next+=5}run+=Math.hypot(w[i][0]-w[i+1][0],w[i][1]-w[i+1][1])}}}
 return out
}
export const hides=(s:Sight,x:number,v:number,wide:number)=>{const a=s.gx-s.ex,b=s.gv-s.ev,l=a*a+b*b,t=l<.01?1:((x-s.ex)*a+(v-s.ev)*b)/l;if(t<-.05||t>1.04)return false;const px=s.ex+a*clip(t),pv=s.ev+b*clip(t);return Math.hypot(x-px,v-pv)<1.4+(s.half-1.4)*clip(t)+wide}
// The lowest twigs of a built tree over the ways: true if one of them hangs where rider or lens come through.
export const head=4.6
export function hangs(r:Relief,clear:(x:number,v:number)=>number,name:string,x:number,v:number,h:number,wide:number,yaw:number,up=head,side=4.6){
 const s=skirts[name.replace('!','')];if(!s)return false
 const k=h/s[0],y=r.height(x,v),far=clear(x,v);if(far>12*k*wide+side)return false
 for(let i=0;i<12;i++)for(let j=1;j<12;j++){const low=parseInt(s[2][12*i+j],36)*.25*k;if(low>=8.7*k||low>up+3)continue
  const a=(i+.5)/12*6.283185-yaw,d=(j+.5)*k*wide;if(far-d>side+.3)continue
  const px=x+d*Math.cos(a),pv=v-d*Math.sin(a);if(clear(px,pv)<side&&y+low<r.height(px,pv)+up)return true}
 return false
}
// Where the television finds a landmark (/arrival views: x and z of the lens, x and z of the thing): the wood has a
// window there, and whoever rides by has it too.
export const windows:Record<string,readonly (readonly [number,number,number,number])[]>={
 jungle:[[716.1,-1637.3,704.7,-1706.2],[163.3,-1365.7,201.1,-1301.6],[295.8,-1662.8,306.2,-1538.7]],
 autumn:[[369.9,-1088.8,208,-994],[299,-1637.7,340.7,-1560.4]],
 heather:[[791,-748.4,716.5,-752.2],[726.9,-1109.7,852.4,-1203.5]],
 alps:[[229.3,-951.9,231.4,-1022.7],[583.3,-776.9,581.2,-702]],
 shore:[[2282.2,-1801,2345.5,-1769.8],[2289.8,-1681.9,2365.5,-1531.8]],
 blossom:[[1129.5,-1117.4,1118.5,-1047.8],[884.4,-740,966.9,-712.3],[921.5,-1075.6,862.2,-1114.1]],
 lavender:[[338.5,-532.7,343.2,-609.4],[1201.2,-193.7,1206.9,-121.9]],
 bluegrass:[[884.6,-1162.5,790.3,-1210.4],[1578,-1313.4,1539.5,-1255.3],[1310.8,-1390.7,1243.3,-1411.5]]}
export const inWindow=(c:Course,x:number,v:number,wide:number)=>(windows[c.land??'']??[]).some(([ex,ez,ax,az])=>{const a=ax-ex,b=az-ez,l=a*a+b*b,t=((x-ex)*a+(-v-ez)*b)/l;return t>-.03&&t<1.05&&Math.hypot(ex+a*t-x,ez+b*t+v)<1.6+.03*t*Math.sqrt(l)+wide})
export type Culm={x:number,v:number,y:number,h:number,lean:number,turn:number,kind:number,tone:number}
export type Grown={plants:Plant[],dead:Dead[],culms:Culm[],great:{x:number,v:number,h:number,name:string,wide:number,room:Room}[],firm:readonly Keep[],lost:string[],
 // Old trees that hold a limb over the way between the rooms (boughs.ts). They lean, so whoever asks for their twigs asks there.
 reach:Bough[]}
const grown=new WeakMap<Relief,Grown>()
export const grownOf=(r:Relief)=>grown.get(r)
const kindOf=(name:string):Species=>/^(hazel|briar|azalea|banana|treefern|bush)/.test(name)?'scrub':name.startsWith('pine')?'pine':name.startsWith('cypress')?'cypress':name.startsWith('palm')?'palm':'olive'
// Where a horse really goes when it leaves the middle of the way: out of the start box, which stands beside it and askew, and
// round two turns after a landing that are too sharp for a gallop. Metre and metres to the side, as a scripted rider rode them.
// No trunk of a room stands so near to this line that the lens would pass behind it, or through it.
const ridden:Record<string,readonly (readonly (readonly [m:number,off:number])[])[]>={
 alps:[[[6,1.7],[11,5.1],[17,7.7],[22,9],[27,9.3],[32,8.4],[37,6.2],[42,3.3],[47,1.1]]],
 jungle:[[[6,2.1],[11,5.6],[17,8],[22,9.1],[27,9],[32,7.7],[37,5.1],[42,2.1],[47,-0.1]]],
 shore:[[[6,2.4],[11,6.1],[16,8.7],[21,10.1],[26,10.1],[31,8.6],[37,5.5],[42,1.7],[47,-0.9]]],
 autumn:[[[6,1.7],[11,4.4],[16,6.3],[21,6.8],[26,6.1],[31,3.9],[36,1.4],[42,-0.8],[47,-1.8]]],
 blossom:[[[6,2.3],[11,5.5],[16,7.5],[21,8],[26,7.3],[31,5.1],[36,2.7],[42,0.9],[47,-0.2]]],
 lavender:[[[6,0.9],[12,3.4],[17,5],[22,5.6],[27,5.3],[32,4],[37,2.1],[42,0.6],[47,-0.3]]],
 heather:[[[6,2.6],[11,6.7],[17,9.6],[22,10.9],[27,11],[32,9.6],[38,6.5],[43,3]]],
 bluegrass:[[[6,0.7],[11,3.2],[16,4.9],[21,5.7],[26,5.4],[31,4.2],[36,2.4],[42,0.7],[47,-0.2]],[[2462,-2.8],[2467,-0.1],[2472,4.5],[2477,7.3],[2483,8.4],[2488,7.9],[2493,5.7],[2498,2.7],[2503,0.6]]]}
// In the cherry valley he comes out of the turn behind the 21st fence as far as the middle of the wood, in map metres. There
// the cherries are thin, and it is enough if none stands on the line itself.
const swung=[[1295.5,802.5],[1301.7,799],[1307,797.8],[1311.8,797.8],[1317.3,799.5],[1321.6,802.4],[1324.9,806.6],[1327,812.1],[1327.7,818.6],[1328.5,825.1],[1329.9,830.3],[1332,834.6],[1336.2,840.5],[1340.7,844.7],[1345.9,847.9],[1351.8,850.4],[1357.6,851.5],[1363.5,851.6],[1369.3,850.6],[1374.8,848.5],[1379.9,845.4],[1384.5,841.3]] as const
export function riddenSpots(r:Relief){
 const way=wayOf(r),out:{x:number,v:number,r:number}[]=[],p:[number,number,number]=[0,0,0]
 for(const l of ridden[r.c.land!]??[])for(let i=1;i<l.length;i++){const [a,x]=l[i-1],[b,y]=l[i],n=Math.ceil(Math.hypot(b-a,y-x)/1.2);for(let j=0;j<n;j++){way.point(a+(b-a)*j/n,x+(y-x)*j/n,p);out.push({x:p[0],v:p[1],r:2.2})}}
 if(r.c.land==='blossom')for(let i=1;i<swung.length;i++)for(let j=0;j<4;j++){const [a,b]=swung[i-1],[x,y]=swung[i];out.push({x:a+(x-a)*j/4,v:b+(y-b)*j/4,r:.6})}
 return out
}
// Before the woods are planted: every tree of every room, and the ground that the woods have to leave to them.
// `firm` is what they have to leave alone: houses, landmarks, the places of a moment. The long clear lanes that the
// land keeps before a fence and towards a landmark are not among them: a wood hides, and what it must not hide is in
// `sightsOf`. `keep` is what everybody else asks; the ground of the rooms is written into it.
export function growRooms(r:Relief,firm:readonly Keep[],keep:Keep[],low:boolean):Grown{
 const list=roomsOf(r.c),told=planted('rooms',r,keep,[firm,low],()=>{const {firm:_,great,...out}=growing(r,firm,keep,low);return {...out,great:great.map(g=>({...g,room:list.indexOf(g.room)}))}})
 const out:Grown={...told,firm,great:told.great.map(g=>({...g,room:list[g.room]}))};grown.set(r,out);return out
}
function growing(r:Relief,firm:readonly Keep[],keep:Keep[],low:boolean):Grown{
 const {c}=r,out:Grown={plants:[],dead:[],culms:[],great:[],firm,lost:[],reach:[]},way=wayOf(r),clear=clearOf(r),list=roomsOf(c);if(!list.length)return out
 for(const k of ringKeep(r))keep.push(k)
 for(const k of boxKeep(r))keep.push(k)
 const sights=sightsOf(c),{f,r:river,l}=riverOf(c)!,p:[number,number,number]=[0,0,0],own=[...firm,...riddenSpots(r)],taken:[number,number,number][]=[]
 const wet=(x:number,v:number,room:number)=>{if(l.strand)return v>l.strand-14;const [s,t]=f.local(x,v);return Math.abs(t-river.centre(s))<river.wide(s)+room}
 const free=(x:number,v:number,w:number)=>own.every(k=>Math.hypot(k.x-x,k.v-v)>k.r+w),seen=(x:number,v:number,w:number)=>sights.every(s=>!hides(s,x,v,w))
 const crowded=(x:number,v:number,w:number)=>taken.some(t=>Math.hypot(t[0]-x,t[1]-v)<t[2]+w)
 for(const [no,o] of list.entries()){
  const q=rand(7000+l.seed*131+no*17),sides=sidesOf(o),deep=o.deep??30,near=o.near??5.8,long=o.to-o.from,first=out.plants.length
  // No trunk stands in the water that runs through a wood.
  if(o.creek&&o.kind==='wood')for(let m=o.from+3;m<o.to-3;m+=1.5){const [mid,half]=creekAt(o,m);way.point(m,o.creek.side*mid,p);own.push({x:p[0],v:p[1],r:half+.5})}
  const pick=(set:readonly Stem[]):Stem=>{let k=q()*set.reduce((m,s)=>m+s[2],0);for(const s of set)if((k-=s[2])<=0)return s;return set[0]}
  const plant=(name:string,x:number,v:number,h:number,wide:number,yaw:number)=>{const s=skirts[name.replace('!','')],k=s?h/s[0]:1,w=s?(clip((Math.min(1.42,Math.max(.72,wide))-.42)/.58,0,2)*s[1]*k/2):h*.42*wide;
   // On the face of a bank the foot goes as deep as the ground is on its lower side, or it would hang in the air there.
   const y=o.bank?Math.min(...[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45],[.8,0],[-.8,0],[0,.8],[0,-.8]].map(([a,b],i)=>r.height(x+a,v+b)+(i>4?.12:0))):r.height(x,v)
   out.plants.push({kind:kindOf(name),name,x,y:y-.12-h*.004,z:-v,h,w,yaw,tint:.75+.5*q()})}
  // One tree, if there is room for it. A great one is turned until none of its lianas hangs into the way.
  const stand=(s:Stem,m:number,off:number,size:number,room:number,least:number,sure=false)=>{
   way.point(m,off,p);const [x,v]=p,h=s[1]*size,wide=(s[3]??1)*(.9+.22*q()),k=skirts[s[0].replace('!','')],scrub=kindOf(s[0])==='scrub';let yaw=q()*6.283
   if(clear(x,v)<least||wet(x,v,2.5)||!free(x,v,scrub?.4:1.2)||!sure&&crowded(x,v,room)||!seen(x,v,scrub?h*.42:k?Math.min(3.2,k[1]*h/k[0]*.30):1))return false
   if(!scrub&&inWindow(c,x,v,k?k[1]*h/k[0]*wide*.42:1))return false
   if(k){let i=0;while(i<12&&hangs(r,clear,s[0],x,v,h,wide,yaw)){i++;yaw+=6.283/12}if(i>=12)return false}
   taken.push([x,v,room]);plant(s[0],x,v,h,wide,yaw);if(!scrub&&k&&h>13&&clear(x,v)<12&&o.roots)out.great.push({x,v,h,name:s[0],wide:Math.min(1.42,Math.max(.72,wide)),room:o});return true
  }
  const [a,b,e,d]=(o.full??[10,16,14,36]).map(n=>Math.round(n*long/100)),wood=o.kind!=='open'
  // Where its boughs would hang too low over the way, or a house stands, it steps back or along, and at last over to the other hand.
  for(const t of o.lone??[])for(let i=0;i<30;i++){const e=i<20?1:-1,j=i%10;if(stand([t[2],t[3],1,t[4]],t[0]+(i%20<10?0:7)*(j%2?1:-1),t[1]*e+Math.sign(t[1])*e*.38*j,1,3,4.9,true))break;else if(i===29)out.lost.push(`${t[2]} at metre ${t[0]}`)}
  // Set by hand in one winter: every few steps the same tree, a younger one where the frost took the first.
  if(o.rank){const [name,h,gap,off,wide]=o.rank;for(const side of sides)for(let m=o.from+2;m<o.to-1;m+=gap)for(let i=0;i<(o.to<60?26:6);i++)if(stand([name,h,1,wide],m+.4*(q()-.5),side*(off+.14*Math.min(i,5)+.3*Math.max(0,i-5)+.15*q()),q()<.09?.62:.93+.13*q(),1.2,5.4))break}
  for(const [what,hand,off,a_,b_] of o.line??[])if(what==='hedge')for(const side of hand?[hand]:[-1,1])for(let m=a_??o.from;m<(b_??o.to);m+=low?1.8:1.05){if(noise(m*.07+no,side*3)>.80)continue;stand(pick(o.brush??[['hazel1',2,1]]),m,side*(off+.7*q()),.7+.55*q(),.3,5.0,true)}
  // In the open one great tree and then another, now on this hand and now on that, whose boughs come into the picture.
  if(!wood&&o.roof){let side=q()<.5?-1:1;for(let m=o.from;m<o.to;m+=(o.step??40)*(.7+.6*q())){for(let i=0;i<60;i++){if(i===36)side=-side;if(stand(pick(o.roof),m+(i%36<18?7:20)*(q()-.5),side*(near+(i%36<18?2.2:4)*q()),.92+.2*q(),4,5.4)){for(let j=0;j<(o.brush?3:0);j++)stand(pick(o.brush!),m+6*(q()-.5),side*(near+1+3*q()),.5+.5*q(),.5,5.6,true);break}}side=q()<.72?-side:side}}
  if(wood)for(const side of sides){
   // The mouth: two great ones on each hand, like posts, and none beside them that is as tall.
   if(o.roof)for(const [m,s] of [[o.from+1.5,1],[o.to-2,-1]] as const)for(let i=0,made=0;i<26&&made<1;i++)if(stand(pick(o.roof),m+s*(i*.5)+1.5*q(),side*(near+.3+.12*i+1.2*q()),.94+.16*q(),3.6,Math.max(5.2,near-.6)))made++
   const throw_=(set:readonly Stem[]|undefined,many:number,tries:number,room:number,least:number,at:(u:number)=>number,size:()=>number,spill=0,group=.8)=>{
    if(!set||many<1)return;for(let i=0,made=0;i<many*tries&&made<many;i++){const m=o.from-spill+(long+2*spill)*q(),off=at(q()),out_=Math.max(o.from-m,m-o.to,0);if(q()>.18+group*1.5*smooth(.34,.62,noise(m*.11+no*9+side*31,off*.11+room*7))||out_>0&&q()<out_/spill+.15*Number(off<9))continue
     if(stand(pick(set),m,side*off,size(),room,out_>0?Math.max(least,7.5):least))made++}}
   // The front row: a trunk every few metres, never in line, now and then two together. It is what one feels the speed by.
   if(o.roof)for(let m=o.from+4+3*q();m<o.to-3;m+=(o.step??5.2)*(.45+1.25*q()))for(let i=0;i<14;i++)if(stand(pick(i<9?[...(o.front??[]),...o.roof]:[...(o.front??[]),...(o.mid??[])]),m+2*(q()-.5),side*(near-.35+2.5*q()),.86+.26*q(),1.3,Math.max(5.2,near-.5)))break
   throw_(o.roof,a,14,2.7,Math.max(5.2,near-.5),u=>near+(deep-near)*u**1.25,()=>.80+.34*q())
   throw_(o.mid,b,12,1.75,Math.max(5.2,near-.5),u=>near+.4+(deep-near)*u**1.15,()=>.72+.42*q(),4)
   // At the back they stand so close that nobody looks out of the wood again.
   throw_(o.mid,Math.round(b*.6),8,1.5,9,()=>deep*(.62+.42*q()),()=>.55+.4*q(),2,.5)
   throw_(o.young,low?Math.round(e*.6):e,10,1.1,5.2,u=>near-.2+(deep-near)*u,()=>.42+.62*q(),13)
   // A hedge that nobody has cut for a while: no gap at the foot, uneven at the top.
   if(o.top==='hedge'&&o.rails!==side)for(let m=o.from-3;m<o.to+3;m+=low?1.9:1.15)stand(pick(o.brush!),m,side*(7.3+.9*q()),.75+.6*q(),.3,5.2,true)
   throw_(o.brush,low?Math.round(d*.5):d,10,.62,5.1,u=>5.1+(deep-7)*u**1.7,()=>.45+.6*q(),12)
  }
  for(let i=0,made=0;i<80&&made<Math.round((o.dead??0)*long/100);i++){const side=sides[Math.floor(q()*sides.length)],kind=(q()<.4?1:q()<.6?2:0) as 0|1|2,size=kind===1?.8+.6*q():.7+.5*q(),m=o.from+6+(long-12)*q();way.point(m,side*(6.2+7*q()),p);const [x,v,t]=p,yaw=t+(q()<.5?0:3.14)+.5*(q()-.5),u=x+8.4*size*Math.cos(yaw),w=v+8.4*size*Math.sin(yaw)
   if(clear(x,v)<5.6||!free(x,v,1.5)||crowded(x,v,.8)||!seen(x,v,1.5)||wet(x,v,2))continue
   const y=r.height(x,v),fall=kind===2?Math.atan2(y-r.height(u,w),8.4*size):0;if(kind===2&&(clear(u,w)<5.6||Math.abs(fall)>.4||!seen(u,w,1)||[.3,.6].some(t=>Math.abs(y+(r.height(u,w)-y)*t-r.height(x+(u-x)*t,v+(w-v)*t))>.6)))continue
   made++;out.dead.push({x,v,y:y-.05,yaw,size,kind,lean:kind===0?.2*q():fall})}
  // Bamboo stands in clumps, and every culm bends over from its own: those at the way meet above it.
  if(o.culms)for(const side of sides)for(let m=o.from+1;m<o.to-1;m+=2.1+1.5*q()){
   const off=5.35+.9*q(),many=low?3:6+Math.floor(5*q());for(let i=0;i<many;i++){const u=m+1.5*(q()+q()-1),w=off+(i?1.9*q()*q():0);way.point(u,side*w,p);const [x,v,t]=p;if(clear(x,v)<5.05||wet(x,v,1.5)||!free(x,v,.3)||!seen(x,v,1.2))continue
    // To him, from the way: a quarter of them lean back or along it.
    const over=q()<.72,to=side>0?Math.PI/2:-Math.PI/2,turn=t+(over?to+.9*(q()-.5):to+Math.PI+2.4*(q()-.5)),h=(9.6+3.6*q())*(over?1:.9);let lean=over?2.6+3.4*q():1+1.6*q()
    while(lean>.4&&culmHangs(r,clear,x,v,h,lean,turn))lean-=.35
    out.culms.push({x,v,y:r.height(x,v)-.08,h,lean,turn,kind:q()<.4?1:0,tone:.8+.4*q()})}
  }
  if(o.pond){const e=o.pond,S=e.shore,far=Math.max(...S.map(w=>w[2]))+6;for(let m=S[0][0]-6;m<=S[S.length-1][0]+6;m+=6)for(let off=8;off<far;off+=6)if(pondEdge(o,m,off)<4){way.point(m,e.side*off,p);keep.push({x:p[0],v:p[1],r:4.4})}}
  if(o.wild)for(let m=o.from-4;m<=o.to+4;m+=6)for(const side of sides)for(let off=6;off<o.wild;off+=6.5){way.point(m,side*off,p);keep.push({x:p[0],v:p[1],r:4.4})}
  if(!wood)continue
  // Nobody else plants here.
  for(let m=o.from-6;m<=o.to+6;m+=6)for(const side of sides)for(let off=7;off<deep;off+=6.5){way.point(m,side*off,p);keep.push({x:p[0],v:p[1],r:4.4})}
  void first
 }
 // What stands between the rooms and reaches over him. Closed rooms, places of their own and the great views stay as they are.
 const whole=way.metres[way.metres.length-1],shut=(m:number)=>list.some(o=>(o.kind!=='open'||o.place!==undefined||o.rank!==undefined||o.pond!==undefined||o.creek!==undefined)&&m>o.from-5&&m<o.to+5)||(views[c.land!]??[]).some(([a,b])=>m>a-5&&m<b+5)
 const jumps=c.g.filter(g=>g.k).map(g=>way.nearest(g.p[0],g.p[1]))
 out.reach=reaching(r,{way,whole,low,seed:l.seed,clear,wet,free,seen,crowded,window:(x,v,w)=>inWindow(c,x,v,w),shut,jumps,take:(x,v,room)=>{taken.push([x,v,room]);keep.push({x,v,r:2.4})}})
 return out
}
// The line of a bamboo culm: straight below, then it bows. u runs from 0 at the ground to 1.
export const culmAt=(h:number,lean:number,u:number):[along:number,up:number]=>[lean*u**2.5,h*(u-.20*(lean/6)*u**3.2)]
export function culmHangs(r:Relief,clear:(x:number,v:number)=>number,x:number,v:number,h:number,lean:number,turn:number){const y=r.height(x,v);for(let u=.1;u<=1.001;u+=.09){const [a,b]=culmAt(h,lean,u),X=x+a*Math.cos(turn),V=v+a*Math.sin(turn),droop=u>.42?.9:0;if(clear(X,V)<4.55&&y+b-droop<r.height(X,V)+head)return true}return false}

// How much of a room a place belongs to, from 0 to 1, on the grid of two metres that the ground and the grass read.
const maps=new WeakMap<Relief,{a:Uint8Array,k:Uint8Array,way:Uint8Array}>()
export function roomMap(r:Relief){
 let made=maps.get(r);if(!made)maps.set(r,made=ofLand('room map',r,[],()=>mapped(r)));return made
}
function mapped(r:Relief){
 const a=new Uint8Array(r.cx*r.cz),all=new Uint8Array(r.cx*r.cz),w=new Uint8Array(r.cx*r.cz),way=wayOf(r)
 for(const o of roomsOf(r.c)){
  const l=lineOf(way,o.from-14,o.to+14),far=30;let x0=1e9,x1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<l.x.length;i++){x0=Math.min(x0,l.x[i]);x1=Math.max(x1,l.x[i]);v0=Math.min(v0,l.v[i]);v1=Math.max(v1,l.v[i])}
  for(let j=Math.max(0,Math.floor((-v1-far-r.z0)/2));j<=Math.min(r.cz-1,Math.ceil((-v0+far-r.z0)/2));j++)for(let i=Math.max(0,Math.floor((x0-far-r.x0)/2));i<=Math.min(r.cx-1,Math.ceil((x1+far-r.x0)/2));i++){
   const [m,off]=beside(l,r.x0+2*i,-(r.z0+2*j)),n=j*r.cx+i;if(Math.abs(off)>far||Math.abs(off)>4&&!(sidesOf(o) as readonly number[]).includes(off<0?-1:1))continue
   const k=smooth(o.from-9,o.from+9,m)*(1-smooth(o.to-8,o.to+7,m))*(1-smooth(far-8,far,Math.abs(off)));if(k*255>all[n]){all[n]=k*255;w[n]=(o.way??3.4)*40}if(o.kind!=='open'&&!(o.kind==='hollow'&&!o.roof))a[n]=Math.max(a[n],k*255)
  }}
 return {a,k:all,way:w}
}
export const inRoom=(r:Relief,x:number,v:number)=>{const m=roomMap(r).a,i=Math.round((x-r.x0)/2),j=Math.round((-v-r.z0)/2);return i<0||j<0||i>=r.cx||j>=r.cz?0:m[j*r.cx+i]/255}
// In a room the way is narrow and trodden to the soil. Ground and grass read how far they are from it from one map, so
// there the metres are counted differently: fewer near the middle, more beside it.
export function narrow(r:Relief){
 const {a,k:all,way}=roomMap(r),{chart}=r,line=wayOf(r),whole=line.metres[line.metres.length-1],seed=riverOf(r.c)!.l.seed*3.7,p:[number,number,number]=[0,0,0]
 const [sx,sv]=r.c.spawn,pen=(x:number,z:number)=>Math.hypot(x-sx,-z-sv)<12?boxed(r,x,-z):0
 // Which metre of the ride a place lies beside, and on which hand.
 const at=new Float32Array(chart.length/4).fill(-1),far=new Float32Array(at.length).fill(1e9)
 for(let m=0;m<=whole;m+=.9){line.point(m,0,p);const [x,v,t]=p,s=Math.sin(t),c=Math.cos(t);for(let off=-13;off<=13;off+=.9){const i=Math.round((x+s*off-r.x0)/2),j=Math.round((-(v-c*off)-r.z0)/2);if(i<0||j<0||i>=r.cx||j>=r.cz)continue;const n=j*r.cx+i;if(Math.abs(off)<far[n]){far[n]=Math.abs(off);at[n]=off<0?-m-1:m}}}
 for(let n=0;n<a.length;n++){
  // In the start box nothing grows any more: forty horses have turned round in it since the morning.
  {const e=pen(r.x0+2*(n%r.cx),r.z0+2*Math.floor(n/r.cx));if(e>0)chart[4*n]*=1-e}
  const d=chart[4*n]*16/255,k=all[n]/255,x=r.x0+2*(n%r.cx),z=r.z0+2*Math.floor(n/r.cx)
  if(far[n]<1e9&&d<15){
   // Nobody has drawn its edge with a ruler: it goes wide where the turf lies open and forty can gallop side by side, narrow
   // where something stands at it, and never on both hands alike. The line that every horse takes is worn now more, now less.
   const side=at[n]<0?-1:1,m=at[n]<0?-at[n]-1:at[n],wide=(k?way[n]/40:6.7)*k+6.7*(1-k),swing=.74+.66*noise(m*.021+seed,side*3+2)+.20*(noise(m*.083+seed,side*7+5)-.5)
   const half=Math.max(2.0,Math.min(8.2,wide*swing+1.7*(noise(x*.17+seed,z*.17)-.5)+.9*(noise(x*.36,z*.36+seed)-.5))),slope=(.62*k+(.66+.52*noise(m*.027+seed,41))*(1-k)),knee=half*.55
   const to=d<knee?d*slope:knee*slope+(d-knee)*(7.2-knee*slope)/(half*.45);chart[4*n]=Math.max(0,Math.min(255,(d<half?to:Math.max(to,d))*255/16))}
  // What the crowns shed lies on the way too, in drifts, with trodden soil and thin grass between them.
  if(a[n]){const half=way[n]/40;chart[4*n+1]=Math.max(chart[4*n+1],k*(d>half?165*smooth(half-1.6,half+1.2,d):0),k*(62+88*noise(x*.11+3,z*.11)))}}
}
// Where the sun falls through the roof: a place on or beside the way every few metres.
export function shaftsOf(r:Relief):{x:number,v:number}[]{const way=wayOf(r),p:[number,number,number]=[0,0,0],q=rand(5519),out:{x:number,v:number}[]=[];for(const o of roomsOf(r.c))if(o.beams)for(let m=o.from+4;m<o.to-2;m+=100/o.beams*(.6+.8*q())){way.point(m,(q()<.5?-1:1)*(1.5+8.5*q()*q()),p);out.push({x:p[0],v:p[1]})}return out}

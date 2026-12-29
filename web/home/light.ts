// What time it is at home. With a career it is the hour and the week of the yard,
// as on the field with the horse (web/yard/barn/meadow-set.ts). Otherwise it is an
// early morning in May: the sun has just come over the wood, and the sand is wet.
import * as T from 'three'
import type {Course} from '../../content/courses'
import type {Horse} from '../../content/wardrobe'
import type {Build} from '../horse/build'
import {home as hook,type Spot} from '../light/places'
import {moods} from '../light/moods'
import {horizonColour,type Plate,type Rig} from '../photo-sky'
import {outside,type Outside} from '../yard/barn/meadow-set'
import {sets} from '../yard/barn/hour'

export type Stabled={look:Horse,body?:Readonly<Build>,name:string,away?:boolean}
// `horses` are those of the yard, `out` the number of the one that is ridden now.
export type Now={at:number,wet:number,week:number,seed:number,horses:Stabled[],out?:number}
// The page that knows the career says so here, see web/app/at-home.ts.
export const yard:{read?:()=>Now|undefined}={}
const morning:Now={at:8.0,wet:0,week:19,seed:4,horses:[]}
// It is looked up when somebody rides out, and then holds for the whole ride.
let held=morning
export const lookOut=()=>held=yard.read?.()??morning
export const nowAtHome=()=>held
// The table of the field was set for a lens that looks at a horse against the wood. In the
// ring half of the picture is sand. On a wet grey day that sand lay as light as asphalt in
// the sun, with the blue of the paint that cools dry sand under a low sun; wet quartz is
// brown and dark. And after sunset a camera is balanced for the shade: nobody films an
// evening with the white of noon. `pale` takes that colour out of the light, not out of the sky.
const seen:Partial<Record<Outside['kind'],{rig:Partial<Rig>,mood?:Spot['mood'],sand?:[number,number,number]}>>={
 grey:{rig:{haze:.0022},mood:{open:.86,sky:.8},sand:[.55,.53,.45]},
 dusk:{rig:{pale:.86,haze:.0020},mood:{cool:0}},
 // The paint that cools dry sand under a low sun made asphalt of it. In the last hour sand is the colour of a crust of bread.
 evening:{rig:{pale:.5,haze:.0010},mood:{cool:0,fill:.70},sand:[1.0,.93,.79]},
 // On a dry day one sees twenty miles. With the haze of the field the edge of the wood, three
 // hundred metres off, was a white cut-out at noon, brighter than the sky over it.
 day:{rig:{haze:.0004},mood:{fill:.75}},fair:{rig:{haze:.0004},mood:{fill:.75}},
 // `fill`: he rides against the sun half of the round, and with the .34 of open country coat, helmet and barn were one black.
 // At eight the sun has stood over the wood for two hours and most of the mist is gone. With the haze
 // of the field the hills were flat grey cards behind the ring, and nothing in the picture was dark.
 dawn:{rig:{pale:.4,haze:.0012},mood:{fill:.70}},
 winter:{rig:{pale:.5,haze:.0008},mood:{cool:0,fill:.70}}
}
let last:{key:string,o:Outside}|undefined
export function daylightAtHome():Outside{
 const {at,wet,week,seed}=nowAtHome(),key=[at,wet,week,seed].join()
 if(last?.key!==key){const o=outside({at,wet},week,seed);last={key,o:{...o,sky:{...o.sky,rig:{...o.sky.rig,...seen[o.kind]?.rig}}}}}
 return last!.o
}
// Somebody has switched the lamps on: late in the day, and on a dark winter morning.
export const lampsOn=()=>{const {at,week,wet}=nowAtHome(),set=sets(((week%52)+52)%52),{cold}=daylightAtHome();return at>set-.95||cold>.4&&wet>.3&&(at<9.6||at>14.4)||cold>.4&&at<8.3}
// Another hour, or another horse out of its box, and the ring is built again.
export const asItWas=()=>{const {at,wet,week,seed,horses,out}=held;return [at.toFixed(2),wet,week,seed,out,...horses.map(h=>h.name+h.away)].join()}
// The row that lights the ring, in the words of web/light/places.ts.
hook.spot=(_:Course):Spot=>{
 const o=daylightAtHome(),{rig,plate,mood}=o.sky,{x,y,z}=o.sun,grey=o.kind==='grey',dawn=o.kind==='dawn',winter=grey&&o.cold>.4
 return {plate,sun:[Math.atan2(x,-z)*180/Math.PI,Math.asin(y)*180/Math.PI],rig,clouds:false,row:mood in moods?mood:'late',
  // Light's own grading of the place, and a wet winter day over it, when the sand is dark.
  damp:grey?.42+.22*o.wet*Number(o.cold>.4):dawn?.34:o.kind==='evening'?.10:.16,sand:winter?[.57,.56,.545]:seen[o.kind]?.sand??[.83,.915,1.06],...(winter?{mood:{open:1.12,contrast:1.16}}:seen[o.kind]?.mood?{mood:seen[o.kind]!.mood}:{}),...(o.mist>.25?{low:[(dawn?.0024:.0042)*o.mist,1.6,0] as [number,number,number]}:{})}
}
const thin:Record<Outside['kind'],[number,number,number]>={dawn:[.58,.56,.55],day:[.48,.52,.56],fair:[.48,.52,.56],evening:[.40,.27,.15],dusk:[.8,.8,.8],grey:[.86,.86,.86],winter:[.26,.29,.33]}
// The colour of the air between here and the hills.
export function airAt(plate:Plate,rig:Rig,o:Outside){
 const air=plate.image?horizonColour(plate,rig.sky):new T.Color(.62,.60,.54);if(o.low&&rig.disc)air.lerp(new T.Color(...rig.tint).multiplyScalar(air.g*1.1),.30)
 // The lens draws the sky darker than the light it gives (web/light/moods.ts), so air as bright as that light
 // stood white in front of it. In the evening it has the gold of the sky behind the hill and not the rose of the whole round.
 const [r,g,b]=thin[o.kind];air.r*=r;air.g*=g;air.b*=b
 return air.multiplyScalar(murk(o))
}
// A wet day in January has a sky like the inside of a tin, and the wood stands in its own
// breath. How much of the light above is left when one looks at it, and the haze.
export const murk=(o:Outside)=>o.kind==='grey'?1-.46*Math.min(1,o.cold*1.25):1
export const hazeAt=(o:Outside)=>o.sky.rig.haze*(o.kind==='grey'?1+.45*o.cold:o.kind==='winter'?1.9:1)
// What a horse sees above the rail: the wood on the left, the open hills on the right.
export const treeLine=(x:number,z:number)=>{const u=(Math.atan2(z,x)/(2*Math.PI)+1)%1;return (u<.5?20:u<.62?20-(u-.5)*125:u>.96?12:4)*Math.PI/180}

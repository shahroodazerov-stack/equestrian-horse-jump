// Where the florist puts the plants at the feet of the fences: a group at each wing, the tall
// one behind and outside, boxes in front, something low that comes round the upright. Pure,
// because the planting and the ways through the ring both ask.
import {design} from './fence-style'
import type {Course,Gate} from '../../content/courses'
import {floorOf,inside} from '../../content/small'
const {hypot,atan2,min,max,abs,sin,PI}=Math
// What stands there. `low` stays under the knee: it is the only one
// that may reach in front of the poles.
export type Role='tall'|'shrub'|'mass'|'low'|'ball'|'filler'
export type Plant={g:Gate,side:number,role:Role,x:number,v:number,yaw:number,size:number,tone:number,out:number,z:number}
export type Foot={g:Gate,side:number,x:number,v:number,plants:Plant[]}
// How far each reaches from its middle, in metres at size 1, and half the length of the boxes.
export const reach:Record<Role,number>={tall:.30,shrub:.34,mass:.19,low:.17,ball:.27,filler:.27}
export const half:Record<Role,number>={tall:0,shrub:0,mass:.46,low:.19,ball:0,filler:0}
// Nothing of a group is further out than this, so the crew walks behind it.
export const outmost=2.2,middle=1.12
export const bed=[.75,.60] as const
type Slot=[role:Role,out:number,z:number,size:number,yaw?:number]
// Four ways to dress a foot, `out` metres outside the end of the poles, z towards the horse that
// comes. Neighbours touch. The first five are always there, the others where more is wanted.
const plans:Slot[][]=[
 [['mass',.50,.72,1.06,.05],['tall',1.60,-.24,1.22],['ball',1.17,.80,1.12],['shrub',.60,-.66,1],['ball',1.60,.90,.78],['low',-.22,.64,1,-.06],['shrub',1.12,-.56,1],['filler',.14,-.60,.86],['ball',1.02,1.18,.66],['ball',1.90,.26,.84]],
 [['ball',.42,.74,1.10],['mass',1.06,.74,1,-.12],['tall',1.44,-.30,1.22],['shrub',.92,-.64,1.02],['ball',1.70,.72,.88],['low',-.19,.60,.92,.10],['filler',.40,-.62,1.02],['ball',.06,1.00,.62],['shrub',1.84,.16,.86],['ball',.74,1.16,.60]],
 [['mass',.46,.76,1.02,-.09],['shrub',1.18,.72,1.02],['tall',1.52,-.36,1.22],['ball',.48,-.62,.96],['ball',1.62,.62,.80],['low',-.20,.68,1,.08],['filler',.96,-.62,1],['ball',.84,1.18,.62],['filler',1.92,-.02,.90],['ball',1.22,1.20,.74]],
 [['shrub',.46,.76,.98],['ball',.98,.84,.94],['tall',1.56,-.28,1.22],['mass',.70,-.66,1,.06],['ball',1.44,.70,1.12],['low',-.23,.62,.9,-.12],['filler',1.30,-.70,.96],['ball',1.26,1.20,.62],['shrub',1.92,.10,.84],['filler',.06,-.62,.76]]
]
// Before a pool there are no poles to look at, so the front corners carry it all.
const water:Slot[]=[['mass',.62,.42,1,.10],['ball',.40,-.14,.94],['tall',1.06,-.30,.86],['shrub',.72,-.72,.90],['ball',1.24,.34,.74],['filler',.46,-1.24,.92],['ball',.92,-1.30,.72]]
const dice=(a:number,b:number,c:number)=>{const q=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return q-Math.floor(q)}
// Metres ahead of a fence and to its right.
export const across=(g:Gate,x:number,v:number):[number,number]=>{const a=x-g.p[0],b=v-g.p[1];return [a*g.d[0]+b*g.d[1],a*g.d[1]-b*g.d[0]]}
export function feetOf(c:Course):Foot[]{
 const jumps=c.g.filter(g=>g.k===1||g.k===2),floor=floorOf(c),site=c.circuit?.site??0,out:Foot[]=[],set:Plant[]=[]
 const free=(g:Gate,x:number,v:number,r:number,low:boolean)=>inside(floor,x,-v)>r+.55
  &&!c.route.some(p=>hypot(x-p[0],v-p[1])<r+(low?1.18:1.46))
  &&!c.g.some(o=>{
   if(o===g)return false
   const [a,s]=across(o,x,v),wide=abs(s)-o.w/2,to=o.l??0
   // Its own wings and what stands at them, and the way to it and from it.
   return o.k?wide<1.9+r&&a>-1.3-r&&a<to+1.3+r||wide<.35+r&&a>-9&&a<to+7:wide<1.9+r&&a>-1.6-r&&a<1.6+r||wide<.4+r&&abs(a)<6
  })
  &&!set.some(o=>o.g!==g&&hypot(o.x-x,o.v-v)<r+reach[o.role]*o.size+.3)
 for(const g of jumps){
  const first=g.num===1&&g.part<2,sponsor=design(c,g)?.kind==='sign'||g===jumps[jumps.length-1],pool=g.k===2,own=g.num*5+site*3
  // The parts of a combination share one choice, and its later parts are thinner: there the eye wants poles.
  const plan=pool?water:plans[own%4],rich=first||sponsor?3:pool?1:g.part>1?0:1
  for(const side of [-1,1]){
   const seed=own+g.part*.37+(side>0?.5:0),slots=pool?plan:side>0===(own%3>0)?plan:plans[(own+1+(g.num&1))%4],more=rich+(dice(seed,site,1)<.4?1:0)-(dice(seed,site,2)<.35?1:0),plants:Plant[]=[]
   const put=([role,o,z,size,yaw=0]:Slot,i:number)=>{
    const q=(n:number)=>dice(seed,i+n*.31,site+n),s=size*(role==='low'?.94+.10*q(1):.90+.22*q(1)),r=reach[role]*s,h=half[role]*s
    let far=o+.07*(q(2)-.5),deep=z+.09*(q(3)-.5)
    if(role==='low')far=max(far,h+r-.44)
    // On the side with the number nothing hides it.
    if(side>0&&!pool&&far>1.05&&deep>-.1&&role!=='low'){if(role==='tall')deep=-.42;else if(role==='shrub')deep=min(deep,-.95);else if(far>1.3)deep=max(deep,.86)}
    // What stands behind goes behind the back plane of a spread, or beside its cups.
    if(!pool&&g.l&&deep<-.5)deep-=g.l
    else if(!pool&&g.l&&deep<-.2)deep-=g.l*.45
    const X=side*(g.w/2+far),turn=side*yaw+.22*(q(4)-.5)
    const at=(e:number):[number,number]=>{const a=X+e*Math.cos(turn),b=deep-e*sin(turn);return [g.p[0]+a*g.d[1]-b*g.d[0],g.p[1]-a*g.d[0]-b*g.d[1]]}
    if(far+h+r>outmost)return
    if(!(h?[-h,0,h]:[0]).every(e=>{const [x,v]=at(e);return free(g,x,v,r,role==='low')}))return
    const [x,v]=at(0);if(plants.some(p=>hypot(p.x-x,p.v-v)<.62*min(r+reach[p.role]*p.size,.6)))return
    plants.push({g,side,role,x,v,yaw:atan2(-g.d[0],g.d[1])+turn+(h?0:PI*2*q(5)),size:s,tone:q(6),out:far,z:deep})
   }
   slots.slice(0,5+more).forEach(put)
   // Along a spread stands one more, between the two planes.
   if(!pool&&g.l>.9&&side===(own%2?1:-1))put(['ball',.52,-g.l/2+.28,.80],19)
   if(!plants.length)continue
   const X=side*(g.w/2+middle),e=[g.p[0]+X*g.d[1],g.p[1]-X*g.d[0]]
   // The ground the group takes as a whole. Where the track runs by too close only what stands under the wing stays.
   const clear=!c.route.some(p=>hypot(e[0]-p[0],e[1]-p[1])<2.8)&&!out.some(o=>hypot(o.x-e[0],o.v-e[1])<2.42)
   const left=clear?plants:plants.filter(p=>p.out+reach[p.role]*p.size<1.15)
   if(!left.length)continue
   set.push(...left);out.push({g,side,x:e[0],v:e[1],plants:left})
  }
 }
 return out
}

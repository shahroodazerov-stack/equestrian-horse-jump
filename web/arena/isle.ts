// Something large stands beside the way, and the rider goes past it close: a bank, a
// broken arch, an old tree. In the ring itself only what belongs into one: water, banks,
// trees, rocks, old stone. What is a house, a cart, a boat or has guests in it (`out`)
// stands right behind the boards, as near to his line as the ground there lets it. The first one meets him on the way back to the gate.
// Where it stands is another place on every course. If the boards leave no ground the piece
// stays away, and if he does not come close past one a planted bed is there in the ring.
// What it is comes from isles-a.ts to isles-f.ts.
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import type {Plant} from '../groves'
import {isles as first} from './isles-a'
import {isles as second} from './isles-b'
import {isles as third} from './isles-c'
import {isles as fourth} from './isles-d'
import {isles as fifth} from './isles-e'
import {isles as sixth} from './isles-f'
import {beside,berth,room,turned,type Disc,type Room} from './ring-plan'
import type {Body} from './body'
import {put,type Prop} from './ring-props'
import {ringSets} from './ring-sets'
import {behind} from './verge'
// Metres about its own middle, +z is the side that he sees first. feet are the ground it
// covers, as [x, z, radius, height]. grown are real trees, as [x, z, height, width, name].
// build works with the craft of the ring's fences and its leaves and costs no draw of its own; raise,
// for bronze and masonry, is one more mesh with the finishes of the stands.
export type Isle={name:string,out?:boolean,feet:readonly (readonly [number,number,number,number])[],build?:Prop,raise?:(b:Body,low:boolean)=>void,grown?:readonly (readonly [number,number,number,number,string])[]}
export type Spot={isle:Isle,x:number,z:number,ry:number}
const {hypot,atan2,abs,max,min,round,cos,sin}=Math
// The planted one: three trees of the place that are not of one age, and round their feet what
// the gardener has most of. Longer than deep, one end fuller than the other.
export const garden:Isle={name:'The planted bed',feet:[[-1.75,0,1.75,3],[0,.1,1.85,3],[1.8,0,1.65,3]],build:g=>{
 const {trees,low}=ringSets(g.site).bed
 for(const [i,[x,z,ry,s]] of ([[-1.15,-.35,.4,1.32],[.75,-.55,2.1,1.08],[1.75,.05,4.0,.84]] as const).entries())if(!g.k.low||i<2)put(g,trees[i%trees.length],x,z,ry,s)
 for(const [i,[x,z,ry,s]] of ([[-1.55,.75,.15,1.12],[.55,.70,-.12,1.05],[-2.35,-.55,1.5,.9],[1.95,-.55,-.5,.86]] as const).entries())if(!g.k.low||i<3)put(g,low[i%low.length],x,z,ry,s)
}}
export const isles:Record<number,readonly Isle[]>={...first,...second,...third,...fourth,...fifth,...sixth}
export const plans=new WeakMap<Course,Room>()
export const planOf=(c:Course)=>{let r=plans.get(c);if(!r)plans.set(c,r=room(c));return r}
// Nearer than this he passes a piece close, from his line to its foot; what stands behind the
// boards may be a little further off, but then it is not the one that he passes.
export const passing=9,reach=24
const spots=new WeakMap<Course,readonly Spot[]>()
export const footOf=(s:Spot):Disc[]=>turned(s.isle.feet.map(([x,z,r,h])=>({x,z,r,h})),s.x,s.z,s.ry)
// How long and how close he has it before him: the canter covers seven metres in a second.
type Look={x:number,z:number,dx:number,dz:number}
function looks(c:Course){
 const out:Look[]=[];let run=0
 for(let i=1;i<c.route.length;i++){const a=c.route[i-1],b=c.route[i],l=hypot(b[0]-a[0],b[1]-a[1]);run+=l;if(run<4||!l)continue;run=0;out.push({x:b[0],z:-b[1],dx:(b[0]-a[0])/l,dz:-(b[1]-a[1])/l})}
 return out
}
export function islesFor(c:Course):readonly Spot[]{
 const known=spots.get(c);if(known)return known
 const out:Spot[]=[],site=c.circuit?.site,list=site===undefined||c.home||c.mode!==0&&c.mode!==3?[]:isles[site]??[]
 if(list.length){
  const at=planOf(c),way=looks(c),floor=floorOf(c)
  // Behind the boards: as near to his line as it gets, and where he has it before him longest.
  const edge=(isle:Isle)=>{
   const discs=isle.feet.map(([x,z,r,h])=>({x,z,r,h})),R=max(...discs.map(d=>hypot(d.x,d.z)+d.r));let best=-1e9,near=99,spot:Spot|undefined
   for(const p of behind(c,discs)){
    if(out.some(o=>hypot(o.x-p.x,o.z-p.z)<34))continue
    const far=hypot(at.gx-p.x,64-p.z);if(p.side!==2&&abs(beside(at,p.x,p.z))*far<R*.7+4)continue
    let gap=99,seen=0;const feet=turned(discs,p.x,p.z,p.ry)
    for(const l of way){for(const f of feet)gap=min(gap,hypot(f.x-l.x,f.z-l.z)-f.r);const ex=p.x-l.x,ez=p.z-l.z,d=hypot(ex,ez),on=(ex*l.dx+ez*l.dz)/d;if(d<60&&on>.7)seen+=(on-.7)*3.3*(d<26?1:26/d)}
    if(gap>reach)continue
    const s=min(seen,7)-.55*gap;if(s>best){best=s;near=gap;spot={isle,x:p.x,z:p.z,ry:p.ry}}
   }
   if(spot)out.push(spot);return near<=passing
  }
  // Those outside first: what he does not come close to leaves its place in the ring to the bed.
  const away=list.filter(i=>i.out).filter(i=>!edge(i)).length,inner=list.filter(i=>!i.out)
  for(const isle of away&&inner.length<2?[...inner,garden]:inner){
   const R=max(...isle.feet.map(([x,z,r])=>hypot(x,z)+r)),wide=min(...isle.feet.map(f=>f[2])),tall=max(...isle.feet.map(f=>f[3])),discs=isle.feet.map(([x,z,r,h])=>({x,z,r,h}))
   let best=-1e9,spot:Spot|undefined
   for(let z=4-floor.north;z<floor.south-4;z+=1.5)for(let x=4-floor.half;x<floor.half-4;x+=1.5){
    if(at.free({x,z,r:0,h:tall})<wide*.8||out.some(o=>hypot(o.x-x,o.z-z)<34))continue
    // Before the landmark of the far end nothing tall stands, seen from the gate.
    const far=hypot(at.gx-x,64-z);if(far<at.deep-30&&abs(beside(at,x,z))*far<R*.7+4)continue
    let seen=0,bx=0,bz=0,close=99
    for(const l of way){
     const ex=x-l.x,ez=z-l.z,d=hypot(ex,ez);close=min(close,d);if(d<7||d>78)continue
     const on=(ex*l.dx+ez*l.dz)/d;if(on<.80)continue
     const w=(on-.8)*5*(d<30?1:30/d);seen+=w;bx-=ex/d*w;bz-=ez/d*w
    }
    // The first one belongs to the way back, the second to where the first is not.
    const back=out.length?(out[0].z-z)/40:z/26,score=min(seen,7)-.55*max(0,close-berth-R*.7)+1.3*max(-1.2,min(1.2,back))
    if(score<=best)continue
    const face=seen?atan2(bx,bz):atan2(-x,-z)
    for(const t of [0,.26,-.26,.52,-.52,.79,-.79,1.1,-1.1]){const ry=round((face+t)*100)/100;if(turned(discs,x,z,ry).every(d=>at.free(d)>.15)){const s=score-abs(t)*.8;if(s>best){best=s;spot={isle,x,z,ry}}break}}
   }
   if(spot)out.push(spot)
  }
 }
 spots.set(c,out);return out
}
// The trees of an isle are trees of the country, with their near models and their shade.
export const isleTrees=(c:Course):Plant[]=>islesFor(c).flatMap(s=>(s.isle.grown??[]).map(([x,z,h,w,name],i)=>{
 const a=cos(s.ry),b=sin(s.ry);return {kind:'olive' as const,x:s.x+x*a+z*b,y:0,z:s.z-x*b+z*a,h,w,yaw:s.ry+i*2.1,tint:1,name}
}))
// With the bed, which any course may ask for: what it adds the small things of the ring gave up (`share`).
export const isleCost={high:108000,low:16500}

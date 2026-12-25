// Something large stands in the ring itself, and the rider goes past it at three
// metres: a bank, a broken arch, an old tree. The first one meets him on the way
// back to the gate, where there was only a rail and a sky. Where it stands is
// another place on every course, always clear of the line and of the next fence.
// What it is comes from isles-a.ts to isles-d.ts.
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
import type {Prop} from './ring-props'
// Metres about its own middle, +z is the side that he sees first. feet are the ground it
// covers, as [x, z, radius, height]. grown are real trees, as [x, z, height, width, name].
// build works with the craft of the ring's fences and its leaves and costs no draw of its own; raise,
// for bronze and masonry, is one more mesh with the finishes of the stands.
export type Isle={name:string,feet:readonly (readonly [number,number,number,number])[],build?:Prop,raise?:(b:Body,low:boolean)=>void,grown?:readonly (readonly [number,number,number,number,string])[]}
export type Spot={isle:Isle,x:number,z:number,ry:number}
const {hypot,atan2,abs,max,min,round,cos,sin}=Math
export const isles:Record<number,readonly Isle[]>={...first,...second,...third,...fourth,...fifth,...sixth}
export const plans=new WeakMap<Course,Room>()
export const planOf=(c:Course)=>{let r=plans.get(c);if(!r)plans.set(c,r=room(c));return r}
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
  for(const isle of list){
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
export const isleCost={high:78000,low:11000}

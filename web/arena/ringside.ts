// The timber rail of Aachen. Local frame of a side: x along the rail, z away
// from the ring is negative, the rail at z=-.1.
import * as T from 'three'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {P} from './parts'
import {paint,settle} from './surfaces'

const {PI,ceil}=Math
// Posts and three rails of dark stained oak, pegged, with heavier posts at the ends.
export const heights=[.312,.696,1.08]
export function timberRail(sc:T.Object3D,runs:{side:number,start:number,finish:number}[],low:boolean){
 const all=group(sc);all.name='Ring rail'
 for(let side=0;side<4;side++){
  const b=new Body(),oak=paint('timber',0x5d4635),dark=paint('timber',0x4a382b),d=side%2?45:60,root=group(all,-d*Math.sin(side*PI/2),0,-d*Math.cos(side*PI/2));root.rotation.y=side*PI/2
  for(const {start,finish} of runs.filter(r=>r.side===side)){
   const n=ceil((finish-start)/2.76),v=(finish-start)/n
   for(let i=0;i<=n;i++){
    const x=start+i*v,end=i===0||i===n,w=end?.24:.15,h=end?1.52:1.25,z=-.2
    b.slab(dark,x,h/2,z,w,h,w,'bt',[0,1,0])
    // Weathered top: four slopes throw the rain off.
    const q=w/2+.012,A:P3[]=[[x-q,h,z+q],[x+q,h,z+q],[x+q,h,z-q],[x-q,h,z-q]],top:P3=[x,h+w*.34,z]
    for(let j=0;j<4;j++)b.tri(dark,A[j],A[(j+1)%4],top)
    if(!low&&!end)for(const y of heights)b.slab(P.zinc(),x,y,-.075,.03,.03,.012,'k')
   }
   for(let i=0;i<n;i++)for(const y of heights){const x=start+(i+.5)*v,s=.004*((i*7+y*30)%3-1);b.slab(oak,x,y+s,-.104,v-.006,.135,.046,'',[1,0,0])}
  }
  b.into(root)
 }
 settle(all)
 return all
}

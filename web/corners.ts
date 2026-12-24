// A garden in each corner of the ring and on the open grass, where no line
// ever goes, each made of the vessels and plants of its place.
import {entryOf} from './arena/entry'
import * as T from 'three'
import type {Course} from '../content/courses'
import {closeRing,planter} from './arena/planters'
import {dressRing} from './arena/ring-dress'
import {machines} from './arena/ring-life'
const {cos,sin,min,max,hypot,atan2,PI}=Math
// Room for a garden inside the ring: well off every line and every turn.
export function gardens(c:Course){
 const out:{x:number,z:number,d:number}[]=[],way=[...c.route,...c.g.map(g=>g.p)],off=(x:number,z:number)=>{let d=1e3;for(const list of [c.route,c.g.map(g=>g.p)])for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(-z-a[1])*dy)/(dx*dx+dy*dy||1)));d=min(d,hypot(x-a[0]-t*dx,-z-a[1]-t*dy))}return d}
 if(!way.length)return out
 for(let k=0;k<5;k++){
  let best=0,at:typeof out[number]|undefined
  for(let x=-36;x<=36;x+=3)for(let z=-51;z<=48;z+=3){const d=off(x,z);if(d<8.2||out.some(o=>hypot(o.x-x,o.z-z)<21))continue;const score=min(d,13)-.03*hypot(x+20,z+10);if(score>best){best=score;at={x,z,d}}}
  if(at)out.push(at)
 }
 return out
}
// One or two pieces of the place stand free on the grass, seen from all sides:
// the large composition to the gate, a bed at its back.
export function islands(sc:T.Scene,c:Course,low:boolean){
 if(c.mode===0||c.mode===3){
  const site=c.circuit?.site??0
  // One at each post of the way in.
  if(c.circuit)for(const sign of [-1,1])planter(sc,site,{x:entryOf(c)+sign*3.95,z:62.5,yaw:PI/2,size:'wing',seed:31+sign,low})
  // Hedges, trees, carts and spare fences between the lines.
  dressRing(sc,c,low)
  machines(sc,c,low)
 }
 // The last thing that is planted: all of it becomes two meshes. By day their
 // shadows lie in the map of the whole arena, which is enough for Performance.
 for(const o of closeRing(sc))if(low&&!c.night)o.castShadow=false
}
// The same family in each corner, turned to the middle of the ring.
export function corners(sc:T.Scene,c:Course,low:boolean){
 if(c.mode!==0&&c.mode!==3)return
 const site=c.circuit?.site??0
 for(const sx of [-1,1])for(const sz of [-1,1])planter(sc,site,{x:sx*42.0,z:sz*57.0,yaw:atan2(-sx,-sz),size:'corner',seed:60+sx+2*sz,low,fine:.4})
}

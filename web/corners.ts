// A garden in each corner of the ring and on the open grass, where no line
// ever goes, each made of the vessels and plants of its place.
import * as T from 'three'
import type {Course} from '../content/courses'
import {closeRing,planter} from './arena/planters'
import {dressRing} from './arena/ring-dress'
import {pierce} from './arena/backstage'
import {entryOf} from './arena/entry'
import {machines} from './arena/machines'
import {gearBeds} from './arena/real/gear-draw'
import {realCourse} from './arena/real/stage'
import {gears} from './arena/real/gears'
import {floorOf} from '../content/small'
const {min,max,hypot,atan2}=Math
// Room for a garden inside the ring: well off every line and every turn.
export function gardens(c:Course){
 const f=floorOf(c),out:{x:number,z:number,d:number}[]=[],way=[...c.route,...c.g.map(g=>g.p)],off=(x:number,z:number)=>{let d=1e3;for(const list of [c.route,c.g.map(g=>g.p)])for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(-z-a[1])*dy)/(dx*dx+dy*dy||1)));d=min(d,hypot(x-a[0]-t*dx,-z-a[1]-t*dy))}return d}
 if(!way.length)return out
 for(let k=0;k<5;k++){
  let best=0,at:typeof out[number]|undefined
  for(let x=8-f.half;x<=f.half-8;x+=3)for(let z=8-f.north;z<=f.south-11;z+=3){const d=off(x,z);if(d<8.2||out.some(o=>hypot(o.x-x,o.z-z)<21))continue;const score=min(d,13)-.03*hypot(x+20,z+10);if(score>best){best=score;at={x,z,d}}}
  if(at)out.push(at)
 }
 return out
}
// What a real ring has between its lines stands in web/arena/real/gear.ts, or nothing does. Elsewhere
// one or two pieces of the place stand free on the grass, seen from all sides:
// the large composition to the gate, a bed at its back.
export function islands(sc:T.Scene,c:Course,low:boolean){
 const set=c.mode===2?undefined:gears[c.circuit?.site??0]
 if(set)gearBeds(sc,c,set,low)
 else if(!realCourse(c)&&(c.mode===0||c.mode===3)){
  // Hedges, trees, carts and spare fences between the lines, and what stands at the gate.
  dressRing(sc,c,low)
  machines(sc,c,low)
 }
 finishRing(sc,c,low)
}
// The last thing that is planted: all of it becomes two meshes. By day their
// shadows lie in the map of the whole arena, which is enough for Performance.
function finishRing(sc:T.Scene,c:Course,low:boolean){for(const o of closeRing(sc))if(low&&!c.night)o.castShadow=false}
// The same family in each corner, turned to the middle of the ring.
export function corners(sc:T.Scene,c:Course,low:boolean){
 if(c.mode!==0&&c.mode!==3)return
 const site=c.circuit?.site??0
 // The corners of Paris are done by its own florist (palais-flowers.ts).
 if(site===5)return pierce(sc,entryOf(c))
 const f=floorOf(c)
 for(const sx of [-1,1])for(const sz of [-1,1])planter(sc,site,{x:sx*(f.half-2),z:sz>0?f.south-2:2-f.north,yaw:atan2(-sx,-sz),size:'corner',seed:60+sx+2*sz,low,fine:.4})
}

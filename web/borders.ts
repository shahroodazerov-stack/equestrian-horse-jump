import * as T from 'three'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'
import {openRing,planter} from './arena/planters'

const {abs,atan2,hypot}=Math
// Vessels of the place beside a fence, in line with its poles, wherever the
// horses never pass. The first question of a course stands between two, the
// others have one on the side that is seen first, so that the grass stays open.
export function borders(sc:T.Scene,c:Course,low=false){
 const site=c.circuit?.site??0,placed:number[][]=[]
 openRing(sc,site,low)
 for(const g of c.g)if(g.k){
  let done=0
  for(const side of g.num%2?[-1,1]:[1,-1]){
   if(done&&g.num>1)break
   const d=side*(g.w/2+3.05)
   const x=g.p[0]+d*g.d[1],v=g.p[1]-d*g.d[0]
   if(abs(x)>43.4||abs(v)>58.4||c.route.some(p=>hypot(x-p[0],v-p[1])<2.8))continue
   if(c.g.some(other=>other!==g&&hypot(x-other.p[0],v-other.p[1])<other.w/2+2.6))continue
   if(placed.some(([u,w])=>hypot(x-u,v-w)<2.6))continue
   placed.push([x,v]);done++
   // Marks the place for the cover of soft grass and for the light.
   const foot=new T.Object3D();foot.position.set(x,0,-v);foot.rotation.y=atan2(-g.d[0],g.d[1]);foot.name='Flower border';foot.userData.half=[1.25,.6];sc.add(foot)
   planter(foot,site,{x:0,z:0,size:'bed',seed:g.num*2+(side>0?1:0)+31*g.part,low,fine:g.num===1?.85:.6})
  }
 }
 return stops[site].scene
}

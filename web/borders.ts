import * as T from 'three'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'
import {borderSpots} from './arena/border-spots'
import {florist} from './arena/palais-flowers'
import {openRing,planter} from './arena/planters'

const {atan2}=Math
// Vessels of the place beside a fence, in line with its poles, wherever the
// horses never pass. The first question of a course stands between two, the
// others have one on the side that is seen first, so that the grass stays open.
export function borders(sc:T.Scene,c:Course,low=false){
 const site=c.circuit?.site??0
 openRing(sc,site,low)
 // The great stair of Paris has flowers of its own. They go into the same two meshes.
 if(stops[site].scene==='glass')florist(sc)
 for(const {g,side,x,v} of borderSpots(c)){
  // Marks the place for the cover of soft grass and for the light.
  const foot=new T.Object3D();foot.position.set(x,0,-v);foot.rotation.y=atan2(-g.d[0],g.d[1]);foot.name='Flower border';foot.userData.half=[1.25,.6];sc.add(foot)
  planter(foot,site,{x:0,z:0,size:'bed',seed:g.num*2+(side>0?1:0)+31*g.part,low,fine:g.num===1?.85:.6})
 }
 return stops[site].scene
}

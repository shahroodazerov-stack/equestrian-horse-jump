import * as T from 'three'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'
import {borderSpots} from './arena/border-spots'
import {florist} from './arena/palais-flowers'
import {openRing,planter} from './arena/planters'
import {waterside} from './arena/waterside'

const {atan2}=Math
// Vessels of the place beside its fences, see arena/border-spots.ts for which of them.
export function borders(sc:T.Scene,c:Course,low=false){
 const site=c.circuit?.site??0
 openRing(sc,site,low)
 // The great stair of Paris has flowers of its own. They go into the same two meshes.
 if(stops[site].scene==='glass')florist(sc)
 waterside(sc,c,low)
 for(const [way,{g,side,x,v,turn,size}] of borderSpots(c).entries()){
  // Marks the place for the cover of soft grass and for the light.
  const foot=new T.Object3D();foot.position.set(x,0,-v);foot.rotation.y=atan2(-g.d[0],g.d[1])+turn;foot.name='Flower border';foot.userData.half=size==='bed'?[1.25,.6]:[.5,.35];sc.add(foot)
  planter(foot,site,{x:0,z:0,size,seed:g.num*2+(side>0?1:0)+31*g.part+(size==='bed'?0:97),low,fine:g.num===1?.85:.6,way:way+site})
 }
 return stops[site].scene
}

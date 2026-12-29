import * as T from 'three'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'
import {bed,feetOf} from './arena/fence-feet'
import {mark,setOut} from './arena/fence-plants'
import {florist} from './arena/palais-flowers'
import {openRing} from './arena/planters'
import {islandsOf} from './arena/real/islands'
import {gears} from './arena/real/gears'
import {pots} from './arena/real/pots'
import {realCourse} from './arena/real/stage'
import {waterside} from './arena/waterside'

// Plants at both feet of every fence: arena/fence-feet.ts says where, arena/fence-plants.ts what.
export function borders(sc:T.Scene,c:Course,low=false){
 const site=c.circuit?.site??0,feet=gears[site]?[]:feetOf(c),isles=islandsOf(c)
 openRing(sc,site,low)
 // The great stair of Paris has flowers of its own. They go into the mesh of the ring.
 if(stops[site].scene==='glass')florist(sc)
 // A real ring has at its water what stands there in truth.
 if(!realCourse(c))waterside(sc,c,low)
 // The places first: the cover of soft grass, the light and the crew look for them.
 mark(sc,feet.filter(f=>f.side),f=>Math.atan2(-f.g.d[0],f.g.d[1]),bed)
 for(const o of isles)mark(sc,[o.foot],()=>o.ry,[o.bed.l*.86,o.bed.d*.86])
 const all=new T.Group();all.name='Flower border';sc.add(all);setOut(all,c,low,[...feet,...isles.map(o=>o.foot),...pots(c)])
 return stops[site].scene
}

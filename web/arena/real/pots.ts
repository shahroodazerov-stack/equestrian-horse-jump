// Pots that a real show puts elsewhere than at its fences: along the boards, beside the gate, round the clock. They
// are the plants of the florist of the place (fence-plants.ts, by role) and go into the same two meshes, so they cost
// no draw of their own. Per site: role, the place, how large, and how far inside the boards; without the last it
// stands exactly where it says.
import type {Course} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import type {Foot,Plant,Role} from '../fence-feet'
import {lot} from '../lived'
import {bedding} from '../shanghai-sand'
import {edge} from './ringside'
import {realCourse} from './stage'
type Row=readonly [role:Role,x:number,z:number,size:number,by?:number,up?:number,yaw?:number]
const rows:Record<number,readonly Row[]>={
 // Monaco: white pots touching one another in twos and threes along the boards of the harbour side, two large ones of
 // roses where one rides in, a ring of them at the foot of the clock.
 6:[
  ['shrub',-21.6,1.5,1.06,.42],['low',-21.2,2.7,1.5,.40],['shrub',-17.9,11.2,1.1,.42],['shrub',-17.3,12.3,.98,.44],['low',-16.8,13.3,1.45,.40],['shrub',-12.6,24.2,1.12,.42],['low',-12.1,25.3,1.5,.42],['shrub',-7.7,37.4,1.02,.42],['shrub',-7.2,38.5,1.10,.46],['low',-3.6,49.4,1.5,.42],['shrub',-3.2,50.6,1.06,.42],
  ['tall',4.6,57.6,1.0,.5],['mass',6.2,57.4,1.15,.62],['tall',15.7,57.2,1.0,.5],['mass',14.2,57.3,1.1,.62],
  ['shrub',-5.6,-14.6,.92],['low',-4.9,-14.1,1.3],['shrub',-4.1,-14.0,.98],['low',-3.3,-14.2,1.4],['shrub',-2.6,-14.8,.9],['filler',-2.4,-15.7,.9],['filler',-5.9,-15.6,.86],
  ['shrub',24.6,2.6,1.04,.42],['low',24.8,3.8,1.4,.40],['shrub',27.7,29.4,1.08,.42],['low',27.9,30.6,1.5,.42],['shrub',29.0,42.5,1.0,.42]
 ]
}
// As one foot more for setOut in fence-plants.ts.
export function pots(c:Course):Foot[]{
 // Shanghai: the bed round the car and the foot of the clock, which stand where the course lets them.
 const site=c.circuit?.site??-1,list=realCourse(c)?site===24?bedding(c):rows[site]:undefined;if(!list)return []
 const e=edge(floorOf(c)),near=(x:number,z:number)=>{let best=0,d=1e9;for(let t=0;t<e.long;t+=.5){const [a,b]=e.at(t,0),q=Math.hypot(a-x,b-z);if(q<d){d=q;best=t}}return best}
 const plants=(list as readonly Row[]).map(([role,x,z,size,by,up,lies],i):Plant=>{const [X,Z,yaw]=by===undefined?[x,z,lies??lot([i,site,71])*6.28]:e.at(near(x,z),-by),turn=role==='mass'||lies!==undefined?0:lot([i,site,72])*6.28;return {g:c.g[0],side:1,role,x:X,v:-Z,yaw:yaw+turn,size:size*(.96+.08*lot([i,site,73])),tone:lot([i,site,74]),out:0,z:0,...(up?{up}:{})}})
 return [{g:c.g[0],side:1,x:0,v:0,plants}]
}

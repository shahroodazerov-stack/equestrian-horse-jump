// A place that builds its whole ring itself (web/arena/real/stage.ts). This does for it what
// stands.ts does for the others once their stands are up: seats and guests, screens, shade and light.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import {airlight} from '../airlight'
import {arenaLight} from '../arena-light'
import {settings} from '../arena/places'
import type {Built,Stage} from '../arena/real/stage'
import {chair} from '../batches'
import {switchOn} from '../bulbs'
import {photographed} from '../daylit'
import {galleryBounce} from '../gallery-bounce'
import {galleryShade} from '../gallery-shade'
import type {Plant} from '../groves'
import {handFlags,hoist} from '../hand-flags'
import {ledWall} from '../led-wall'
import {group} from '../mesh'
import {terraces,type Bay,type Patron} from '../terrace'
import {outside} from '../arena/glance'
import {illumination} from './illumination'
import {cells,instances,plane} from './kit'
export function* realStands(sc:T.Scene,c:Course,low:boolean,rich:boolean,crowns:Plant[]=[]){
 const site=c.circuit!.site,stop=stops[site],floor=floorOf(c),lit=illumination(c),guests:Patron[]=[],bays:Bay[]=[],chairs:number[][]=[],root=group(sc)
 root.name='Arena'
 const stage:Stage={sc,root,c,site,floor,low,rich,night:!!c.night,evening:c.circuit?.hour==='evening',sun:lit.sun,guests,chairs,bays}
 const work=settings[stop.place??stop.hall??stop.scene]?.whole?.(stage)
 const built:Built=(work&&'next' in work?yield* work:work)||{}
 yield
 root.userData.gallerySeats=true
 switchOn(sc,c.night)
 const {cover}=galleryShade([root],lit.sun,lit.soft,c.night,low)
 if(rich&&!c.night&&lit.sun.y>0&&stop.scene!=='hall')sc.userData.airlight=airlight(lit,cover,crowns,c.circuit?.hour==='evening')
 yield
 const {indirect}=galleryBounce([root],{...lit,site,sand:!!c.circuit?.sand,night:c.night,low,cover},rich?arenaLight(site,c.night):undefined)
 yield
 terraces(bays,guests)
 hoist(bays,c)
 const flags=handFlags(sc,bays,c)
 if(chairs.length){
  if(low){const m=instances(sc,chair(true),chairs);m.computeBoundingSphere();m.userData.cell=true}
  else cells(sc,chair(false),chairs,68)
 }
 sc.userData.ringThings={things:built.things??(floorOf(c).keep??[]).map(([x,z,r])=>({x,z,r,h:1.8}))}
 if(!c.night&&photographed(c))outside(sc,floor)
 const {mat,draw,tune}=built.board??ledWall(c)
 for(const {x,y,z,yaw,w,h} of built.screens??[]){const at=group(sc,x,y,z);at.rotation.y=yaw;const p=plane(at,mat,w,h,0,0,0);tune(p)}
 return {indirect,seating:(s:Float32Array)=>flags?.(s),weather:built.seldom,step:built.step,board:built.screens?.length?draw:()=>{},relay:undefined,show:built.show}
}

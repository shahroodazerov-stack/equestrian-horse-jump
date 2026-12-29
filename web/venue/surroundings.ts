// What lies around the ring: the ground itself, the sky, the show ground or the open country.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {Course} from '../../content/courses'
import {floorOf,sideOf} from '../../content/small'
import {isleTrees} from '../arena/isle'
import {settings} from '../arena/places'
import {audience,fieldAudience} from '../banks'
import {sections} from '../batches'
import {photographed} from '../daylit'
import {drySoil,fieldPath} from '../dryfield'
import {estate} from '../estate'
import {regions} from '../estate-styles'
import {clearance,fairs,openSides} from '../fairs'
import {cellWidth} from '../ground'
import {photographField,scan} from '../ground-scan'
import {groves} from '../groves'
import {box,mesh,rand} from '../mesh'
import {park} from '../park'
import {verge} from '../verge'
import {woodland} from '../woodland'
import {ground} from './ground'
import {heaven} from './heaven'
export function* landscape(sc:T.Scene,c:Course,performanceMode:boolean,photo:ReturnType<typeof photographed>){
 const xc=c.mode===2,dress=c.mode===1,r=rand(111)
 const [w,l]=xc?[2280,2180]:dress?[40,80]:[90,120]
 const surface=yield* ground(sc,c,performanceMode,r),{court,open}=surface
 let {updateGround,wild}=surface
 const stop=stops[c.circuit?.site??0],surroundings=!xc&&!dress?stop.place:undefined
 if(!xc&&!surroundings){
  const ring=floorOf(c),[wide,far,near]=dress?[w*.5,l*.5+30,l*.5-30]:[sideOf(ring,1).d,sideOf(ring,0).d,sideOf(ring,2).d]
  // The floor of the hall in Geneva is black asphalt, and nobody has swept it yet.
  const soil=stop.scene==='hall'?0x1f2123:0xb5a174
  for(let j of [-1,1]){
   box(sc,soil,(wide+340)*j,-.61,dress?-30:0,680,1.1,1500)
   box(sc,soil,0,-.61,j<0?-far-340:near+340,2*wide,1.1,680)
  }
 }
 if(xc&&!open){
  const trail=fieldPath(c,r)
  const tt=drySoil(true,performanceMode)
  const path=new T.MeshStandardMaterial({map:tt,color:0xfff7ed,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  photographField(path,true)
  // One translucent surface. Rendering separate front/back passes
  // doubles work and darkens overlapping fragments at the turn.
  path.forceSinglePass=true
  const strips=sections(trail,cellWidth).map(piece=>{
   const lane=mesh(sc,piece,path)
   lane.name='Worn trail';lane.castShadow=false
   return {lane,box:piece.boundingBox!}
  })
  const terrainStep=updateGround,trees=woodland(sc,performanceMode)
  wild=verge(sc,c,performanceMode)
  updateGround=s=>{
   terrainStep(s);wild?.update(s);trees?.(s)
   // Never submit trail sections beyond the resident ground window.
   const left=(Math.floor(s[1]/cellWidth)-3)*cellWidth
   const front=(-Math.floor(s[2]/cellWidth)-4)*cellWidth
   for(const {lane,box} of strips)lane.visible=box.max.x>=left&&box.min.x<=left+7*cellWidth&&box.max.z>=front&&box.min.z<=front+7*cellWidth
  }
 }
 yield
 const {sky,light,night,axis}=heaven(sc,c,performanceMode,photo)
 if(xc)fieldAudience(audience(c))
 yield
 const show=surroundings?yield* estate(sc,surroundings,{...regions[stop.region!],...settings[surroundings]?.land,plants:[...settings[surroundings]?.land?.plants??[],...settings[surroundings]?.shrubs?.(c)??[],...stop.real?[]:isleTrees(c)],fair:settings[surroundings]?.fair===null?null:{trim:stop.trim,...fairs[surroundings],open:openSides(c.circuit?.site??0),clear:clearance(c.circuit?.site??0),...settings[surroundings]?.fair},scans:{turf:scan('turf'),relief:scan('turf-n')}},light.sun,stop.murk??1,night,performanceMode,!!sc.userData.dusk,photo&&!night?(photo.rig.sun*axis.y+photo.rig.sky)/Math.PI:.8):undefined
 yield
 const grove=show?show.step:open?undefined:xc?groves(sc,performanceMode):park(sc,c.circuit?.site??0,performanceMode,night,dress)
 return {sky,updateGround,grove,court,wild,open,crowns:show?.plan.filter(p=>Math.abs(p.x)<92&&Math.abs(p.z)<108)}
}

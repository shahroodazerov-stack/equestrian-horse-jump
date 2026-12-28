// The surface that is ridden on: open country, sand or turf.
import * as T from 'three'
import {Course} from '../../content/courses'
import {floorOf,inside,sheetOf} from '../../content/small'
import {arenaLight,projectedRoof} from '../arena-light'
import {drySoil} from '../dryfield'
import {courtSurface} from '../footing'
import {trim,upright} from '../ground-edge'
import {rollingField} from '../ground'
import {clip,mesh} from '../mesh'
import {grassShadow} from '../sun'
import {canopyStrength,grassBanks,grassLight} from '../sward'
import {verge} from '../verge'
import {wildLand} from '../wild'
import {cos,field,pi,sin} from './kit'
import {soil} from './soil'
import {layFor,sandOf} from '../nature/arena-sand'
export function* ground(sc:T.Scene,c:Course,performanceMode:boolean,r:()=>number){
 const irradiance=arenaLight(c.circuit?.site??0,c.night)
 // The projected sunlight pass uses the full cover texture per pixel.
 // Leave vertex colour for surface variation, including the shoe inserts.
 const projected=!c.night&&projectedRoof(c.circuit?.site??0)&&(c.mode===0||c.mode===3)
 const xc=c.mode===2,dress=c.mode===1,ring=floorOf(c),of=sheetOf(ring)
 const [w,l]=xc?[2280,2180]:dress?[40,80]:[of.wide,of.long]
 let court:ReturnType<typeof courtSurface>|undefined
 let updateGround=(s:Float32Array)=>{},wild:ReturnType<typeof verge>
 const open=c.land?yield* wildLand(sc,c,performanceMode):undefined
 if(open){updateGround=open.step;wild=open.wild as ReturnType<typeof verge>}
 else if(xc){
  const tex=drySoil(false,performanceMode)
  updateGround=rollingField(sc,c,tex,performanceMode)
 }else if(dress||c.circuit?.sand){
  const tex=soil(true,false)
  if(performanceMode)tex.anisotropy=1
  court=courtSurface(sc,tex,performanceMode,!!c.circuit?.sand,dress||projected?undefined:irradiance,ring)
  updateGround=s=>court!.update(s[1],s[2],s[0])
  // The sheet of fine relief follows the lens, web/nature/arena-sand.ts.
  const floor=sc.getObjectByName('Competition surface') as T.Mesh,mat=floor.material as T.Material
  layFor(mat,c)
  if(!performanceMode)floor.onBeforeRender=(r,_s,lens)=>sandOf(mat)?.update(r,lens)
 }else{
 const response=canopyStrength(c.circuit?.site??0,c.night)
 const geo=new T.PlaneGeometry(w,l,Math.round(w*(performanceMode?2/3:1)),Math.round(l*(performanceMode?2/3:1)));geo.rotateX(-pi/2);geo.translate(0,0,l/2-of.z)
 let p=geo.getAttribute('position'),colors=[]
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i);p.setY(i,field(c,x,z))
  let brightness=.925+.012*sin(x*.43)*cos(z*.37)+r()*.020
  brightness*=1-.08*clip((1-inside(ring,x,z)+1.6)/2.6)
  const [red,green,blue]=grassLight(projected?1:irradiance(x,z),response)
  colors.push(brightness*red,brightness*green,brightness*blue)
 }
 if(ring.outline)trim(geo,ring,w,l)
 geo.computeVertexNormals();if(ring.outline)upright(geo);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let tex=soil(dress,xc);if(performanceMode)tex.anisotropy=1;tex.repeat.set(w/3.83,l/3.41)
 // A dense, dry bed of overlapping grass leaves reflects less of
 // the four lamp banks toward the observer than a smooth dielectric.
 // Keep the normal scan and grazing response in the lighting pass.
 const bed={map:tex,bumpMap:tex,bumpScale:.003,roughness:.94,vertexColors:true}
 const matte=grassBanks(c)
 const ground=mesh(sc,geo,performanceMode?new T.MeshLambertMaterial({map:tex,vertexColors:true}):
  matte?new T.MeshPhysicalMaterial({...bed,specularIntensity:.17}):new T.MeshStandardMaterial(bed))
 if(ground.material instanceof T.MeshLambertMaterial)grassShadow(ground.material)
 ground.name='Competition surface';ground.castShadow=false
 ground.userData.groundGrid=true
 }
 return {court,open,updateGround,wild}
}

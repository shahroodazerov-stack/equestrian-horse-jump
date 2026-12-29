// The part of pots.mjs that runs in the page: what one place has at its fences, in a row on sand or
// lawn under an open sky, without the ring around it.
import * as T from 'three'
import {renderer} from '../../web/render'
import {broadcast} from '../../web/broadcast'
import {photographed,lightVenue} from '../../web/daylit'
import {loadPlate,skyDome} from '../../web/photo-sky'
import {biomes} from '../../web/wild-lands'
import {landSun} from '../../web/wild'
import {trails} from '../../content/country'
import {stops} from '../../content/circuit'
import {loadsOf,setOut} from '../../web/arena/fence-plants'
import {loadCraft} from '../../web/arena/fences-craft'
import {loadGreens} from '../../web/arena/planters-leaves'
import type {Foot,Plant,Role} from '../../web/arena/fence-feet'
import type {Course,Gate} from '../../content/courses'
export type Ask={site:number,far:number,roles:Role[],up:number,aim:number,fov:number,gap:number,load:number,back:number,step:number}
const every:Role[]=['tall','bush','shrub','stems','mass','spill','low','filler','ball'],land='autumn'
export async function open(W:number,H:number,low:boolean,frames:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false)
 const picture=broadcast(r,!low,low,true),b=biomes[land],trail=trails.find(t=>t.land===land)!
 await Promise.all([loadPlate(b.plate),loadCraft(),loadGreens()])
 return async({site,far,roles,up,aim,fov,gap,load,back}:Ask)=>{
  const t0=performance.now(),list=roles.length?roles:every,own=loadsOf(site).length
  const sc=new T.Scene(),sun=landSun(land).normalize(),photo=photographed(trail)!,lamp=lightVenue(sc,trail,photo,low,!low)
  sc.fog=lamp.fog;sc.add(new T.Mesh(new T.SphereGeometry(1400,64,32),skyDome(photo.plate,sun,photo.rig)));lamp.sun.position.copy(sun).multiplyScalar(60)
  const floor=new T.Mesh(new T.PlaneGeometry(600,600).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:stops[site]?.sand?0xb9a98c:new T.Color(b.rich).multiplyScalar(.8)}));floor.receiveShadow=true;sc.add(floor)
  const a=Math.atan2(sun.x,sun.z)+(back?155:35)*Math.PI/180,camera=new T.PerspectiveCamera(fov,W/H,.05,1500),dir=new T.Vector3(Math.sin(a),0,Math.cos(a)),across=new T.Vector3(dir.z,0,-dir.x)
  // The gate's number says which of the loads of a place it is; which course the pots belong to asks only for the site.
  const g={k:1,num:load+own*8,part:0,x:0,v:0,d:[0,1]} as unknown as Gate
  const plants:Plant[]=list.map((role,i)=>{const at=across.clone().multiplyScalar((i-(list.length-1)/2)*gap);return {g,side:1,role,x:at.x,v:-at.z,yaw:a+.2*Math.sin(i*5),size:1.06,tone:(i*.37)%1,out:0,z:0}})
  const all=new T.Group();sc.add(all);setOut(all,{circuit:{site}} as unknown as Course,low,[{g,side:1,x:0,v:0,plants} satisfies Foot])
  camera.position.copy(dir).multiplyScalar(far).setY(up);camera.lookAt(0,aim,0);camera.updateMatrixWorld()
  lamp.distant.light.shadow.needsUpdate=true;r.info.autoReset=false;r.info.reset()
  for(let f=0;f<frames;f++)picture(sc,camera,{focus:far,aperture:.004,exposure:sc.userData.exposure,cut:f===0})
  const {calls,triangles}=r.info.render,png=canvas.toDataURL('image/png').split(',')[1]
  return {png,calls,triangles,ms:Math.round(performance.now()-t0)}
 }
}

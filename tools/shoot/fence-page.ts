// The part of fence.mjs that runs in the page: one whole fence of a place on sand or lawn under an
// open sky, without the ring around it.
import * as T from 'three'
import {renderer} from '../../web/render'
import {broadcast} from '../../web/broadcast'
import {photographed,lightVenue} from '../../web/daylit'
import {loadPlate,skyDome} from '../../web/photo-sky'
import {biomes} from '../../web/wild-lands'
import {landSun} from '../../web/wild'
import {trails} from '../../content/country'
import {stops} from '../../content/circuit'
import {wholeFence} from '../../web/arena/fences'
import {loadCraft} from '../../web/arena/fences-craft'
import {loadGreens} from '../../web/arena/planters-leaves'
export type Ask={site:number,far:number,up:number,aim:number,fov:number,look:number,wide:number,high:number,deep:number,turn:number,back:number}
const land='autumn'
export async function open(W:number,H:number,low:boolean,frames:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false)
 const picture=broadcast(r,!low,low,true),b=biomes[land],trail=trails.find(t=>t.land===land)!
 await Promise.all([loadPlate(b.plate),loadCraft(),loadGreens()])
 return async({site,far,up,aim,fov,look,wide,high,deep,turn,back}:Ask)=>{
  const t0=performance.now()
  const sc=new T.Scene(),sun=landSun(land).normalize(),photo=photographed(trail)!,lamp=lightVenue(sc,trail,photo,low,!low)
  sc.fog=lamp.fog;sc.add(new T.Mesh(new T.SphereGeometry(1400,64,32),skyDome(photo.plate,sun,photo.rig)));lamp.sun.position.copy(sun).multiplyScalar(60)
  const floor=new T.Mesh(new T.PlaneGeometry(600,600).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:stops[site]?.sand?0xb9a98c:new T.Color(b.rich).multiplyScalar(.8)}));floor.receiveShadow=true;sc.add(floor)
  const a=Math.atan2(sun.x,sun.z)+(back?155:35)*Math.PI/180,camera=new T.PerspectiveCamera(fov,W/H,.05,1500),dir=new T.Vector3(Math.sin(a),0,Math.cos(a))
  const all=new T.Group();sc.add(all);wholeFence(all,site,{w:wide,h:high,l:deep,num:1},low,look);all.rotation.y=a+turn*Math.PI/180
  camera.position.copy(dir).multiplyScalar(far).setY(up);camera.lookAt(0,aim,0);camera.updateMatrixWorld()
  lamp.distant.light.shadow.needsUpdate=true;r.info.autoReset=false;r.info.reset()
  for(let f=0;f<frames;f++)picture(sc,camera,{focus:far,aperture:.004,exposure:sc.userData.exposure,cut:f===0})
  const {calls,triangles}=r.info.render,png=canvas.toDataURL('image/png').split(',')[1]
  return {png,calls,triangles,ms:Math.round(performance.now()-t0)}
 }
}

// The part of nursery.mjs that runs in the page: one tree on a lawn, in the
// light of one of the landscapes, without the horse and the country around it.
import * as T from 'three'
import {renderer} from '../../web/render'
import {broadcast} from '../../web/broadcast'
import {photographed,lightVenue} from '../../web/daylit'
import {loadPlate,skyDome} from '../../web/photo-sky'
import {biomes} from '../../web/wild-lands'
import {landSun} from '../../web/wild'
import {forest,loadTrees,plantRegion,closeTrees} from '../../web/forest'
import {loadNear,nearSettled} from '../../web/near-trees'
import {trails} from '../../content/country'
import type {Plant} from '../../web/groves'
export type Ask={names:string[],far:number,light:'front'|'back'|'side',land:string,yaw:number,built:boolean,up:number,aim:number,fov:number,h?:number,gap:number}
export async function open(W:number,H:number,low:boolean,frames:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false)
 const picture=broadcast(r,!low,low,true),deg=Math.PI/180
 return async({names,far,light,land,yaw,built,up,aim,fov,h,gap}:Ask)=>{
  const t0=performance.now(),b=biomes[land],c=trails.find(t=>t.land===land)!
  await Promise.all([loadPlate(b.plate),loadTrees(names),loadNear(names)])
  const sc=new T.Scene(),sun=landSun(land).normalize(),photo=photographed(c)!,lamp=lightVenue(sc,c,photo,low,!low)
  sc.fog=lamp.fog;sc.add(new T.Mesh(new T.SphereGeometry(1400,64,32),skyDome(photo.plate,sun,photo.rig)));lamp.sun.position.copy(sun).multiplyScalar(60)
  const lawn=new T.Mesh(new T.PlaneGeometry(600,600).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:new T.Color(b.rich).multiplyScalar(.8)}));lawn.receiveShadow=true;sc.add(lawn)
  // Front: the sun stands behind the camera. Back: the tree stands before the sun.
  const a=Math.atan2(sun.x,sun.z)+(light==='front'?35:light==='side'?95:155)*deg,camera=new T.PerspectiveCamera(fov,W/H,.05,1500),dir=new T.Vector3(Math.sin(a),0,Math.cos(a)),across=new T.Vector3(dir.z,0,-dir.x)
  const wave=names.map((name,i)=>{
   const at=across.clone().multiplyScalar((i-(names.length-1)/2)*gap),size=h??[14,16.5,11][i%3]
   plantRegion('nursery'+i,{olive:[name],pine:[name],cypress:[name],scrub:[name],palm:[name]})
   const plan:Plant[]=[{kind:'pine',x:at.x,y:0,z:at.z,w:size*.44,h:size,yaw:yaw*deg+i*1.3,tint:1}];return forest(sc,plan,'nursery'+i,false,{name:'tree'+i})
  })
  camera.position.copy(dir).multiplyScalar(far).setY(up);camera.lookAt(0,aim,0);camera.updateMatrixWorld()
  const near=built&&!low;if(near){closeTrees(sc,camera,far+gap*names.length+40,26);await nearSettled();await new Promise(requestAnimationFrame)}
  lamp.distant.light.shadow.needsUpdate=true;r.info.autoReset=false;r.info.reset()
  for(let f=0;f<frames;f++){for(const w of wave)w(240+f);if(near)closeTrees(sc,camera,far+gap*names.length+40,26);picture(sc,camera,{focus:far,aperture:.004,exposure:sc.userData.exposure,cut:f===0})}
  const {calls,triangles}=r.info.render,png=canvas.toDataURL('image/png').split(',')[1];sc.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  return {png,calls,triangles,ms:Math.round(performance.now()-t0)}
 }
}

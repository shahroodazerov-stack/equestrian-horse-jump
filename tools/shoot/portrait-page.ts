// The part of portrait.mjs that runs in the page: one rider in a plain
// studio, with the skies, the lamps, the shadow map and the camera of the
// game. No horse and no venue.
import {faceComes} from '../../web/faces/kin'
import * as T from 'three'
import {renderer} from '../../web/render'
import {broadcast,tagSubject,subject} from '../../web/broadcast'
import {loadRider,rider} from '../../web/rider'
import {loadCloth} from '../../web/cloth'
import {loadHair} from '../../web/hair'
import {loadPlate,plateFor,plate,rigFor,skyProbe,diffuseProbe,shareDiffuse,skyDome} from '../../web/photo-sky'
import {shareSun} from '../../web/sun-shadow'
import {athensLight} from '../../web/athens-light'
import {riderOf} from '../../content/wardrobe'
import type {Course} from '../../content/courses'

const rad=Math.PI/180
// The turf of web/daylit.ts.
const LAWN:[number,number,number]=[.094,.106,.062]
// Sun: height above the horizon and bearing from the nose, positive to the
// rider's right. `site` picks the photographed sky.
const lights:Record<string,{site:number,evening?:boolean,sun:[number,number],night?:boolean,lawn?:boolean}>={
 low:{site:4,evening:true,sun:[16,62]},high:{site:0,sun:[52,38]},cloud:{site:3,sun:[44,60]},night:{site:0,night:true,sun:[21,49]},behind:{site:4,evening:true,sun:[13,142]},against:{site:4,evening:true,sun:[14,-62],lawn:true},lawn:{site:1,sun:[48,-70],lawn:true}}
// From the middle of the eyes in metres: camera, aim, field of view, aperture.
const views:Record<string,{eye:number[],at:number[],fov:number,open:number}>={
 front:{eye:[1.15,.0,.02],at:[0,-.035,0],fov:15.5,open:.006},
 quarter:{eye:[.86,.02,.76],at:[-.03,-.035,.0],fov:16.5,open:.006},
 other:{eye:[.86,.02,-.76],at:[-.03,-.035,.0],fov:16.5,open:.006},
 profile:{eye:[-.02,.0,1.15],at:[-.035,-.035,0],fov:16.5,open:.006},
 eye:{eye:[.225,.012,.105],at:[.0,-.002,.033],fov:15,open:.002},
 near:{eye:[.47,-.015,.17],at:[-.01,-.036,.004],fov:25,open:.002},
 nearother:{eye:[.47,-.015,-.17],at:[-.01,-.036,-.004],fov:25,open:.002},
 eyes:{eye:[.40,-.004,.02],at:[0,.0,.0],fov:16,open:.002},
 mouth:{eye:[.245,-.040,.075],at:[.012,-.068,.004],fov:16,open:.002},
 nose:{eye:[.245,-.010,.075],at:[.012,-.034,.004],fov:16,open:.002},
 // From above and beside, as the lens at his face has him when he looks down at the neck of his horse.
 temple:{eye:[-.02,.0,1.1],at:[-.085,-.02,.05],fov:9.5,open:.004},
 bow:{eye:[.62,.20,.72],at:[.01,-.045,.01],fov:12.5,open:.002},
 chest:{eye:[1.75,-.02,.0],at:[-.03,-.19,0],fov:17,open:.004},side:{eye:[1.25,.0,1.2],at:[-.05,-.19,0],fov:17,open:.004},
 // Hands: counted from the right one. From outside, from above as the rider sees it, from inside, from in front.
 hand:{eye:[.10,.10,.48],at:[.0,.0,0],fov:24,open:.002},handtop:{eye:[.13,.46,-.16],at:[.0,.0,0],fov:24,open:.002},handin:{eye:[.12,.08,-.48],at:[.0,.0,0],fov:24,open:.002},handfront:{eye:[.46,.08,.12],at:[.0,.0,0],fov:24,open:.002},
 rear:{eye:[-1.02,.17,.0],at:[-.09,.0,0],fov:19,open:.004},rearside:{eye:[-.80,.15,.72],at:[-.08,.0,0],fov:19,open:.004},tails:{eye:[-1.6,.25,1.2],at:[-.35,-.62,0],fov:32,open:.003},tailside:{eye:[-.35,-.1,2.3],at:[-.30,-.55,0],fov:28,open:.003},
 back:{eye:[-1.9,.05,.0],at:[-.10,-.30,0],fov:20,open:.004},backside:{eye:[-1.45,.05,1.3],at:[-.08,-.32,0],fov:21,open:.004},coat:{eye:[1.9,-.05,.9],at:[-.05,-.32,0],fov:23,open:.004},
 nape:{eye:[-.13,.0,.34],at:[-.095,-.03,.06],fov:26,open:.002}}
export async function open(W:number,H:number,which:number[]){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();shareDiffuse();shareSun()
 await Promise.all([loadCloth(),loadHair(),...which.map(loadRider)])
 const picture=broadcast(r,true),cam=new T.PerspectiveCamera(20,W/H,.02,60)
 let key='',world=new T.Scene(),person:ReturnType<typeof rider>|undefined
 const build=async(who:number,light:string,kit:Record<string,string>)=>{
  world=new T.Scene();const l=lights[light],el=l.sun[0]*rad,az=l.sun[1]*rad,axis=new T.Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az))
  const c={mode:0,g:[],night:!!l.night,circuit:{site:l.site,mount:0,sand:!l.lawn,...(l.evening?{hour:'evening'}:{})}} as unknown as Course
  if(!l.night)await loadPlate(plateFor(c))
  const lamp=(colour:T.ColorRepresentation,power:number,dir:T.Vector3,cast=false)=>{
   const d=new T.DirectionalLight(colour,power);d.position.copy(face).addScaledVector(dir,6);d.target.position.copy(face);world.add(d,d.target)
   if(cast){
    // As many millimetres to a texel as the map that follows the horse.
    d.castShadow=true;d.shadow.mapSize.setScalar(256);Object.assign(d.shadow.camera,{left:-1.17,right:1.17,top:1.17,bottom:-1.17,near:.5,far:12});d.shadow.normalBias=.012;d.shadow.bias=-.00019
   }
  }
  const like=Number(kit.like??0);while(faceComes(who,like))await new Promise(f=>setTimeout(f,20))
  person=rider(who,Number(kit.mode??0),kit.low==='1',{...riderOf(undefined,who),...kit,like} as never);const face=new T.Vector3(...person.fit.face)
  world.userData.face=face
  if(l.night){
   const env=athensLight(true);world.environment=env;world.add(diffuseProbe(env,1))
   for(const s of [[1,1],[1,-1],[-1,1],[-1,-1]])lamp(0xe6f1ff,s[0]*s[1]>0&&s[0]>0?2.42:.9,new T.Vector3(50*s[0],19.3,57*s[1]).normalize(),s[0]>0&&s[1]>0)
   world.userData.exposure=1.7;world.userData.ambient=.3;world.background=new T.Color(.006,.008,.014)
  }else{
   const rig=rigFor(c),p=plate(c,axis)!,total=rig.sun*axis.y+rig.sky,floor:[number,number,number]=l.lawn?LAWN:[.40,.325,.235],env=skyProbe(p,rig,axis,{ground:floor,total,stands:()=>.10})
   world.environment=env;world.add(diffuseProbe(env,1));lamp(new T.Color(...rig.tint),rig.sun,axis,true)
   world.userData.exposure=rig.exposure;world.userData.ambient=rig.sky/Math.PI
   const dome=new T.Mesh(new T.SphereGeometry(40,48,24),skyDome(p,axis,rig));dome.frustumCulled=false;world.add(dome)
   const ground=new T.Mesh(new T.CircleGeometry(38,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(...floor).multiplyScalar(total/Math.PI)}));ground.position.y=-1.4;world.add(ground)
  }
  subject(person.root);world.add(person.root)
 }
 return async(who:number,light:string,view:string,o:{gaze:number,raise:number,close:number,frames:number,nod?:number,grip?:number,flat?:number,kit:Record<string,string>,feel?:Record<string,number>})=>{
  const next=[who,light,JSON.stringify(o.kit)].join(),t0=performance.now()
  if(next!==key){await build(who,light,o.kit);key=next}
  person!.feel(o.feel??{});person!.look(new T.Matrix4(),o)
  // The whole person leans round the middle of the eyes.
  {const {root}=person!,at=world.userData.face as T.Vector3;root.rotation.z=-(o.nod??0);root.position.copy(at).sub(at.clone().applyEuler(root.rotation))}
  for(const j of [0,1]){person!.grip(j,o.grip??.5);person!.spread(j,o.flat??0)}
  const v=views[view],face=view.startsWith('hand')?new T.Vector3(...person!.fit.gripR).add(new T.Vector3(.01,.012,0)):world.userData.face as T.Vector3,to=new T.Vector3(...v.at).add(face)
  cam.fov=v.fov;cam.position.set(v.eye[0],v.eye[1],v.eye[2]).add(face);cam.lookAt(to);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  world.updateMatrixWorld()
  for(let f=0;f<o.frames;f++)picture(world,cam,{focus:cam.position.distanceTo(to)-.02,aperture:v.open,pair:person!.root,cut:f===0} as never)
  return {png:canvas.toDataURL('image/png').split(',')[1],ms:Math.round(performance.now()-t0)}
 }
}

// The part of cast-portrait.mjs that runs in the page: one person of the story (tomek,
// hanneke, philippa) in daylight, in the shade or in a hall, with the skies, the lamps and
// the lens of the game. What stands behind is out of focus: with `plate` a real stop of the game,
// photographed there and kept in plates/, without it a ring, a yard or a white tent made of boxes.
import {fetchGivers} from '../../web/people/givers'
import {rig,steps,type Rig} from '../../web/people/cast-rig'
import * as T from 'three'
import {picturesFor} from '../../web/view/textures'
import {renderer} from '../../web/render'
import {broadcast,tagSubject} from '../../web/broadcast'
import {loadPlate,plateFor,plate,rigFor,skyProbe,diffuseProbe,skyDome} from '../../web/photo-sky'
import {athensLight} from '../../web/athens-light'
import {schooling,type Course} from '../../content/courses'
import {figures,loadCrowdFigures} from './cast-studio'
import {feel,told} from '../../web/people/crowd-mood'
import {present,type Feel,type Star} from '../../web/people/cast'
import {moodsOfFace} from '../../web/people/cast-pack'
import {strands} from './cast-strands'
import type {Guest} from '../../web/people/crowd-parties'
import type {Body} from '../../web/people/cast-body'

const rad=Math.PI/180
// Sun: height and bearing from the nose, positive to the person's right.
const skies:Record<string,{site:number,evening?:boolean,sun:[number,number],night?:boolean,share?:number,fill?:number}>={
 // For portraits: one large light from the side and little from all round, or no face has a side in shade.
 soft:{site:3,sun:[34,60],share:.75,fill:.42},gold:{site:4,evening:true,sun:[17,64],share:.9,fill:.55},
 sun:{site:0,sun:[46,42]},left:{site:0,sun:[38,-58]},low:{site:4,evening:true,sun:[17,64]},side:{site:3,sun:[34,72]},back:{site:0,sun:[30,-142]},shade:{site:3,sun:[44,60],share:.06},hall:{site:0,night:true,sun:[21,49]}}
export type Shot={who:Star|'madame'|'president'|'steward'|'groom',sky:string,back:string,// where the lens stands: bearing from the nose in degrees, height over the eyes, metres, field of view; where the eyes are in the picture
 lens:[number,number,number,number],aim?:[number,number],look?:Feel|'none',face?:Partial<Record<(typeof moodsOfFace)[number],number>>,
 turn?:number,nod?:number,// the head to the side and up, in degrees, over the pose
 gaze?:'lens'|[number,number,number],// what the eyes are on: the lens, or a point ahead, up and to the right of the head
 plate?:{file:string,x:number,y?:number,h?:number,power?:number},// the middle of the part of it that is seen, its height, and how bright it is
 expose?:number,// how much light the picture gets, 1 as in the game
 key?:[number,number],// where the light stands: height, and bearing from the nose
 t?:number,open?:number,low?:boolean,pose?:string}
function behind(kind:string,world:T.Scene,yaw:number,noise=(i:number)=>{const x=Math.sin(i*91.7)*437.5;return x-Math.floor(x)}){
 const at=new T.Group();at.rotation.y=yaw;world.add(at)
 const put=(w:number,h:number,d:number,x:number,y:number,z:number,c:number,r=.9)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:r}));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;at.add(m);return m}
 // z runs away from the lens.
 const ground=(c:number)=>{const m=new T.Mesh(new T.CircleGeometry(60,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:c,roughness:1}));m.receiveShadow=true;world.add(m)}
 const trees=(z:number,h:number,c:number)=>{for(let i=0;i<46;i++){const s=h*(.6+.7*noise(i)),m=new T.Mesh(new T.IcosahedronGeometry(s*.5,1),new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(.6+.8*noise(i+50)),roughness:1}));m.position.set(-34+i*1.5+noise(i+9),s*.42+noise(i+3),z+4*noise(i+20));at.add(m)}}
 if(kind==='ring'){
  ground(0xb39c74);trees(34,7,0x2f4322)
  for(const y of [.4,.8,1.2])put(60,.13,.06,0,y,22,0xe9e6dc);for(let i=0;i<21;i++)put(.11,1.35,.11,-30+i*3,0,22,0xe9e6dc)
  for(const [x,z,c] of [[-3.2,11,0x9c2b22],[3.6,14,0x23456f],[-8,17,0xc79a2c]] as const){for(const s of [-1.9,1.9])put(.5,1.7,.12,x+s,0,z,0xe7e3d8);for(let k=0;k<4;k++)for(let j=0;j<6;j++)put(.58,.1,.1,x-1.5+j*.6,.32+k*.33,z,j%2?0xe9e6de:c)}
  for(let i=0;i<9;i++)put(4.6,1.0,.08,-20+i*5,0,24,[0x1f3d5c,0xe8e4d8,0x2c5a43][i%3])
 }else if(kind==='yard'){
  ground(0x8d8270);put(26,3.1,.3,0,0,9,0x6b4a34);for(let i=0;i<7;i++){put(1.3,1.25,.12,-9+i*3,0,8.8,0x2e4a3a);put(1.3,1.05,.1,-9+i*3,1.3,8.9,0x120f0d);put(.16,3.1,.16,-10.5+i*3,0,8.75,0xcfc7b4)}
  put(26,.22,3,0,3.1,8,0x55524c);put(26,1.6,.3,0,3.3,9.6,0x7b3d2a);trees(16,8,0x32481f);put(.5,.45,.5,2.6,0,7.6,0x2a5f8a);put(1.2,.9,.7,-3.4,0,7.7,0xb79a55)
 }else if(kind==='tent'){
  ground(0x5d7038);trees(30,8,0x33491f);put(7,2.3,4,-5,0,15,0xe9e7df);const roof=new T.Mesh(new T.ConeGeometry(5.6,2.2,4),new T.MeshStandardMaterial({color:0xf1efe8,roughness:.8}));roof.position.set(-5,3.4,15);roof.rotation.y=Math.PI/4;at.add(roof)
  put(6,2.2,4,6.5,0,19,0xe4e1d6);for(let i=0;i<30;i++)put(.8,.9+.3*noise(i),.7,-15+i,0,11.5,0x2c4320);for(let i=0;i<10;i++){const c=[0x26344d,0x7a2d28,0xc9c2b2,0x3a3a3a,0x8b7650][i%5];put(.42,.72,.26,-7+i*1.7+noise(i),.85,13+noise(i+7),c);put(.2,.24,.2,-7+i*1.7+noise(i),1.62,13+noise(i+7),0xb88a6e);put(.34,.85,.24,-7+i*1.7+noise(i),0,13+noise(i+7),0x2b2d33)}
 }else if(kind==='hall'){ground(0xa78d66);for(let i=0;i<9;i++)put(4.6,1.0,.08,-20+i*5,0,24,[0x1f3d5c,0xe8e4d8,0x7c2430][i%3]);put(70,7,.4,0,1.2,30,0x14161c)}
 else ground(0x9c8c70)
}
const plates=new Map<string,T.Texture>()
export async function open(W:number,H:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);picturesFor(r);tagSubject();await loadCrowdFigures()
 const picture=broadcast(r,true),cam=new T.PerspectiveCamera(20,W/H,.05,200)
 let key='',back:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>|undefined,world=new T.Scene(),made:ReturnType<typeof figures>,soul=feel(schooling),sun:T.DirectionalLight|undefined,comb:Awaited<ReturnType<typeof strands>>,from=new T.Vector3(0,1,0)
 const yaw=.4,guest=(who:Star)=>({x:0,y:0,z:0,yaw,size:1,phase:.31,shade:1,sheet:'standing',cloth:0,mirror:false,tilt:0,packed:0,sky:1,job:who,figure:who}) as unknown as Guest
 // Those who hand over the prize and the groom of the lane stand on their own legs, see web/people/cast-rig.ts.
 const own=['madame','president','steward','groom'],turn=Math.atan2(-Math.cos(yaw),Math.sin(yaw)),here=()=>({x:0,z:0,turn});let stood:Rig|undefined
 const build=async(q:Shot)=>{
  world=new T.Scene();const l=skies[q.sky],fill=l.fill??1,[high,round]=q.key??l.sun,el=high*rad,az=yaw-round*rad,axis=new T.Vector3(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az))
  const c={mode:0,g:[],night:!!l.night,circuit:{site:l.site,mount:0,sand:true,...(l.evening?{hour:'evening'}:{})}} as unknown as Course
  if(!l.night)await loadPlate(plateFor(c))
  const lamp=(colour:T.ColorRepresentation,power:number,dir:T.Vector3,cast=false)=>{const d=new T.DirectionalLight(colour,power);d.position.set(0,1.45,0).addScaledVector(dir,14);d.target.position.set(0,1.45,0);world.add(d,d.target);if(cast){d.castShadow=true;d.shadow.mapSize.setScalar(1024);Object.assign(d.shadow.camera,{left:-1.2,right:1.2,top:1.2,bottom:-1.2,near:.5,far:30});d.shadow.normalBias=.006;d.shadow.bias=-.0004;d.shadow.radius=2.5}sun??=d;return d}
  sun=undefined
  if(l.night){
   const env=athensLight(true);world.environment=env;world.add(diffuseProbe(env,1));for(const s of [[1,1],[1,-1],[-1,1],[-1,-1]])lamp(0xe6f1ff,s[0]*s[1]>0&&s[0]>0?2.42:.9,new T.Vector3(50*s[0],19.3,57*s[1]).normalize(),s[0]>0&&s[1]>0)
   world.userData.exposure=1.7;world.userData.ambient=.3;world.background=new T.Color(.006,.008,.014)
  }else{
   const rig=rigFor(c),p=plate(c,axis)!,total=rig.sun*axis.y+rig.sky,env=skyProbe(p,rig,axis,{ground:[.40,.325,.235],total,stands:()=>.10});world.environment=env;world.environmentIntensity=fill;world.add(diffuseProbe(env,fill));lamp(new T.Color(...rig.tint),rig.sun*(l.share??1),axis,true)
   world.userData.exposure=rig.exposure*(l.share?1.5:1);world.userData.ambient=rig.sky/Math.PI*fill;const dome=new T.Mesh(new T.SphereGeometry(110,48,24),skyDome(p,axis,rig));dome.frustumCulled=false;world.add(dome)
  }
  if(!q.plate)behind(q.back,world,yaw+Math.PI-q.lens[0]*rad)
  back=undefined;if(q.plate){let t=plates.get(q.plate.file);if(!t){t=await new T.TextureLoader().loadAsync('/tools/shoot/plates/'+q.plate.file+'.webp');t.colorSpace=T.SRGBColorSpace;plates.set(q.plate.file,t)}back=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t.clone(),fog:false}));back.frustumCulled=false;world.add(back)}
  stood=undefined;if(own.includes(q.who)){await fetchGivers();stood=rig(world,{who:q.who,ball:.14,beat:.31},!!q.low);from=axis;return}
  made=figures(world,guest(q.who as Star),!!q.low);from=axis;comb=q.low?undefined:await strands(q.who as Star,made!.mesh.userData.stars[0] as Body,world)
 }
 return async(q:Shot,frames=5)=>{
  const next=[q.who,q.sky,q.key,q.back,q.lens[0],q.low,q.plate?.file].join();if(next!==key){await build(q);key=next}
  if(stood){
   const [bear,up,far,fov]=q.lens,a=yaw-bear*rad,to=new T.Vector3(),pose=()=>stood!.pose(q.t??5,{path:here,steps:steps(here,-1,60),looks:[[-9,1,()=>to]],face:f=>moodsOfFace.forEach((k,i)=>{f[i]=q.face?.[k]??0})},{x:0,z:0,turn:0},far)
   pose();const eye=stood.eye.clone();cam.position.set(eye.x+Math.sin(a)*far,eye.y+up,eye.z+Math.cos(a)*far);to.copy(q.gaze&&q.gaze!=='lens'?new T.Vector3(eye.x+3*Math.sin(yaw),eye.y,eye.z+3*Math.cos(yaw)):cam.position);pose()
   cam.fov=fov;const tall=2*far*Math.tan(fov/2*rad);cam.up.set(0,1,0);cam.lookAt(eye.x,eye.y+(q.aim?.[1]??-.10)*tall,eye.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();world.userData.lit??=world.userData.exposure;world.userData.exposure=world.userData.lit*(q.expose??1)
   world.updateMatrixWorld();for(let i=0;i<frames;i++)picture(world,cam,{focus:far-.03,aperture:q.open??.006,cut:i===0} as never)
   return {png:canvas.toDataURL('image/png').split(',')[1],eye:eye.toArray().map(v=>+v.toFixed(3))}
  }
  const s=new Float32Array(200);s[0]=120*(q.t??50);s[19]=-1;s[4]=0;const side=(q.turn??0)*rad;s[1]=90*Math.sin(yaw-side);s[2]=-90*Math.cos(yaw-side);told.of=()=>({events:[],version:22,at:()=>[0,0]});present({[q.who]:q.look==='none'?'rest':q.look??'rest'})
  const m=soul.read(s,Infinity);m.eyes=[100*Math.sin(yaw-side),100*Math.cos(yaw-side)] as never;made!.feel(s,m)
  const body=made!.mesh.userData.stars[0] as Body
  cam.position.set(0,1.6,3);cam.lookAt(0,1.4,0);cam.updateMatrixWorld();made!.settle(cam,r)
  const [bear,up,far,fov]=q.lens,h=made!.head(),a=yaw-bear*rad,eye=new T.Vector3(h.x,h.y,h.z)
  // The eyes look a little beside the lens, or exactly at it.
  cam.position.set(eye.x+Math.sin(a)*far,eye.y+up,eye.z+Math.cos(a)*far);cam.fov=fov;const tall=2*far*Math.tan(fov/2*rad),aim=q.aim??[0,-.10];cam.up.set(0,1,0);cam.lookAt(eye.x,eye.y,eye.z);const right=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion);cam.lookAt(eye.x+right.x*aim[0]*tall,eye.y+aim[1]*tall,eye.z+right.z*aim[0]*tall);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  world.userData.lit??=world.userData.exposure;world.userData.exposure=world.userData.lit*(q.expose??1)
  if(back&&q.plate){const far_=60,tall_=2*far_*Math.tan(fov/2*rad)*1.04,h_=q.plate.h??.56,map=back.material.map!,w_=h_*(W/H)/(map.image.width/map.image.height);back.position.copy(cam.position).add(new T.Vector3(0,0,-far_).applyQuaternion(cam.quaternion));back.quaternion.copy(cam.quaternion);back.scale.set(tall_*W/H,tall_,1);map.repeat.set(w_,h_);map.offset.set(q.plate.x-w_/2,1-(q.plate.y??.54)-h_/2);map.needsUpdate=true;back.material.color.setScalar((q.plate.power??.9)/(q.expose??1))}
  if(q.face){const keep=[...body.face];moodsOfFace.forEach((k,i)=>{keep[i]=q.face![k]??(q.look==='none'?0:keep[i])});made!.hold(keep)}else made!.hold(undefined)
  const g=q.gaze??'lens',f=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),to=g==='lens'?cam.position:new T.Vector3(eye.x+f.x*g[0]-f.z*g[2],eye.y+g[1],eye.z+f.z*g[0]+f.x*g[2]);made!.look(to.x,to.y,to.z)
  comb?.(from);world.updateMatrixWorld();for(let i=0;i<frames;i++)picture(world,cam,{focus:cam.position.distanceTo(eye)-.03,aperture:q.open??.02,cut:i===0} as never)
  return {png:canvas.toDataURL('image/png').split(',')[1],triangles:body.cost.triangles,eye:eye.toArray().map(v=>+v.toFixed(3)),face:[...body.face].map(v=>+v.toFixed(2))}
 }
}

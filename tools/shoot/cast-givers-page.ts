// The part of cast-givers.mjs that runs in the page: the people of the prize-giving (web/people/givers.ts) at any second of
// their work, without the round before it and without the ring, in the light of the game and seen from as near as one likes.
// The horse is there as a grey shape at most, because what is looked at here are hands, hair and cloth.
import * as T from 'three'
import {picturesFor} from '../../web/view/textures'
import {renderer} from '../../web/render'
import {broadcast,tagSubject} from '../../web/broadcast'
import {loadPlate,plateFor,plate,rigFor,skyProbe,diffuseProbe,shareDiffuse,skyDome} from '../../web/photo-sky'
import {shareSun} from '../../web/sun-shadow'
import {athensLight} from '../../web/athens-light'
import {fetchGivers,givers,score} from '../../web/people/givers'
import {calm} from '../../web/horse/reactions'
import type {Course} from '../../content/courses'
const rad=Math.PI/180
// Sun: height, and bearing from the nose of the horse, positive to its right.
const lights:Record<string,{site:number,evening?:boolean,sun:[number,number],night?:boolean,share?:number}>={
 sun:{site:0,sun:[42,-86]},low:{site:4,evening:true,sun:[17,-100]},front:{site:0,sun:[38,-20]},back:{site:0,sun:[28,150]},side:{site:3,sun:[34,-120]},cloud:{site:3,sun:[44,-60],share:.12},hall:{site:0,night:true,sun:[21,49]}}
// `t` the seconds of the ceremony (the picture of the rider begins at 4.9), `on` what the lens looks at: hand0, hand1, wrist, eye, chest,
// shoulder0, shoulder1, elbow1, of `who` 0 to 2. `from` is bearing, height in degrees and metres from there.
export type Shot={who:number,t:number,on?:string,from:[number,number,number],fov:number,light?:string,at?:[number,number],away?:boolean,place?:number,expose?:number}
export async function open(W:number,H:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);picturesFor(r);tagSubject();shareDiffuse();shareSun();await fetchGivers()
 const picture=broadcast(r,true),cam=new T.PerspectiveCamera(20,W/H,.05,300);let key='',world=new T.Scene(),them:ReturnType<typeof givers>
 const build=async(q:Shot)=>{
  world=new T.Scene();const l=lights[q.light??'sun'],el=l.sun[0]*rad,az=l.sun[1]*rad,axis=new T.Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),mount=0
  const c={mode:0,g:[],night:!!l.night,circuit:{site:l.site,mount,sand:true,...(l.evening?{hour:'evening'}:{})}} as unknown as Course
  const lamp=(colour:T.ColorRepresentation,power:number,dir:T.Vector3,cast=false)=>{const d=new T.DirectionalLight(colour,power);d.target.position.set(.6,1.1,-.3);d.position.copy(d.target.position).addScaledVector(dir,14);world.add(d,d.target)
   if(cast){d.castShadow=true;d.shadow.mapSize.setScalar(2048);Object.assign(d.shadow.camera,{left:-2.6,right:2.6,top:2.2,bottom:-2.2,near:.5,far:30});d.shadow.normalBias=.012;d.shadow.bias=-.00019}}
  let glow=1
  if(l.night){
   const env=athensLight(true);world.environment=env;world.add(diffuseProbe(env,1));for(const k of [[1,1],[1,-1],[-1,1],[-1,-1]])lamp(0xe6f1ff,k[0]*k[1]<0&&k[0]>0?2.42:.9,new T.Vector3(50*k[0],19.3,57*k[1]).normalize(),k[0]>0&&k[1]<0)
   world.userData.exposure=1.7;world.userData.ambient=.3;world.background=new T.Color(.006,.008,.014)
  }else{
   await loadPlate(plateFor(c));const rig=rigFor(c),p=plate(c,axis)!,total=rig.sun*axis.y+rig.sky,env=skyProbe(p,rig,axis,{ground:[.40,.325,.235],total,stands:()=>.10})
   world.environment=env;world.add(diffuseProbe(env,1));lamp(new T.Color(...rig.tint),rig.sun*(l.share??1),axis,true);world.userData.exposure=rig.exposure*(l.share?1.35:1);world.userData.ambient=rig.sky/Math.PI;glow=total
   const dome=new T.Mesh(new T.SphereGeometry(120,48,24),skyDome(p,axis,rig));dome.frustumCulled=false;world.add(dome)
  }
  const noise=document.createElement('canvas');noise.width=noise.height=512;const g=noise.getContext('2d')!,img=g.createImageData(512,512);let n=7;for(let i=0;i<512*512;i++){n=Math.imul(n,1664525)+1013904223|0;const v=205+((n>>>16)%51);img.data.set([v,v,v,255],4*i)}g.putImageData(img,0,0)
  const grain=new T.CanvasTexture(noise);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.setScalar(26);grain.anisotropy=8
  const sand=new T.Mesh(new T.CircleGeometry(60,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:new T.Color(.43,.355,.26),roughness:1,map:grain}));sand.receiveShadow=true;world.add(sand)
  void glow
  const poll=new T.Bone();poll.name='Poll';poll.position.set(-.110,-.008,.027);poll.rotation.set(0,0,-.12);const ribbon=new T.Object3D();ribbon.position.set(1.176,1.983,-.125);ribbon.rotation.set(0,Math.PI-.15,0);poll.add(ribbon);ribbon.updateMatrix();poll.updateMatrixWorld()
  them=givers(world,{actor:{horse:{skeleton:new T.Skeleton([poll]),updateWorldMatrix(){}} as unknown as T.SkinnedMesh,way:{mood:calm} as never},rosette:ribbon,times:{you:4.9,next:7.7,end:20},place:q.place??1});them.show(true)
 }
 return async(q:Shot,frames=5)=>{
  const next=[q.light,q.place].join();if(next!==key){await build(q);key=next}
  const at={x:0,z:0,turn:0},face=new T.Vector3(-.05,2.45,0),g=them,me=g.people[q.who];cam.position.set(3.4,1.6,-2.6);g.pose(q.t,at,cam.position,face)
  const [part,j]=[(q.on??'eye').replace(/\d/,''),+((q.on??'').match(/\d/)?.[0]??1)],D=me.stage,bone=(b:number)=>me.out(new T.Vector3(D[b*4],D[b*4+1],D[b*4+2])),c=part==='hand'?me.hands[j].clone():part==='wrist'?me.wrists[j].clone():part==='elbow'?me.elbows[j].clone():part==='shoulder'?bone(j?59:58).lerp(me.elbows[j],.0):part==='chest'?bone(62).add(new T.Vector3(0,-.42,0)):me.eye.clone()
  if(part==='shoulder')c.copy(bone([58,60][j]))
  // The bearing is that of the person: 0 is in front, 90 on the right.
  const a=me.root.turn-q.from[0]*rad,e=q.from[1]*rad,far=q.from[2];cam.position.set(c.x+Math.cos(a)*Math.cos(e)*far,c.y+Math.sin(e)*far,c.z-Math.sin(a)*Math.cos(e)*far);cam.fov=q.fov;cam.up.set(0,1,0);cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(!q.away)g.pose(q.t,at,cam.position,face)
  world.userData.lit??=world.userData.exposure;world.userData.exposure=world.userData.lit*(q.expose??1)
  world.updateMatrixWorld();for(let i=0;i<frames;i++)picture(world,cam,{focus:far-.02,aperture:.004,cut:i===0} as never)
  return {png:canvas.toDataURL('image/png').split(',')[1],score:score({you:4.9,next:7.7})}
 }
}

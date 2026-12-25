// The part of afoot.mjs that runs in the page: a rider who has got down and stands beside the
// horse, with the light, the lens and the shadow of the game on plain sand. What stands behind is a
// picture of a real stop of the game out of focus (plates/), or nothing but the sky.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {broadcast,tagSubject,subject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {separate} from '../../web/mesh'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {loadRider,loadRiders} from '../../web/rider'
import {pair} from '../../web/pair'
import {afoot,looks,type Look} from '../../web/people/afoot'
import {kitOf} from '../../web/people/ride-rivals'
import {riderOf} from '../../content/wardrobe'
import {lookOf} from '../../web/wardrobe'
import {loadPlate,plateFor,plate,rigFor,skyProbe,diffuseProbe,shareDiffuse,skyDome} from '../../web/photo-sky'
import {shareSun} from '../../web/sun-shadow'
import {athensLight} from '../../web/athens-light'
import {stateSize} from '../../content/ride-events'
import type {Course} from '../../content/courses'
const rad=Math.PI/180
// Sun: height, and bearing from the nose of the horse, positive to its right.
// fill: how much of the light from all round is left. In the open it is so strong that no face has a side in shade.
const lights:Record<string,{site:number,evening?:boolean,sun:[number,number],night?:boolean,share?:number,fill?:number}>={
 sun:{site:0,sun:[42,-86]},low:{site:4,evening:true,sun:[17,-100]},front:{site:0,sun:[38,-20]},back:{site:0,sun:[28,150]},side:{site:3,sun:[34,-120]},cloud:{site:3,sun:[44,-60],share:.12},hall:{site:0,night:true,sun:[21,49]},
 // For portraits: one large light from the side, as a photographer would wait for it.
 soft:{site:3,sun:[34,-60],share:.75,fill:.42},gold:{site:4,evening:true,sun:[17,-100],share:.9,fill:.55},roof:{site:0,night:true,sun:[38,-50],fill:.25}}
export type Shot={who:number,look:Look,t:number,light?:string,mount?:number,coat?:string,
 eye?:number[],to?:number[],fov?:number, // in the frame of the horse; without it the good shot of the report
 head?:number[], // or a portrait: bearing from the way she is turned in degrees, height over the eyes, metres, field of view, and where the eyes are in the picture
 pick?:[number,number],hide?:string,free?:boolean,plate?:{file:string,x:number,y?:number,h?:number,power?:number},away?:boolean,// away: she does not look into the lens
 key?:[number,number],// where the light of a portrait stands, as in lights
 says?:number,open?:number,expose?:number,feel?:Record<string,number>,bare?:boolean,alone?:boolean}
// Four metres from her, at the height of her eyes, a long lens: from her knees to the ears of the horse.
export const good={eye:[4.05,1.55,-3.35],to:[1.02,1.42,-.36],fov:21}
export async function open(W:number,H:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();shareDiffuse();shareSun()
 const [{scene:model}]=await Promise.all([new GLTFLoader().loadAsync('./horse/body.glb').then(withLite),loadHide(),loadTack(),loadHair(),loadCloth(),loadRiders()])
 const picture=broadcast(r,true),cam=new T.PerspectiveCamera(20,W/H,.05,300),plates=new Map<string,T.Texture>(),s=new Float32Array(stateSize)
 let key='',world=new T.Scene(),actor:ReturnType<typeof pair>,back:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>|undefined
 // A horse that stands square, its nose along X.
 s[19]=-1;s[43]=.8;s[3]=Math.PI/2;s[11]=1;[[-.71,-1],[.699,-1],[-.71,1],[.699,1]].forEach(([x,side],i)=>s.set([x,0,.167*side,0],48+4*i))
 const build=async(q:Shot)=>{
  world=new T.Scene();const l=lights[q.light??'sun'],fill=l.fill??1,[high,round]=q.key??l.sun,el=high*rad,az=round*rad,axis=new T.Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),mount=q.mount??0
  const c={mode:0,g:[],night:!!l.night,circuit:{site:l.site,mount,sand:true,...(l.evening?{hour:'evening'}:{})}} as unknown as Course
  const lamp=(colour:T.ColorRepresentation,power:number,dir:T.Vector3,cast=false)=>{const d=new T.DirectionalLight(colour,power);d.target.position.set(.6,1.1,-.3);d.position.copy(d.target.position).addScaledVector(dir,14);world.add(d,d.target)
   if(cast){d.castShadow=true;d.shadow.mapSize.setScalar(2048);Object.assign(d.shadow.camera,{left:-2.6,right:2.6,top:2.2,bottom:-2.2,near:.5,far:30});d.shadow.normalBias=.012;d.shadow.bias=-.00019}}
  let glow=1
  if(l.night){
   const env=athensLight(true);world.environment=env;world.environmentIntensity=fill;world.add(diffuseProbe(env,fill));
   if(l.fill){lamp(0xfff1e0,3.1,axis,true);for(const k of [1,-1])lamp(0xe4ebff,.42,new T.Vector3(-Math.cos(az+k*.5)*.86,.5,-Math.sin(az+k*.5)*.86).normalize())}
   else for(const k of [[1,1],[1,-1],[-1,1],[-1,-1]])lamp(0xe6f1ff,k[0]*k[1]<0&&k[0]>0?2.42:.9,new T.Vector3(50*k[0],19.3,57*k[1]).normalize(),k[0]>0&&k[1]<0)
   world.userData.exposure=1.7;world.userData.ambient=.3*fill;world.background=new T.Color(.006,.008,.014)
  }else{
   await loadPlate(plateFor(c));const rig=rigFor(c),p=plate(c,axis)!,total=rig.sun*axis.y+rig.sky,env=skyProbe(p,rig,axis,{ground:[.40,.325,.235],total,stands:()=>.10})
   world.environment=env;world.environmentIntensity=fill;world.add(diffuseProbe(env,fill));lamp(new T.Color(...rig.tint),rig.sun*(l.share??1),axis,true);world.userData.exposure=rig.exposure*(l.share?1.35:1);world.userData.ambient=rig.sky/Math.PI*fill;glow=total
   const dome=new T.Mesh(new T.SphereGeometry(120,48,24),skyDome(p,axis,rig));dome.frustumCulled=false;world.add(dome)
  }
  const noise=document.createElement('canvas');noise.width=noise.height=512;const g=noise.getContext('2d')!,img=g.createImageData(512,512);let n=7;for(let i=0;i<512*512;i++){n=Math.imul(n,1664525)+1013904223|0;const v=205+((n>>>16)%51);img.data.set([v,v,v,255],4*i)}g.putImageData(img,0,0)
  const grain=new T.CanvasTexture(noise);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.setScalar(26);grain.anisotropy=8
  const sand=new T.Mesh(new T.CircleGeometry(60,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:new T.Color(.43,.355,.26),roughness:1,map:grain}));sand.receiveShadow=true;world.add(sand)
  const own=lookOf(mount),kit=kitOf(q.who)??riderOf(undefined,q.who)
  actor=pair(model,mount,0,false,undefined,false,{...own,horse:{...own.horse,...(q.coat?{coat:q.coat}:{}),mane:'plaited'},rider:kit,who:q.who} as never)
  separate(actor.root);subject(actor.root);world.add(actor.root);void glow
  back=undefined;if(q.plate){let t=plates.get(q.plate.file);if(!t){t=await new T.TextureLoader().loadAsync('/tools/shoot/plates/'+q.plate.file+'.webp');t.colorSpace=T.SRGBColorSpace;plates.set(q.plate.file,t)}back=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t.clone(),fog:false}));back.frustumCulled=false;world.add(back)}
 }
 return async(q:Shot,frames=5)=>{
  if(q.who>2)await loadRider(q.who)
  const next=[q.who,q.light,q.key,q.mount,q.coat,q.plate?.file].join();if(next!==key){await build(q);key=next}
  const set=()=>{afoot(actor,q.look,q.t,{free:q.free,you:q.away?undefined:cam.position.clone(),says:q.says===undefined?undefined:{from:q.t-q.says,seconds:3}});s[0]=Math.round(q.t*120)+1200;actor.pose(s,s[0]/120);if(q.feel)actor.person.feel(q.feel);actor.root.updateMatrixWorld(true)}
  set();const v={...good,...q},eye=new T.Vector3(...actor.person.fit.face)
  if(q.head){
   // From the eyes: the head as it stands now, the lens beside it.
   const bone=actor.person.skeleton.bones[4];eye.applyMatrix4(bone.matrixWorld);const [bear,up,far,fov,ax=0,ay=-.10]=q.head,a=actor.torso.rotation.y;void a
   const f=new T.Vector3(1,0,0).applyQuaternion(actor.torso.quaternion),turn=Math.atan2(-f.z,f.x)-bear*rad;cam.position.set(eye.x+Math.cos(turn)*far,eye.y+up,eye.z-Math.sin(turn)*far);cam.fov=fov
   set();eye.set(...actor.person.fit.face).applyMatrix4(bone.matrixWorld);const tall=2*far*Math.tan(fov/2*rad);cam.up.set(0,1,0);cam.lookAt(eye);const right=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion);cam.lookAt(eye.x+right.x*ax*tall,eye.y+ay*tall,eye.z+right.z*ax*tall)
  }else{cam.position.set(v.eye[0],v.eye[1],v.eye[2]);cam.fov=v.fov;cam.up.set(0,1,0);cam.lookAt(v.to[0],v.to[1],v.to[2]);cam.updateMatrixWorld();set();eye.set(...actor.person.fit.face).applyMatrix4(actor.person.skeleton.bones[4].matrixWorld)}
  actor.root.traverse(o=>{if(q.alone&&o instanceof T.Mesh)o.visible=/^Rider/.test(o.name)})
  if(q.hide)actor.root.traverse(o=>{if(o.name===q.hide)o.visible=false})
  // Without the horse nothing holds the irons.
  if(q.alone)actor.person.skeleton.bones.forEach((b:T.Bone)=>{if(/^Iron/.test(b.name)){b.matrixAutoUpdate=false;b.matrix.makeScale(0,0,0)}})
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  world.userData.lit??=world.userData.exposure;world.userData.exposure=world.userData.lit*(q.expose??1)
  if(back&&q.plate){const far_=q.alone?6:80,tall_=2*far_*Math.tan(cam.fov/2*rad)*1.04,h_=q.plate.h??.56,map=back.material.map!,im=map.image as {width:number,height:number},w_=h_*(W/H)/(im.width/im.height);back.position.copy(cam.position).add(new T.Vector3(0,0,-far_).applyQuaternion(cam.quaternion));back.quaternion.copy(cam.quaternion);back.scale.set(tall_*W/H,tall_,1);map.repeat.set(w_,h_);map.offset.set(q.plate.x-w_/2,1-(q.plate.y??.54)-h_/2);back.material.color.setScalar((q.plate.power??1)*.9/(world.userData.exposure as number))}
  // What lies under a point of the picture, x and y from 0 at the upper left: for finding out what shows through.
  if(q.pick){const ray=new T.Raycaster();world.updateMatrixWorld();ray.setFromCamera(new T.Vector2(q.pick[0]*2-1,1-q.pick[1]*2),cam);const suit=actor.root.getObjectByName('Rider suit') as T.SkinnedMesh;suit.computeBoundingSphere()
   for(const h of ray.intersectObjects((()=>{const l:T.Object3D[]=[];actor.root.traverse(o=>{if(/^Rider/.test(o.name)&&o instanceof T.Mesh)l.push(o)});return l})(),false).slice(0,6)){const m=h.object as T.Mesh,r=m.geometry.attributes._rest;console.log('pick',m.name,'piece',m===suit?Math.round(r.getW(h.face!.a)*32.767):'-',(h.distance*1000).toFixed(1),'mm')}}
  world.updateMatrixWorld();for(let i=0;i<frames;i++)picture(world,cam,{focus:cam.position.distanceTo(eye)-.03,aperture:q.open??.012,pair:actor.root,cut:i===0} as never)
  return {png:canvas.toDataURL('image/png').split(',')[1],eye:eye.toArray().map(v=>+v.toFixed(3))}
 }
}
export {looks}

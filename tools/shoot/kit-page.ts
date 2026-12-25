// The part of kit.mjs that runs in the page: the pair as it rides, in the
// studio of portrait-page.ts, without a venue. For saddlery and clothes.
import * as T from 'three'
import {headless} from '../../web/saddle-view'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {broadcast,tagSubject,subject} from '../../web/broadcast'
import {loadRider} from '../../web/rider'
import {loadCloth} from '../../web/cloth'
import {loadHair} from '../../web/hair'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadWear} from '../../web/wear'
import {withLite} from '../../web/lite'
import {pair} from '../../web/pair'
import {friend,looksOf,ready} from '../../web/show/honour/company'
import type {Placed} from '../../web/show/honour/when'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {schooling} from '../../content/courses'
import {packAssists,Happens} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {coreFile,newest} from '../../web/riding-core'
import {Rider,skills} from '../riding/players'
import {horseOf,riderOf} from '../../content/wardrobe'
import {loadPlate,plateFor,plate,rigFor,skyProbe,diffuseProbe,shareDiffuse,skyDome} from '../../web/photo-sky'
import {shareSun} from '../../web/sun-shadow'
import {athensLight} from '../../web/athens-light'
import type {Course} from '../../content/courses'

const rad=Math.PI/180
// Sun: height above the horizon and bearing from the nose, positive to the off side.
const lights:Record<string,{site:number,evening?:boolean,sun:[number,number],night?:boolean}>={
 low:{site:4,evening:true,sun:[16,62]},high:{site:0,sun:[52,38]},cloud:{site:3,sun:[44,60]},night:{site:0,night:true,sun:[21,49]}}
// In the frame of the horse: ahead, up, to the off side. Lens from and to, field of view, aperture.
export const views:Record<string,number[]>={
 whole:[.3,1.5,4.4,.1,1.33,0,32,.004],follow:[-3.4,2.45,1.1,.1,1.45,0,34,.004],
 saddle:[.35,1.62,1.7,.0,1.38,.2,32,.003],cantle:[-1.35,1.95,.75,-.12,1.55,.02,30,.003],pommel:[1.1,2.15,.75,.18,1.62,0,30,.003],seat:[-.75,2.35,1.1,-.05,1.62,0,30,.003],
 girth:[.95,.95,1.25,.22,1.02,.2,32,.003],iron:[.42,1.02,1.05,.03,.95,.32,26,.002],
 bridle:[1.75,1.9,1.25,1.52,1.78,0,34,.003],bit:[1.95,1.55,.75,1.62,1.52,.06,24,.002],poll:[1.5,2.45,.75,1.28,2.08,0,30,.002],face:[2.75,1.95,.25,1.5,1.8,0,24,.004],
 breast:[2.1,1.35,1.0,.85,1.25,0,30,.004],hands:[.95,1.95,1.05,.35,1.72,.05,30,.002],
 legs:[.75,.72,1.8,.62,.42,.05,30,.003],hind:[-1.5,.75,1.4,-.75,.42,.05,30,.003],
 jacket:[1.55,2.15,1.3,.0,2.0,0,30,.004],chest:[1.35,2.05,.35,.0,2.02,0,26,.004],back:[-1.7,2.35,.6,-.1,1.98,0,32,.004],flank:[-.1,2.05,1.7,-.02,1.92,0,30,.004],
 thigh:[.5,1.75,1.15,.08,1.6,.25,30,.002],
 // From the saddle, as web/view/saddle.ts has it at a canter.
 eyes:[-.12,2.41,0,.88,2.142,0,60,.0005],fists:[-.17,2.55,0,.40,1.74,0,30,.0005],sleeve:[-.17,2.55,0,.22,1.80,.16,30,.0005],glove:[-.17,2.55,.02,.40,1.80,.10,11,.0005],palm:[1.0,1.95,-.35,.42,1.79,.09,11,.0005],middle:[.62,2.30,0,.40,1.76,0,24,.0005],thumb:[.30,2.35,-.45,.42,1.79,.09,12,.0005]}
export async function open(W:number,H:number,who:number,low:boolean){
 // A sheet waits for nothing: what the game works out in a quiet moment is there at once, and the coat is that of somebody near.
 (globalThis as {requestIdleCallback?:unknown}).requestIdleCallback=undefined
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();shareDiffuse();shareSun()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadWear(),loadRider(who)])
 const run=new Run(await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),schooling,0,1);let made=0
 while(!run.finished&&made<1100){const m=empty();m[6]=0;if(run.s[0]<4)m[5]=1;m[1]=.12;run.step(m);made++}
 // over=.5 is the middle of the first leap of a rider who jumps the same course.
 const leap=async()=>{
  const version=newest(0),core=await WebAssembly.compile(await (await fetch('/'+coreFile(version))).arrayBuffer())
  const r=new Run(core,schooling,0,packAssists(skills.good.help),0,3,undefined,{version,mount:neutral}),man=new Rider(schooling,skills.good,'1')
  const at=(type:number)=>r.rec.events.find(e=>e.type===type)?.tick??0
  while(!r.finished&&!at(Happens.Landing)&&r.s[0]<6000)r.step(man.ride(r.s))
  const from=at(Happens.TakeOff),to=at(Happens.Landing),done=structuredClone(r.finish(6));done.c=schooling
  return {run:new Run(core,schooling,0,done.help,0,3,done),from,to}
 }
 let jump:Awaited<ReturnType<typeof leap>>|undefined
 const picture=broadcast(r,true),cam=new T.PerspectiveCamera(20,W/H,.02,60)
 let key='',world=new T.Scene(),actor:ReturnType<typeof pair>|undefined
 const build=async(light_:string,mode:number,mount:number,horse:Record<string,unknown>,rider:Record<string,unknown>)=>{
  world=new T.Scene();const l=lights[light_],el=l.sun[0]*rad,az=l.sun[1]*rad,axis=new T.Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az))
  const c={mode,g:[],night:!!l.night,circuit:{site:l.site,mount:0,sand:true,...(l.evening?{hour:'evening'}:{})}} as unknown as Course
  if(!l.night)await loadPlate(plateFor(c))
  const middle=new T.Vector3(.1,1.4,0)
  const lamp=(colour:T.ColorRepresentation,power:number,dir:T.Vector3,cast=false)=>{
   const d=new T.DirectionalLight(colour,power);d.position.copy(middle).addScaledVector(dir,8);d.target.position.copy(middle);world.add(d,d.target)
   if(cast){d.castShadow=true;d.shadow.mapSize.setScalar(1024);Object.assign(d.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:.5,far:16});d.shadow.normalBias=.012;d.shadow.bias=-.00019}
  }
  // friend=NAME is one of the others at the prize-giving, as light as they are there.
  if(horse.friend){const w={name:String(horse.friend),horse:'Gipping',team:'BEL',place:2,score:''} as unknown as Placed;await Promise.all([ready(),loadRider(looksOf(w).who)]);actor=friend(world,light.scene,c,w,[],undefined).actor}
  else actor=pair(low?light.scene:body.scene,mount%3,mode,low,undefined,false,{mount,horse:{...horseOf(undefined,mount),...horse} as never,who,rider:{...riderOf(undefined,who),...rider} as never,work:mode===0&&'work' in rider})
  if(l.night){
   const env=athensLight(true);world.environment=env;world.add(diffuseProbe(env,1))
   for(const s of [[1,1],[1,-1],[-1,1],[-1,-1]])lamp(0xe6f1ff,s[0]*s[1]>0&&s[0]>0?2.42:.9,new T.Vector3(50*s[0],19.3,57*s[1]).normalize(),s[0]>0&&s[1]>0)
   world.userData.exposure=1.7;world.userData.ambient=.3;world.background=new T.Color(.006,.008,.014)
  }else{
   const rig=rigFor(c),p=plate(c,axis)!,total=rig.sun*axis.y+rig.sky,env=skyProbe(p,rig,axis,{ground:[.40,.325,.235],total,stands:()=>.10})
   world.environment=env;world.add(diffuseProbe(env,1));lamp(new T.Color(...rig.tint),rig.sun,axis,true)
   world.userData.exposure=rig.exposure;world.userData.ambient=rig.sky/Math.PI
   const dome=new T.Mesh(new T.SphereGeometry(40,48,24),skyDome(p,axis,rig));dome.frustumCulled=false;world.add(dome)
   const ground=new T.Mesh(new T.CircleGeometry(38,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:new T.Color(.40,.325,.235),roughness:1}));ground.receiveShadow=true;world.add(ground)
  }
  subject(actor.root);world.add(actor.root)
  const coat=actor.root.getObjectByName('Rider suit');if(coat)coat.userData.close=!low
 }
 return async(light_:string,view:string|number[],o:{tick:number,frames:number,mode:number,mount:number,horse:Record<string,unknown>,rider:Record<string,unknown>,hide?:string,over?:number,moment?:string[]})=>{
  const next=JSON.stringify([light_,o.mode,o.mount,o.horse,o.rider]),t0=performance.now()
  if(next!==key){await build(light_,o.mode,o.mount,o.horse,o.rider);key=next}
  let ride=run,tick=o.tick;if(o.over!==undefined){jump??=await leap();ride=jump.run;tick=Math.round(jump.from+(jump.to-jump.from)*o.over)}
  ride.seek(tick);const s=ride.s.slice();s[1]=s[2]=0;s[33]=0;s[3]=Math.PI/2
  // A ninth number other than nought makes a view of your own one from the saddle.
  const mine=typeof view==='string'?/^(eyes|fists|sleeve|glove|palm|middle|thumb)$/.test(view):!!view[8];actor!.root.userData.eyes=mine;actor!.root.userData.moment=o.moment?{name:o.moment[0],t:+o.moment[1],nth:+(o.moment[2]??0),side:+(o.moment[3]??1)}:undefined
  actor!.pose(s,tick/120,0,Infinity,false,ride.prepared,0,{head:0,eye:0},ride.rec.version)
  actor!.root.traverse(q=>{if(o.hide&&new RegExp(o.hide).test(q.name))q.visible=false})
  headless(actor!.person.root,mine)
  world.updateMatrixWorld()
  const v=typeof view==='string'?views[view]:view,spine=actor!.bones[0],rise=spine.matrix.elements[13]
  void rise
  cam.fov=v[6];cam.position.set(v[0],v[1],v[2]);const to=new T.Vector3(v[3],v[4],v[5])
  // In the air the lens rises with the seat of the rider.
  if(o.over!==undefined){let seat:T.Object3D|undefined;actor!.person.root.traverse(q=>{if(q.name==='Head')seat=q});const y=seat!.getWorldPosition(new T.Vector3()).y-1.78;cam.position.y+=y;to.y+=y}
  cam.lookAt(to);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  for(let f=0;f<o.frames;f++)picture(world,cam,{focus:cam.position.distanceTo(to)-.02,aperture:v[7]??.003,pair:actor!.root,cut:f===0} as never)
  let bones:number[]=[];actor!.person.root.traverse(q=>{if(q instanceof T.SkinnedMesh&&q.name==='Rider suit')bones=[...q.skeleton.boneMatrices!]})
  return {png:canvas.toDataURL('image/jpeg',.95).split(',')[1],bones,ms:Math.round(performance.now()-t0),at:actor!.root.position.toArray(),turn:actor!.root.rotation.toArray()}
 }
}

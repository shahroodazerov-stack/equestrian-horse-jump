// The part of fists.mjs that runs in the page: his own hands through the lens in the saddle, tick by tick of a
// real ride, in the studio of kit-page.ts without a venue.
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
import {Run} from '../../web/run'
import {schooling,type Course} from '../../content/courses'
import {tracks,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,stateSize,St} from '../../content/ride-events'
import {horseOf,riderOf} from '../../content/wardrobe'
import {newRegard} from '../../web/people/ride-look'
import {aidsOf,trackAids} from '../../web/people/ride-aids'
import {loadCore} from '../../web/riding-core'
import {Rider,skills} from '../riding/players'
import {cameraman,type Take} from '../../web/view/cameras'
import {moment,type Name} from '../../web/people/ride-moments'
import {prizeFace} from '../../web/faces/prize'
import '../../web/horse/feature'
import {RideOut} from '../../web/show/way-out'
import {loadPlate,plateFor,plate,rigFor,skyProbe,diffuseProbe,shareDiffuse,skyDome} from '../../web/photo-sky'
import {shareSun} from '../../web/sun-shadow'
const rad=Math.PI/180
type Tick={s:Float32Array,down:number,prepared:number,turn:number,look:any,shoes:any}
export type Shot={home?:number,how?:string,tick?:number,fence?:number,off?:number,start?:boolean,moment?:string,at?:number,nth?:number,side?:number,place?:number,face?:number[],eye?:number[],calm?:boolean,laid?:Record<string,number>,feel?:number[],late?:number,hide?:string,fingers?:number[],key?:number[],held?:number,fall?:number[]}
export async function open(W:number,H:number,who:number,low:boolean,version:number,ring:number,seed:string,skill_:string){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();shareDiffuse();shareSun()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadWear(),loadRider(who)])
 const place=ring<0?schooling:tracks[ring],skill=skills[skill_ as 'good'],wasm=await loadCore(version),run=new Run(wasm,place,0,packAssists(skill.help),0,3,undefined,{version,mount:{...neutral,...traitsOf(0)}}),man=new Rider(place,skill,seed),ride:Tick[]=[],events:any[]=[]
 while(!run.finished&&run.s[0]<120*place.limit*1.8){
  run.step(man.ride(run.s),e=>events.push({...e}));const s=run.s
  ride[s[0]]={s:s.slice(),down:run.sinceTouchdown(s),prepared:run.prepared,turn:run.leanAt(s),look:structuredClone(run.lookAt(s)),shoes:run.shoesAt(s)?.slice()}
 }
 // And on, out of the finish and down to a walk: {"home":12} is twelve seconds after it.
 const finish=run.s[0],out=new RideOut(run,place);for(let i=0;i<120*30;i++){out.tick(e=>events.push({...e}));const s=run.s;ride[s[0]]={s:s.slice(),down:run.sinceTouchdown(s),prepared:run.prepared,turn:run.leanAt(s),look:structuredClone(run.lookAt(s)),shoes:run.shoesAt(s)?.slice()}}
 ride[0]??=ride[1];(window as any).ride=ride;const rec={events,c:place,version}
 const picture=broadcast(r,true),cam=new T.PerspectiveCamera(60,W/H,.02,60),crew=cameraman(cam,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),world=new T.Scene()
 const el=48*rad,az=48*rad,axis=new T.Vector3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),c={mode:0,g:[],circuit:{site:0,mount:0,sand:true}} as unknown as Course
 await loadPlate(plateFor(c))
 const actor=pair(low?light.scene:body.scene,0,0,low,visit(place,5,0,true),false,{mount:0,horse:horseOf(undefined,0) as never,who,rider:riderOf(undefined,who) as never})
 const rig=rigFor(c),p=plate(c,axis)!,total=rig.sun*axis.y+rig.sky,env=skyProbe(p,rig,axis,{ground:[.40,.325,.235],total,stands:()=>.10}),lamp=new T.DirectionalLight(new T.Color(...rig.tint),rig.sun)
 world.environment=env;world.add(diffuseProbe(env,1));world.add(lamp,lamp.target);lamp.castShadow=true;lamp.shadow.mapSize.setScalar(1024);Object.assign(lamp.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:.5,far:16});lamp.shadow.normalBias=.012;lamp.shadow.bias=-.00019
 world.userData.exposure=rig.exposure;world.userData.ambient=rig.sky/Math.PI
 const stage=new T.Group(),dome=new T.Mesh(new T.SphereGeometry(40,48,24),skyDome(p,axis,rig)),ground=new T.Mesh(new T.CircleGeometry(38,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:new T.Color(.40,.325,.235),roughness:1}));dome.frustumCulled=false;ground.receiveShadow=true;stage.add(dome,ground);world.add(stage)
 subject(actor.root);world.add(actor.root)
 const go=(m:Tick,cam_:number,o:Shot)=>{
  let s=m.s;if(o.laid){s=s.slice();for(const k in o.laid)s[(St as any)[k]??+k]=o.laid[k]}
  actor.root.userData.eyes=cam_===2&&(o.calm?2:1);actor.pose(s,s[0]/120,0,m.down,false,m.prepared,m.turn,m.look,version,m.shoes);actor.root.updateMatrixWorld()
  return crew.frame(place,actor,{s,dt:1/120,time:s[0]/120,cam:cam_,comfort:!!o.calm,dist:6.1,fov:47,bottomInset:0,touchdown:m.down,hindLens:false,turn:m.turn,look:m.look} as Take)
 }
 // The tick of the take-off at a fence, counted from nought, and `off` ticks from it.
 const takeOff=(n:number)=>{let k=0;for(let t=2;t<ride.length;t++)if(ride[t].s[19]>=0&&ride[t-1].s[19]<0&&k++===n)return t;return 2}
 // The same ride, but nobody folded over that fence: what the springs of his aids do then. How far he is behind, 1 all of it.
 const behindAt=(off:number,much:number)=>{const a=newRegard(),out=new Map<number,any>();for(let t=Math.max(1,off-200);t<off+320&&t<ride.length;t++){const s=ride[t].s.slice();if(s[19]>=0&&t>=off)s[St.Weight]=-Math.min(much,.4+s[19]*4);trackAids(a,s);out.set(t,aidsOf(a))}return out}
 // The same ride with a key held down for the last seconds: the command as the riding takes it, and what the reins of `laid` do with it.
 const keyed=(tick:number,key:number[],held:number,laid:Record<string,number>={})=>{const a=newRegard(),out=new Map<number,any>();for(let t=Math.max(1,tick-300);t<=tick;t++){const on=t>tick-120*held,s=ride[t].s.slice();if(on)for(const k in laid)s[(St as any)[k]??+k]=laid[k];trackAids(a,s,on?key:Array(12).fill(0));out.set(t,aidsOf(a))}return out}
 return async(o:Shot,frames:number)=>{
  const late=o.late?behindAt(takeOff(o.fence??0),o.late):undefined,t0=performance.now(),tick=Math.max(1,Math.min(ride.length-1,(o.fence!==undefined?takeOff(o.fence):o.home!==undefined?finish+Math.round(120*o.home):0)+(o.off??0)+(o.tick??0))),pressed=o.key?keyed(tick,o.key,o.held??.3,o.laid):undefined
  const way=actor.way as any;way.ride=o.feel?{events:[...events,{type:o.feel[0],value:o.feel[1],side:o.feel[2],limb:1,tick:tick-Math.round(o.feel[3]*120)}].sort((a,b)=>a.tick-b.tick),c:place,version}:rec
  // He came off `fall[0]` seconds ago, to the side fall[1]; with fall[2] over the shoulder of a horse that has stopped. The eye then stands beside him,
  // as the horse was going when it lost him, and goes along with him.
  let lost:T.Matrix4|undefined
  if(o.fall){const [ago,side,stop]=o.fall,when=Math.max(1,tick-Math.round(ago*120)),m=stop?{...ride[when],s:ride[when].s.slice()}:ride[when],q=m.s;go(m,0,{});lost=actor.root.matrixWorld.clone()
   const e={type:30,tick:when,side,approach:[q[1],q[2],q[3],stop?0:q[4],0,0,1]};way.ride={events:[...events.filter(x=>x.tick<when),...stop?[{type:23,tick:when,value:4,approach:[5,0,0,0,0,0,0]}]:[],e],c:place,version}
   o={...o,laid:{...o.laid,Down:ago+1/120,DownSide:side}}}
  if(o.moment)moment(actor,o.moment as Name,o.at??0,{nth:o.nth,side:o.side as 1|-1|undefined,how:o.how as 'glad'|undefined});else moment(actor)
  // The face of the prize-giving, `place`, eight seconds after the name fell.
  if(o.place)actor.root.userData.mien=prizeFace(11+(o.at??0),8+(o.at??0),o.place,'');else delete actor.root.userData.mien
  const own=!o.eye&&!o.face,cam_=own?2:0;let f:any
  for(let t=Math.max(1,tick-(own?70:1));t<=tick;t++){const m=ride[t],aids=late?.get(t)??pressed?.get(t);f=go(aids?{...m,look:{...m.look,rider:{...m.look.rider,aids}}}:m,cam_,{...o})}
  actor.root.traverse(q=>{if(o.hide&&new RegExp(o.hide).test(q.name))q.visible=false})
  headless(actor.person.root,own)
  if(o.fingers)actor.person.root.traverse(q=>{const v=q.userData.open?.value as number[]|undefined;v?.forEach((_,i)=>{v[i]=o.fingers![i%o.fingers!.length]})})
  const at=lost&&way.fallen?way.fallen.at.clone().setY(actor.root.position.y):actor.root.position;stage.position.set(at.x,at.y,at.z);lamp.target.position.set(at.x,at.y+1.4,at.z);lamp.position.copy(lamp.target.position).addScaledVector(axis,8);world.updateMatrixWorld()
  let to=1
  if(own){cam.near=f.near;cam.fov=f.fov;cam.position.copy(f.pos);cam.lookAt(f.target);cam.rotateZ(f.lens.roll);to=.8}
  // face: metres ahead of him, above and to the right, and the angle of the lens. It looks between his eyes and stays with them.
  else{if(o.face){const h=actor.root.worldToLocal(actor.face.getWorldPosition(new T.Vector3()));o.eye=[h.x+o.face[0],h.y+o.face[1],h.z+o.face[2],h.x+.05,h.y+.03,h.z,o.face[3]]}const zero_=new T.Vector3(),e=o.eye!,w=(i:number)=>actor.root.localToWorld(new T.Vector3(e[i],e[i+1],e[i+2])).add(lost?at.clone().sub(actor.root.position):zero_);cam.near=.02;cam.fov=e[6];cam.position.copy(w(0));const t=w(3);cam.lookAt(t);to=cam.position.distanceTo(t)}
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  for(let k=0;k<frames;k++)picture(world,cam,{focus:to,aperture:.0005,pair:actor.root,cut:k===0} as never)
  return {png:canvas.toDataURL('image/jpeg',.95).split(',')[1],ms:Math.round(performance.now()-t0),tick,air:ride[tick].s[19],far:ride[tick].s[21]}
 }
}

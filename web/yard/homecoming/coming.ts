// Home from the show, on Sunday night. He stands at the top of the ramp and calls, and
// somebody in the barn answers. You hold, and he comes down with you and across the yard.
// He knows the way and pulls a little. The others have their heads out. In his own box he
// turns round, rolls in the straw, shakes himself and starts on the hay. Nothing in here
// knows about a page: it is driven by `step` and drawn by `draw`.
import {buckled} from '../barn/halter'
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,type Loose,type Temper,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Daylight} from '../../stable-set'
import {breath} from '../barn/breath'
import {box} from '../barn/door'
import {track} from '../barn/gait'
import {besideHands,fist,ropeHands} from '../barn/rope-hands'
import {darkOwn} from '../../people/hand-own-skin'
import {lantern} from '../barn/hour'
import type {Hand} from '../barn/input'
import {bedded,square} from '../barn/lying'
import {metered,spots} from '../barn/rest'
import {lay} from '../barn/rope'
import {ribbon} from '../barn/ribbons'
import {powder} from '../barn/powder'
import {row,type Neighbour} from '../barn/row'
import {runner} from '../barn/run'
import {settle} from '../barn/settle'
import type {Lens,Stage} from '../barn/stage'
import {paved} from './aisle'
import {farewell} from './farewell'
import {chin,doorway,indoors,scanned,thing} from '../barn/things'
import type {Rosette} from '../won'
import {clings,reach} from './clings'
import {plainer,thinner} from './coarse'
import {armful,litter,stalk} from './litter'
import {lyingCoat} from './lying-coat'
import {moonlit} from './moonlit'
import {long,rolls,shakes,stood} from './rolling'
import {led,onRope,shownOf,type Habits} from '../habits'
import {oneSided} from './one-sided'
import {headshake,unclips,undoing} from './unclips'
import {whips} from './whips'
import {ground,heading,inLorry,light,lorry,steep,yard} from './yard'

const {PI,sin,cos,atan2,hypot,min,max,abs,exp,sign}=Math,wrap=(a:number)=>atan2(sin(a),cos(a))
// Seconds and metres.
export const feel={
 call:1.5,answer:4.0,said:5.6,      // when he calls, when somebody answers, and when his ears let go of it
 ramp:.78,own:1.42,                 // his pace on the ramp, and in the yard, where he knows the way
 rope:1.42,eyes:1.64,
 smells:1.3,scrapes:1.4,            // in the box, before he goes down
 door:1.35,                         // so far beside the middle of his door the picture changes, and he stands inside
 eats:2.4,alone:8,takes:1.25,       // when one can put the light out, when it happens by itself, and how long a hand needs for it
 moon:.55,shuts:1.7,dark:4.5        // after the click: the door begins to roll, it is shut, and the picture is over
}
export type Said='call'|'answer'|'step'|'ramp'|'nicker'|'bolt'|'scrape'|'down'|'grunt'|'up'|'shake'|'eats'|'blow'|'snap'|'click'|'rolls'|'dark'|'home'
export type Place='ramp'|'yard'|'aisle'|'box'
const pinned=[1.055,1.665,-.108] as const
const p_glow=new T.Color()
// What your own hands get of the moon and of the lamp's light off the walls, in the yard and in the aisle.
const own_={yard:{moon:1.25,warm:.55},aisle:{moon:1.0,warm:1.5},box:{moon:.7,warm:1.5}} as const
const outside:Daylight={tone:[0,0,0],pane:[0,0,0],around:[.080,.104,.165],sun:[0,0,0],from:[0,1],lamp:0}
const inside:Daylight={tone:[.0085,.0085,.0105],pane:[.0002,.0002,.0003],around:[.175,.168,.195],sun:[0,0,0],from:[0,1],lamp:.62}
// The one lamp over the straw: where it hangs in the box, where it shines to, its colour and its strength, and
// how bright dust is in it. `sky` is the night at the window behind him. It is all that draws his back off the dark.
const over_={at:[.42,2.39,-1.42],to:[-.05,.2,-2.05],tone:[1,.86,.66],power:14,dust:1.5,sky:[.55,.72,1],moon:6} as const
// What the straw gives back of that, as light from below.
const strawy=new T.Color(1.55,1.10,.56)
// What the box has besides it: a little of the aisle, and what the boards give back.
const night:Daylight={...inside,around:[.030,.027,.026],lamp:.14}
export type Coming=Awaited<ReturnType<typeof coming>>
export async function coming(set:Stage,o:{look:Horse,who:Temper,body?:Readonly<Build>,others:Neighbour[],leather?:string,won?:Rosette,few?:boolean,still?:boolean,habit?:Partial<Habits>,say?:(k:Said,loud:number,pan:number)=>void}){
 const few=!!o.few,l:Loose=set.add(o.look,o.who,undefined,0,o.body),yd=await yard(set,{few}),b=box(set),them=row(set),meter=metered(o.look)
 // The lens is opened for a dark coat, but the lamp in the box hangs right over him: a dark bay was orange under it.
 const near=Math.min(meter,1.12)
 // What his riders have made of him goes home with him, and one has it in the hand.
 const own=shownOf(o.habit),rein=onRope(own);if(own?.falls)oneSided(l,own.falls)
 const say=(k:Said,loud=1,at?:T.Vector3)=>o.say?.(k,loud,at?clip(at.clone().project(set.camera).x*.6,-1,1):0)
 // --- The lamps. The same ones shine in the yard and in the barn, so that nothing has to be compiled at the cut.
 const spot=new T.SpotLight(new T.Color(...light.warm),light.door,26,light.cone,1,1.55),amber=new T.PointLight(new T.Color(...light.amber),0,16,1.5),lamp=new T.SpotLight(new T.Color(...light.inside),light.lorry,18,1.15,1,1.5),aisle=new T.PointLight(new T.Color(1,.80,.58),0,9,1.6)
 spot.castShadow=true;spot.shadow.mapSize.setScalar(few?1024:2048);spot.shadow.camera.near=.3;spot.shadow.camera.far=22;spot.shadow.bias=-.0008;spot.shadow.normalBias=.022;spot.shadow.radius=few?2:3
 set.world.add(spot,spot.target,amber,lamp,lamp.target,aisle)
 const hung=lantern();hung.root.position.set(over_.at[0],2.42,over_.at[2]);b.root.add(hung.root);hung.root.traverse(q=>{q.castShadow=false})
 // The row of boxes goes on to the right, and over it there is only dark. The photograph of the barn is there, and it was taken by day.
 const next=new T.Group(),black=new T.MeshBasicMaterial({color:new T.Color(.0030,.0024,.0020),side:T.DoubleSide}),far=new T.PlaneGeometry(26,7).translate(4,5.86,-.02),within=new T.BoxGeometry(3.96,2.42,2.1).translate(0,1.23,-1.12);next.add(new T.Mesh(far,black))
 for(const k of [1,2]){const g=new T.Group();g.position.set(4.1*k,0,0);g.add(thing('front'),thing('door'),new T.Mesh(within,black));next.add(g)}
 next.position.set(7.31,0,1.28);next.rotation.y=-.927
 // And his own row goes on beyond his door, or his box stands alone in the dark like a hut.
 const row_=new T.Group();for(const k of [1,2]){const g=new T.Group();g.position.set(-4.1*k,0,0);g.add(thing('front'),thing('door'),new T.Mesh(within,black));row_.add(g)}
 row_.traverse(q=>{q.castShadow=false});b.root.add(row_);row_.visible=false;plainer(row_)
 next.traverse(q=>{q.castShadow=false});b.root.add(next);next.visible=false;plainer(next);plainer(them.root);thinner(l.root,()=>s.place==='ramp'||s.place==='yard'?1:.55)
 // The walls and the floor of the photograph have the sun of that day on them. For these few seconds the barn has a floor
 // of brick instead, and behind the boxes there is nothing but night.
 const old=set.world.getObjectByName('Barn'),lane=paved(b,few);lane.root.visible=false;set.world.add(lane.root)
 // The dark behind the doors of the others is a colour and takes no light. When the lamp is out it has to go with it.
 const depths:[T.MeshBasicMaterial,T.Color][]=[[black,black.color.clone()]];them.root.traverse(q=>{const m=(q as T.Mesh).material;if(m instanceof T.MeshBasicMaterial&&!depths.some(d=>d[0]===m))depths.push([m,m.color.clone()])})
 // Behind a door it is dark, says the barn, and takes the light off everything that stands there. In here a lamp burns over him.
 const gloom=doorway.value.clone(),coat=lyingCoat(l),moon_=moonlit(l),glows_=strawy.clone().multiplyScalar(near);let soiled=0
 const bed=litter(few);b.root.add(bed.root)
 // The barn has straw of its own in there, a stiff sheet a hand high, and that one does not give way. It lay on in the trodden place
 // round each foot, and so all four hooves stood under it: what looked like a black hoof was the pastern.
 const sheet=b.root.getObjectByName('room-straw');if(sheet)sheet.visible=false
 // Hay in the corner, put there by somebody who knew when the lorry would come.
 const heap=b.at(1.15,.10,-1.05),pile=armful(few),hay=pile.root;hay.position.copy(b.at(1.15,.13,-1.05))
 set.world.add(hay);indoors(hay)
 const mouth=new T.Group(),wisp=thing('wisp');wisp.scale.setScalar(1.3);mouth.position.set(1.372,1.448,0);mouth.add(wisp);mouth.visible=false;l.head.add(mouth)
 const collar=buckled(l,o.leather)
 // What he has won hangs at his cheek, on the ring of the headcollar.
 const won=o.won&&ribbon(o.won,few);if(won){won.mesh.position.set(...pinned);won.mesh.rotation.set(.06,PI,0);l.head.add(won.mesh)}
 const last=farewell(set,b,few);lamp.map=last.gap
 // What each thing loses of its colour in the moonlight. Leather, hay and beech mix their colour themselves and are shared with
 // the rest of the yard, so what is seen here gets a copy that takes one more colour over its own.
 const pale:[T.Color,T.Color,readonly [number,number,number]][]=[],copies:T.Material[]=[],fades=(root:T.Object3D,to:readonly [number,number,number],mixes=false)=>root.traverse(q=>{
  const o_=q as T.Mesh,m=o_.material;if(!(m instanceof T.MeshStandardMaterial))return
  if(!mixes){if(!pale.some(x=>x[0]===m.color))pale.push([m.color,m.color.clone(),to]);return}
  const over={value:new T.Color(1,1,1)},c=m.clone(),made=m.onBeforeCompile;c.onBeforeCompile=(s_,r_)=>{made.call(m,s_,r_);s_.uniforms.paleNow=over;s_.fragmentShader='uniform vec3 paleNow;\n'+s_.fragmentShader.replace('#include <lights_physical_fragment>','diffuseColor.rgb*=paleNow;\n#include <lights_physical_fragment>')}
  c.customProgramCacheKey=()=>m.customProgramCacheKey()+'-pale';o_.material=c;copies.push(c);pale.push([over.value,over.value.clone(),to])})
 fades(bed.root,[.80,.84,1.45]);fades(hay,[.86,.78,1.5]);fades(wisp,[.92,.80,1.35],true);fades(collar,[.42,.80,1.9],true);fades(last.knob,[.50,.72,1.3],true)
 // Chaff and dust out of the straw, golden in the light of the one lamp and gone again before the hand goes up to it.
 const chaff=powder(set.world,new T.Color(.012,.010,.008).multiplyScalar(meter),V(0,-1,0),V(0,0,0),()=>.10,few,false),any=rand(63);let owes=0,sheds=0
 // Where he touches the straw, and what of it stays on him.
 const shape=stalk(),stuck=clings(l,set.light??l.root,shape,few),loose_=whips(l),lifts=Array.from({length:4},()=>new T.Quaternion()),him=reach(),into=new T.Matrix4(),inBox=V(),way_=V()
 const steam=breath(set.world,200),hands=ropeHands(set.world,set.camera,few,'quilt',{up:.26,night:true}),hand=hands.frame,snap=thing('snap'),rope=lay(set.world);besideHands(rope.mesh.material as T.Material);snap.matrixAutoUpdate=false;set.world.add(snap)
 // --- The two ways: from the lorry to the door, and from the gate to the straw ---
 const flat=(p:T.Vector3)=>[p.x,p.z] as [number,number],R=lorry.ramp*cos(Math.asin(1.08/lorry.ramp)),starts=2.6
 const over=track([flat(inLorry(R+.93+starts)),flat(inLorry(R+.93)),flat(inLorry(1.2)),flat(inLorry(-1.2)),[1.30,4.7],[-.25,2.2],[-.45,-.8],[-.45,-5]])
 const home=track([flat(b.at(6.6,0,5.6)),flat(b.at(5.2,0,4.1)),flat(b.at(3.6,0,2.85)),flat(b.at(1.75,0,2.75)),flat(b.at(.45,0,2.15)),flat(b.at(.02,0,.9)),flat(b.at(-.02,0,-1.25)),flat(b.at(-.02,0,-4))])
 const spot_=spots.lies,at=b.at(spot_.x,0,spot_.z),lies=()=>b.heading+mix(spot_.turn,.40,narrow())
 // On an upright phone he lies down more towards you than across the picture, and the lens keeps to the middle between
 // his nose and his croup: a horse is as long as such a picture is high.
 const narrow=()=>clip((1.2-wide)/.6),whole={cam:new T.PerspectiveCamera(),mid:0,half:.86,fresh:true},ends=[V(),V(),V(),V(),V(),V(),V()]
 function frames(tall:number,dt:number){
  if(tall<=0||!pose)return
  const c=whole.cam;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=wide;c.lookAt(lens.to);c.updateProjectionMatrix();c.updateMatrixWorld()
  ends[0].set(1.43,1.50,0).applyMatrix4(pose.face);ends[1].set(1.08,2.18,0).applyMatrix4(pose.face);ends[2].set(-.97,1.42,0).applyMatrix4(pose.hips);pose.points.forEach((l_,i)=>ends[3+i].copy(l_[4]))
  let l_=9,r_=-9;for(const e of ends){e.applyMatrix4(pose.root).project(c);l_=min(l_,e.x);r_=max(r_,e.x)}
  const k=whole.fresh?1:1-exp(-dt*2.6);whole.fresh=false;whole.mid+=(clip((l_+r_)/2,-1.2,1.2)-whole.mid)*k;whole.half+=(clip((r_-l_)/2,.4,1.3)-whole.half)*k
  const w=Math.tan(lens.fov*PI/360),far=lens.from.distanceTo(lens.to);lens.to.addScaledVector(p.set(1,0,0).applyQuaternion(c.quaternion),tall*whole.mid*w*wide*far);lens.fov=mix(lens.fov,Math.atan(w*mix(.84,1.30,clip((whole.half/.80-.84)/.46)))*360/PI,tall)
 }
 let run=runner({x:0,z:0,heading,k:1,ground,landed(_i,p,speed){const on=steep(p.x,p.z)>0||p.y>.5;say(on?'ramp':'step',clip(.30+speed*.35),p)}}),way=over
 const s={t:0,place:'ramp' as Place,since:0,far:starts,pace:0,stood:0,doing:'held' as 'held'|'turn'|'smells'|'scrapes'|'gathers'|'rolls'|'shakes'|'eats',phase:0,called:9,heard:9,shook:9,breath:.3,tight:0,sway:0,mine:0,pull:0,held:0,lead:0,end:false,bite:0,free:false,back:0,turned:0,again:false,out:0,off:-1}
 const calm=settle(3.6,9),lens:Lens={from:V(),to:V(),fov:46,open:.008,bright:1},ring=V(),palm=V(),nose=V(),face=V(),calmly=V(),out=V(),p=V(),q=V(),turn=new T.Quaternion(),basis=new T.Matrix4();let pose:ReturnType<Loose['pose']>|undefined,cut=true,wide=1.78
 const mine=new Set<T.Object3D>([l.root,rope.mesh,snap,hands.right.group,hands.left.group,steam.points,chaff.mesh]),hidden:T.Object3D[]=[]
 // --- From one place to the other ---
 function goes(place:Place){
  const was=s.place;s.place=place;s.since=0;cut=whole.fresh=true
  const yardly=place==='ramp'||place==='yard';if(was==='box'){spot.shadow.map?.dispose();spot.shadow.map=null;spot.shadow.mapSize.setScalar(few?1024:2048)}
  if(yardly&&!yd.root.visible){
   for(const x of set.world.children)if(!mine.has(x)&&x!==yd.root&&x.visible&&!(x instanceof T.Light)&&!(x instanceof T.LightProbe)){x.visible=false;hidden.push(x)}
   yd.show(true);set.shine(outside);set.sun.visible=true;set.sun.color.setRGB(...light.moon);set.sun.intensity=light.moonlight;set.world.userData.dark=.03
   spot.color.setRGB(...light.warm);spot.position.set(...light.at);spot.target.position.set(...light.to);spot.angle=light.cone;spot.intensity=light.door*meter;aisle.position.set(light.at[0],light.at[1]-.35,light.at[2]-.25);aisle.intensity=light.wall*meter
   lamp.position.copy(inLorry(R+2.0,0,3.55));lamp.target.position.copy(inLorry(R-1.1,0,.4));lamp.intensity=light.lorry*meter;amber.position.copy(inLorry(R-.35,-1.25,3.5));yd.over.burn(.9)
  }
  if(!yardly&&(was==='ramp'||was==='yard')){
   for(const x of hidden.splice(0))x.visible=true;yd.show(false);steam.clear()
   way=home;s.far=1.5;const a=home.at(s.far);
   run=runner({x:a.x,z:a.z,heading:home.heading(s.far),k:1,turns:true,ground:()=>0,landed(_i,p,speed){say('step',clip(.22+speed*.3),p)}});run.state.speed=feel.own*.8
   set.shine(inside);set.sun.visible=false;set.world.userData.dark=.05;amber.intensity=0;lamp.intensity=0;spot.color.setRGB(1,.80,.56);b.open(1.42);b.shade(l);indoors(collar)
   spot.position.copy(b.at(3.3,3.0,1.6));spot.target.position.copy(b.at(3.9,0,1.3));spot.angle=1.30;spot.intensity=78*meter;aisle.position.copy(b.at(8.6,2.5,4.6));aisle.intensity=9*meter;set.hangLamp(b.at(3.3,2.95,1.6))
   lamp.position.copy(b.at(-.6,2.5,3.4));lamp.target.position.copy(b.at(4.2,1.0,2.6));lamp.intensity=16*meter
   them.show(true)
  }
  moon_.on.value=yardly?1:0;moon_.calm.value=place==='aisle'?1:0;next.visible=row_.visible=lane.root.visible=place==='aisle';if(old&&!yardly)old.visible=place!=='aisle'
  bed.near(place==='box');coat.box(place==='box');coat.under(place==='box'?0:1);coat.bed(place==='box'?glows_:undefined,b.at(0,0,1).sub(b.at(0,0,0)))
  if(place==='box')doorway.value.set(0,0,0,99);else doorway.value.copy(gloom)
  // From in here one sees the bars of the others and nobody behind them.
  if(place==='box')them.show(false)
  if(place==='box'){const a=b.at(.08,0,-2.02);run=runner({x:a.x,z:a.z,heading:b.heading+.40,k:1,turns:true,ground:()=>0,landed(_i,q_,speed){say('step',clip(.22+speed*.3),q_)}});s.back=s.lead=s.phase=0;s.doing='held';s.free=false}
  if(place==='box'){lamp.intensity=0;spot.position.copy(b.at(...over_.at));spot.target.position.copy(b.at(...over_.to));spot.angle=1.12;spot.color.setRGB(...over_.tone);spot.intensity=over_.power*near;hung.burn(.75);aisle.position.copy(b.at(-.9,1.9,1.2));aisle.intensity=12*meter;amber.color.setRGB(...over_.sky);amber.position.copy(b.at(-2.7,2.9,-4.3));amber.intensity=over_.moon*meter;// A lamp in a shade is no point. A coarser map makes its shadows soft: the edge
   // of a hoof on his belly is as wide as a finger is long.
   spot.shadow.map?.dispose();spot.shadow.map=null;spot.shadow.mapSize.setScalar(few?384:480);set.hangLamp(b.at(over_.at[0],2.32,over_.at[2]));set.shine(night);last.show(true)}
 }
 // --- His feet: along the way, or to a point in the box ---
 function follow(dt:number,want:number){
  const r=run.state
  // How far he has come, to a hair's breadth. In steps of two centimetres it was, and your eye goes by it: at every second picture you stood
  // still and at the next one you went twice as far.
  for(let k=0;k<12&&s.far<way.length;k++){const a=way.at(s.far),h=way.heading(s.far),d=(r.x-a.x)*cos(h)-(r.z-a.z)*sin(h);if(d<.0004)break;s.far+=min(d,.05)}
  const to=way.at(s.far+.95),e=wrap(atan2(-(to.z-r.z),to.x-r.x)-r.heading);run.step(dt,want,clip(e*2.4,-1.1,1.1));run.settle(dt,-1)
 }
 function wish(dt:number):Wish{
  const t=s.t,r=run.state,w:Wish={...run.wish(t,o.who.seed)}
  // On the ramp the sole lies on the boards, and those go down.
  for(const f of w.feet!)f.flex+=steep(f.at.x,f.at.z)
  const door=V(.0,1.7,.4)
  if(s.place==='ramp'||s.place==='yard'){
   const c=s.called<1.7?sin(PI*clip(s.called/1.7)**.7):0,h=ease(s.heard/.35)*(1-ease((s.heard-2.6)/1.2)),walks=clip(r.speed/.5)
   w.look=s.place==='ramp'&&s.t<feel.call-.7?V(-3.5,1.5,7):s.place==='yard'&&s.heard>3?way.at(s.far+6).setY(1.2):door;w.heed=mix(.92,.42,walks);w.level=mix(.86+.24*c,.12,walks*(1-.6*h));w.open=.75*c;w.flare=.45+.5*c-.25*walks;w.blow=.5;w.hark=s.t<.6?undefined:[door,door];w.bend=[.16*c,0,0,.34*c+.02*sin(t*31)*c]
   if(r.speed>.1&&s.place==='yard')w.look=way.at(s.far+7).setY(1.25)
   w.wag=[.10*sin(t*1.3)*(1-walks),0]
  }else if(s.place==='aisle'){const near=them.nose;w.look=near&&s.since<4.2?near:b.at(.1,1.0,-1.4);w.heed=.42;w.level=.02;w.hark=[near??lens.from,lens.from];w.flare=.35}
  else{
   const d=s.doing,u=s.phase;w.look=b.at(.4,.4,-1.4);w.heed=.25;w.level=-.15;w.hark=[undefined,lens.from]
   if(d==='held'){const q=headshake(u-undoing.shakes),free=ease((u-undoing.shakes-.7)/.5);w.look=lens.from;w.heed=.40*(1-.8*q.on)*(1-.5*free);w.level=mix(.02,-.10,free)-.12*q.on;w.hark=q.on>.3?[undefined,undefined]:[lens.from,free>.5?undefined:lens.from];w.shut=.55*q.on;w.flare=.3;w.bend=q.bend}
   if(d==='turn'){w.level=mix(-.1,-.55,ease(u/1.6))}
   else if(d==='smells'||d==='scrapes'||d==='gathers'){const e=ease(u/.8),c=cos(r.heading),n=sin(r.heading);w.reach=V(r.x+1.28*c+.16*sin(t*1.9)*n,.16+.03*sin(t*5),r.z-1.28*n+.16*sin(t*1.9)*c);w.near=d==='smells'?.94*e:d==='scrapes'?.94:.80;w.flare=.7;w.blow=.5;w.lip=.3
    if(d==='scrapes'){const beat=(u*1.55)%1,k=u*1.55<2?sin(PI*beat)**1.4:0;w.stamp=[3,k*1.35]}
    if(d==='gathers'){const sq=square(V(r.x,0,r.z),r.heading);w.feet!.forEach((f,i)=>{const n=[2,0,3,1][i],v=clip(u/1.15*4-n),to=sq.feet![i];f.at.lerp(to.at,ease(v)).y+=.05*sin(PI*v);f.flex+=.45*sin(PI*v)})
     w.sway=w.sway!.map(x=>x*(1-ease(u/1.0))) as typeof w.sway}}
   else if(d==='rolls'){inBox.copy(face).applyMatrix4(into);const k=rolls(u,max(0,bed.rest(inBox.x,inBox.z)-.085));delete w.feet;delete w.sway;w.body=u<stood?bedded(k.body,(x,z)=>{const c=cos(r.heading),n=sin(r.heading);inBox.set(r.x+x*c+z*n,0,r.z-x*n+z*c).applyMatrix4(into);return k.own*max(0,bed.rest(inBox.x,inBox.z)-.035,bed.at(inBox.x,inBox.z)-.030)-(1-k.own)*.3},lifts,1-exp(-dt*10)):k.body;w.bend=k.neck;w.own=k.own;w.heed=.15*(1-k.press);w.level=k.phase==='rises'?.25:mix(-.35,-.1,k.over);w.shut=.55*k.over;w.open=.10*k.over;w.flare=.6*k.over;w.pin=.85*k.over;soiled=max(soiled,k.over);coat.set(k.over,soiled);w.wag=[.5*k.heave,1.35*k.over]
    if(k.phase==='kneels'){const c=cos(r.heading),n=sin(r.heading);w.reach=V(r.x+1.36*c,.18,r.z-1.36*n);w.near=.80*(1-ease(u/1.5))}}
   else{const sq=square(V(r.x,0,r.z),r.heading),{over:_,...k}=shakes(d==='shakes'?u:9);coat.set(0,soiled*(d==='shakes'?mix(1,.45,ease(u/1.8)):.45));Object.assign(w,sq,k)
    if(d==='eats'){const e=ease(u/1.5),bite=s.bite%3.4,sees=ease((s.out-.12)/.7),up=max(ease((bite-1.7)/.5)*(1-ease((bite-3.0)/.4)),sees);w.reach=heap.clone().add(V(.05*sin(t*1.7),.04+.46*up,.05*cos(t*1.1))).lerp(b.at(.86,1.16+.012*sin(t*5.2),-.98),sees);w.near=.97*e*(1-.30*sees);w.chew=.9*e;w.lip=.35*(1-up);mouth.visible=up>.25;w.look=lens.from;w.heed=mix(.3*up,.62,sees);w.hark=[undefined,lens.from]}}
  }
  void dt;return w
 }
 // --- Where one looks from ---
 function view(w:number,h:number,went:number){
  const tall=clip((1.2-w/h)/.6),r=run.state,n=o.still?0:s.t,put=(a:T.Vector3,c:T.Vector3,fov:number,bright:number,open=.008)=>{lens.from.copy(a);lens.to.copy(c);lens.fov=fov;lens.bright=bright;lens.open=open;lens.focus=face.lengthSq()?a.distanceTo(face):undefined}
  if(s.place==='ramp'){const k=ease(s.since/8),a=inLorry(R+.3);put(V(mix(-2.9,-1.5,k),1.42,mix(15.4,14.2,k)),V(mix(2.9,3.5,k),mix(2.25,2.3,k),mix(6.6,6.9,k)).lerp(a.setY(2.1),tall*.8),mix(mix(36,31.5,k),58,tall),1.22)}
  else if(s.place==='box'){
   // You stand in the door with him, an arm away from the snap, and when it is off you step back and let him be.
   const u=ease(s.back/2.8),at_=b.at(mix(mix(-.44,-.20,tall),mix(-.42,.18,tall),u),mix(1.60,mix(1.50,1.60,tall),u),mix(-.04,mix(.36,.58,tall),u)),to=b.at(mix(.10,.34,tall),mix(.70,.62,tall),-1.95);if(face.lengthSq())to.lerp(p.copy(calmly).add(b.at(0,-.15,0).sub(b.at(0,0,0))),1-u)
   put(at_,to,mix(mix(50,60,u),mix(66,78,u),tall),1.42,mix(.0030,.008,u))
   if(u>0&&pose){const m=V(.1,1.2,0).applyMatrix4(pose.trunk).applyMatrix4(pose.root).lerp(face,s.doing==='eats'?.55:.25);lens.to.lerp(m,.38*u)}
   // When he goes down you come up to the door and lean over it, and step back again as he gets up.
   const p_=s.phase,leans=s.doing==='gathers'?.35*ease(p_/1.25):s.doing==='rolls'?mix(.35,1,ease((p_-.2)/2.4))*(1-ease((p_-long+3.1)/2.2)):0
   if(leans>0){lens.from.lerp(b.at(mix(-.24,.18,tall),mix(1.47,1.74,tall),mix(.20,.52,tall)),leans);lens.to.lerp(b.at(mix(-.06,.02,tall),mix(.50,.40,tall),-2.05).lerp(face,.10),leans);lens.fov=mix(lens.fov,mix(49,82,tall),leans)}
   frames(tall*u,1/30)
   // You straighten up, and the lamp and what hangs from it come into the picture.
   const k=last.sees(s.doing==='eats'?s.phase:0,s.out,!!o.still);if(k>0){lens.from.lerp(b.at(mix(-.45,-.24,tall),1.565,mix(.58,.62,tall)),k);lens.to.lerp(b.at(mix(.42,.40,tall),mix(1.60,1.50,tall),-2.1),k);lens.fov=mix(lens.fov,mix(61,80,tall),k);if(s.off>0)lens.bright=1.42*last.eyes(s.off)}}
  else{
   // At his near shoulder, in the yard and along the boxes. On the ramp you go ahead of him and look up, and then he has caught up with you.
   const in_=s.place==='aisle',k=in_?1:ease((s.far-starts-.6)/4.6),front=mix(2.75,.20,k)-s.lead*k,side=mix(1.62,1.06,k),A=way.at(s.far+front),H=way.heading(s.far+front),bob=.012*clip(r.speed)*sin(s.sway*2)*(o.still?0:1)
   const a=V(A.x-side*sin(H),feel.eyes+bob,A.z-side*cos(H)),ahead=way.at(s.far+front+4.2),right=V(sin(H),0,cos(H)),to=face.clone().lerp(ahead.setY(1.42).addScaledVector(right,1.35),k*.90)
   // However narrow the picture is, his face stays in it.
   const half=Math.atan(Math.tan(mix(mix(52,56,k),mix(66,70,k),tall)*PI/360)*w/h),a0=atan2(to.z-a.z,to.x-a.x),a1=atan2(face.z-a.z,face.x-a.x),off=wrap(a1-a0),d=hypot(to.x-a.x,to.z-a.z),must=off-clip(off,-min(.34,half*.48),min(.44,half*.62)),more=cut?must:mix(must,s.turned,exp(-7*went));s.turned=more;if(more){to.x=a.x+d*cos(a0+more);to.z=a.z+d*sin(a0+more)}
   put(a,to,mix(mix(52,56,k),mix(66,70,k),tall),in_?1.42:1.30,.0024)
  }
  if(!o.still)lens.from.add(p.set(.006*sin(n*.71),.005*sin(n*1.13+1),.006*sin(n*.57+2)));lens.bright!*=1
 }
 function tick(dt:number,hd:Hand,w:number,h:number){
  s.t+=dt;s.since+=dt;s.called+=dt;s.heard+=dt;s.phase+=dt;const r=run.state,press=hd.down
  const past=(x:number)=>s.t>=x&&s.t-dt<x
  if(s.place==='ramp'){
   if(past(feel.call)){s.called=0;say('call',1,face)}if(past(feel.answer)){s.heard=0;say('answer',1)}
   follow(dt,0);if(press&&s.t>1){goes('yard');if(s.t<feel.answer){s.heard=0;say('answer',.9)}}
  }else if(s.place==='yard'){
   const down=s.far<starts+3.6,want=(press&&s.held>=rein.slow?down?feel.ramp:mix(feel.own*.94,feel.own*1.06,o.who.lively):0)*rein.pace;s.held=press?s.held+dt:0;s.stood=want?0:s.stood+dt;follow(dt,want)
   s.mine+=((press?r.speed:0)-s.mine)*min(1,dt*4);s.pull+=((press&&!down?.35:0)-s.pull)*min(1,dt*1.5);s.tight+=(max(press?s.pull*(1-rein.slack):s.pace>.2?.8*(1-.7*rein.slack):0,rein.pull*(press||s.pace>.2?1:own?.stirs?.6:.35))-s.tight)*min(1,dt*5)
   if(s.place==='yard'&&r.z<-.35)goes('aisle')
  }else if(s.place==='aisle'){
   // He knows the way from here, and you only go along with him. He is not let go before he stands in his box.
   follow(dt,feel.own*.94*mix(1,rein.pace,.5));s.mine+=(r.speed-s.mine)*min(1,dt*4);s.tight+=(max(.12,rein.pull*.8)-s.tight)*min(1,dt*3);const me=b.root.worldToLocal(p.set(r.x,0,r.z).clone());if(me.x<feel.door){goes('box')}if(s.since>1.3&&s.since-dt<=1.3)say('nicker',.8)
  }else{
   s.tight*=exp(-dt*4);s.mine*=exp(-dt*4);if(!press)s.again=true;if(s.doing!=='held')s.back+=dt
   if(s.doing==='held'){run.step(dt,0,0);run.settle(dt,-1);const u=s.phase;if(u>=undoing.click&&u-dt<undoing.click){s.free=true;say('snap',1,face)}if(u>undoing.gone){s.doing='turn';s.phase=0}}
   // The light behind you in the door falls on his face as long as you stand there with him.
   if(s.off<0)aisle.intensity=mix(12,5,ease(s.back/2.8))*meter
   else if(s.doing==='turn'){
    // The bolt goes home, and whoever shuts it has taken the rosette off his cheek: nobody rolls on that.
    // Round to the side on which he likes to lie, and over to his place while he steps.
    const e=wrap(lies()-r.heading),k=min(1,dt*1.1);r.x+=(at.x-r.x)*k;r.z+=(at.z-r.z)*k;run.step(dt,abs(e)>.5?.10:0,clip(e*1.9,-.95,.95));run.settle(dt,-1)
    if(abs(e)<.05&&hypot(at.x-r.x,at.z-r.z)<.05){s.doing='smells';s.phase=0;say('blow',.8,face)}if(s.phase-dt<1&&s.phase>=1){b.open(0);say('bolt',1);if(won)won.mesh.visible=false}}
   else if(s.doing==='smells'){run.step(dt,0,0);if(s.phase>feel.smells){s.doing='scrapes';s.phase=0;say('scrape',1)}}
   else if(s.doing==='scrapes'){run.step(dt,0,0);if(s.phase>feel.scrapes){s.doing='gathers';s.phase=0}}
   else if(s.doing==='gathers'){run.step(dt,0,0);if(s.phase>1.25){s.doing='rolls';s.phase=0}}
   else if(s.doing==='rolls'){const u=s.phase;for(const [x,k,v] of [[1.6,'down',1],[2.95,'down',.7],[4.4,'grunt',.8],[5.5,'grunt',.6],[8.3,'blow',.7],[long-1.6,'up',1]] as const)if(u>=x&&u-dt<x)say(k,v,face);
    if(u>long){owes=0;s.doing='shakes';s.phase=0;say('shake',1,face)}}
   else if(s.doing==='shakes'){
    if(s.phase>2.2){s.doing='eats';s.phase=s.bite=0;say('blow',1,face)}}
   else{
    s.bite+=dt;if(s.phase-dt<1.2&&s.phase>=1.2)say('eats',1)
    // One more hold: the hand goes up to the lamp. Whoever lets go too soon takes it down again, and whoever does nothing has it done for him.
    if(s.off<0){const goes=press&&s.again&&s.phase>feel.eats||s.phase>feel.alone;s.out=clip(s.out+(goes?dt/feel.takes:-dt/.8));if(s.out>=1){s.off=0;say('click',1)}}
    else{const was=s.off,at=(x:number)=>was<x&&s.off>=x;s.off+=dt;if(at(feel.moon))say('rolls',1);if(at(feel.shuts+.12))say('dark',1);if(at(feel.dark)&&!s.end){s.end=true;say('home',1)}}}
   if(s.since>.9&&s.since-dt<=.9)say('nicker',.6)
  }
  s.lead+=(rein.ahead*clip(r.speed/.5)-s.lead)*min(1,dt*1.4);s.pace=r.speed;s.sway+=s.mine*dt*2*PI/1.45
  {const w_=wish(dt),hall=s.place!=='box'||s.doing==='held'||s.doing==='turn';pose=l.pose(s.t,calm(dt,own&&hall?led(w_,own,{t:s.t,seed:o.who.seed,going:clip(run.state.speed/.6),you:lens.from}):w_))};face.set(1.20,1.80,0).applyMatrix4(pose.face).applyMatrix4(pose.root);ring.copy(chin).applyMatrix4(pose.face).applyMatrix4(pose.root)
  if(cut)calmly.copy(face);else calmly.lerp(face,1-exp(-dt*3));view(w,h,dt)
  if(s.off>=0){
   // The wire glows for a moment longer. Then there is what comes in from the yard, a strip as broad as the door is open.
   const glow=exp(-s.off*17),gap=1-ease((s.off-feel.moon)/(feel.shuts-feel.moon)),in_=ease((s.off-.10)/.6)*Number(s.off<feel.shuts);spot.intensity=over_.power*near*glow;coat.bed(p_glow.copy(glows_).multiplyScalar(max(.0001,glow)));aisle.intensity=5*meter*glow;hung.burn(.75*glow,glow);last.open(gap);for(const [m,was] of depths)m.color.copy(was).multiplyScalar(mix(.06,1,glow))
   set.shine({...inside,tone:[.0085*glow,.0085*glow,.0105*glow],pane:[.0002*glow,.0002*glow,.0003*glow],around:[night.around[0]*glow+.010*gap*in_,night.around[1]*glow+.013*gap*in_,night.around[2]*glow+.022*gap*in_],lamp:night.lamp*glow})
   // At night nobody sees that hay is green or leather is red. The moon has a colour and the eye has none left.
   const blind=ease((s.off-.06)/.5);for(const [m,was,at_] of pale)m.setRGB(mix(was.r,at_[0],blind),mix(was.g,at_[1],blind),mix(was.b,at_[2],blind))
   amber.intensity=over_.moon*meter*max(glow,.62*gap*in_)
   lamp.color.setRGB(...light.moon);lamp.angle=.42;lamp.position.copy(b.at(-1.5,2.5,4.4));lamp.target.position.copy(b.at(.42,1.08,-1.55));lamp.intensity=50*meter*in_*(gap>.002?1:0)
  }
  const outdoors=s.place==='ramp'||s.place==='yard'
  if(outdoors){amber.intensity=light.blink*yd.blinks(s.t);yd.step(s.t,lens.from);yd.ground(l,pose.root);if(s.t>.4)them.step(dt,lens.from,o.few?w/h:2.2,true)
   // The moon goes along with him, or he would walk out of his shadow.
   // From his shoulder one sees the side that the lamp does not reach. There the moon has to do, and what falls out of the lorry behind him.
   const by=s.place==='yard'?ease((s.far-starts-1.5)/4):0;set.sun.intensity=light.moonlight*meter*(1+1.5*by);lamp.target.position.copy(inLorry(R-1.1,0,.4)).lerp(p.set(r.x,1.5,r.z),by);lamp.intensity=light.lorry*meter*(1+2.6*by)
   set.sun.target.position.set(r.x,1.2+r.y,r.z);set.sun.position.copy(set.sun.target.position).add(p.set(-6.4,6.2,1.6));set.sun.target.updateMatrixWorld()
  }else{bed.root.visible=true;them.step(dt,face,o.few?w/h:2.2,true)}
  // Warm air, and more of it when he calls.
  const every=s.called<1.7?.5:r.speed>.4?1.5:2.6,was=s.breath;s.breath+=dt/every;const ph=s.breath%1,big=s.called<1.7?1.5:outdoors?1:.35;if(Math.floor(was*every*30)!==Math.floor(s.breath*every*30)&&ph<.42)for(const z of [-.055,.055]){nose.set(1.385,1.475,z).applyMatrix4(pose.face).applyMatrix4(pose.root);out.set(.70,-.62,z*4).transformDirection(pose.face).transformDirection(pose.root);steam.puff(nose,out,big*sin(PI*ph/.42),r.speed)}
  if(s.place==='box')straw(dt)
  chaff.step(dt);steam.lit(outdoors?1.15:s.off<0?.5:.5*exp(-s.off*17)+.22*Number(s.off<feel.shuts)*(1-ease((s.off-feel.moon)/(feel.shuts-feel.moon))));steam.step(dt)
 }
 // The bed under him, and what goes up out of it: the faster he goes into it, the more.
 function straw(dt:number){
  into.copy(b.root.matrixWorld).invert();const d=s.doing,u=s.phase,rolling=d==='rolls',now=him.of(pose!,into,dt),glow=s.off<0?1:exp(-s.off*17);bed.step(dt,now)
  chaff.lamp(b.at(...over_.at),way_.set(1,.74,.44),over_.dust*meter*glow)
  // What goes up is chaff that one sees singly, and a haze so thin that he is seen through it. As thick as it was it was smoke.
  if(rolling)for(const {p:c,r:R,v} of now){
   const fast=v.length(),deep=bed.at(c.x,c.z)-(c.y-R);if(deep<-.03||fast<.25)continue
   // How much of him, how fast.
   const does=dt*R*min(fast,3)**1.5,out=way_.copy(v).setY(0)
   for(owes+=does*26;owes>1;owes-=1)bed.toss(V(c.x+(any()-.5)*2*R,bed.at(c.x,c.z)+.02,c.z+(any()-.5)*2.4*R),V(out.x*.8+(any()-.5)*1.6,.9+1.9*any()*min(1.4,fast),out.z*.8+(any()-.5)*1.6))
   for(sheds+=does*44;sheds>1;sheds-=1){const at_=b.at(c.x+(any()-.5)*2.4*R,bed.at(c.x,c.z)+.05+.10*any(),c.z+(any()-.5)*2.6*R),push=V((any()-.5)*.7,.35+.75*any()*min(1.5,fast),(any()-.5)*.7);chaff.hang(at_,push,.24+.46*any(),2.9,.022+.026*any(),.5);for(let i=0;i<4;i++)chaff.glint(at_,push,3+i*.4)}
  }
  // Out of the coat all over him at once. It stands round him as one cloud, thickest over the back, and hangs there
  // when he has long stopped.
  if(d==='shakes'){const {sway}=shakes(u),wave=sway[3]/.080,c=cos(run.state.heading),n=sin(run.state.heading),r=run.state
   for(sheds+=dt*80*(.45+.55*abs(wave))*ease(u/.25)*(1-ease((u-1.35)/.5));sheds>1;sheds-=1){const x=mix(1.0,-1.0,clip(.55*u+1.15*any()-.35)),e=any()<.5?-1:1,neck_=clip((x-.45)/.5),y=mix(.85+.70*any()**.6,1.35+.55*any(),neck_),z=e*mix(.30,.12,neck_)*(.6+.6*any()),at_=V(r.x+x*c+z*n,y,r.z-x*n+z*c),push=V(n*e*.55,.10+.28*any(),c*e*.55);chaff.hang(at_,push,.50+.40*any(),3.6,.012+.008*any(),.62);for(let i=0;i<3;i++)chaff.glint(at_,push.clone().multiplyScalar(1.8),2.5+2*any())}}
  loose_.step(d==='shakes'?u:-1)
  stuck.step(p_=>{inBox.copy(p_).applyMatrix4(into);return rolling?bed.at(inBox.x,inBox.z)-inBox.y:-1},d==='shakes'?u:d==='eats'?9:-1,(from,out)=>{bed.toss(inBox.copy(from).applyMatrix4(into),way_.copy(out).transformDirection(into).multiplyScalar(.8+1.4*any()).add(V((any()-.5)*.8,.5+any(),(any()-.5)*.8)))})
 }
 // The arm, the fist and the rope, from the ramp to his box. There one hand goes up to the snap, opens it and takes it down with it.
 const inHand=new T.Matrix4(),took=V(),aims=V();let has=false
 function hold(){
  last.lay(s.t,s.place==='box'?s.out:0,s.off,set.camera,lens,wide)
  const stands=s.place==='box'&&s.doing==='held',on=s.place==='yard'||s.place==='aisle'||stands;hands.show(on);rope.mesh.visible=snap.visible=on;if(!on||s.place==='ramp'){darkOwn();return}
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=wide;c.lookAt(lens.to);c.updateMatrixWorld();const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(c.quaternion)
  const q=unclips(stands?s.phase:0),at0=fist(c),own_at=own_[s.place];palm.copy(lens.from).add(cam(at0[0],at0[1]+.006*sin(s.sway*2),at0[2]));hands.lit(own_at.moon,own_at.warm,meter,stands||s.place==='aisle'?.6:0)
  const far=ring.distanceTo(palm);if(!stands&&far>feel.rope)palm.addScaledVector(p.subVectors(ring,palm).normalize(),min(.24,far-feel.rope))
  // Up along the rope until the snap is in the fist. When it is open the hand comes back with it, lower than it was, and then both go.
  aims.copy(ring);if(q.grip>0){took.copy(q.off?took:ring).addScaledVector(p.set(0,q.off?0:-.108,0),1);aims.copy(q.off?aims:ring);const rest=palm.clone();palm.lerp(took,q.grip);if(q.off)palm.lerp(rest.add(cam(-.03,-.07,.02)),q.draws)}
  if(q.gone)palm.add(cam(.04,-.46,.10).multiplyScalar(q.gone))
  if(q.off)aims.copy(palm).add(cam(-.10,.30,-.40));else aims.y+=.10*q.grip
  hands.turn(aims,palm,mix(s.tight,1,q.grip))
  const spare_=hands.lay(s.t,mix(s.tight,1,q.press),q.gone,s.sway),at_=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(hand.matrix)
  if(q.off&&has)snap.matrix.multiplyMatrices(hand.matrix,inHand)
  else{
   const pull=p.subVectors(at_(.004,.05,-.006),ring).normalize().multiplyScalar(.35+s.tight).add(V(0,-.8*(1-s.tight),0)).normalize();turn.setFromUnitVectors(V(0,-1,0),pull);snap.matrix.compose(ring.clone().addScaledVector(pull,.014),turn,V(1,1,1))
   inHand.copy(hand.matrix).invert().multiply(snap.matrix);has=true
  }
  snap.matrixWorldNeedsUpdate=true
  // The end of the rope is fast to the snap, whoever has that. Near the fist it goes straight in.
  const start=V(0,-.088,0).applyMatrix4(snap.matrix),into=at_(.004,mix(.056,-.012,q.grip),-.006),swing=hands.swing(s.t,start,palm),d=start.distanceTo(into);rope.set(start,into,at_(.004,mix(-.030,-.040,q.grip),-.006),d*mix(mix(1.06,1.003,ease(s.tight*1.6)),1.001,q.grip),swing.add(V(.05,0,.02)).multiplyScalar(1-q.grip),spare_,s.t)
 }
 {const a=over.at(starts);run.state.x=a.x;run.state.z=a.z;run.state.y=ground(a.x,a.z);run.feet.forEach((f,i)=>{const c=cos(heading),n=sin(heading),x=(i%2?.76:-.65),z=(i<2?-1:1)*.146;f.at.set(a.x+x*c+z*n,0,a.z-x*n+z*c);f.at.y=ground(f.at.x,f.at.z)})}
 // The others are led in while he is still outside, so that nobody has to wait for them at the cut.
 them.face(b);them.sit(o.others,true);them.show(false)
 goes('ramp')
 return {
  horse:l,yard:yd,box:b,bed,lens,row:them,lights:{spot,amber,lamp,aisle},get state(){return s},get run(){return run},get pose(){return pose},hand,snap,
  step(dt:number,hd:Hand,w:number,h:number){wide=w/h;for(let left=min(dt,.25);left>1e-5;left-=1/30)tick(min(left,1/30),hd,w,h);hold();if(pose&&(s.place==='aisle'||s.place==='box'))set.ground(l,pose)},
  // To a place of the way, for pictures.
  to(place:Place,far?:number){goes(place);if(far!==undefined){const a=way.at(far);s.far=far;const n=runner({x:a.x,z:a.z,heading:way.heading(far),k:1,ground:s.place==='yard'?ground:()=>0});n.state.speed=1.2;run=n}},
  draw(w:number,h:number){set.draw(lens,w,h,cut);cut=false},
  dispose(){darkOwn();for(const x of hidden.splice(0))x.visible=true;for(const c of copies)c.dispose();them.dispose();bed.dispose();pile.dispose();stuck.dispose();shape.dispose();loose_.dispose();coat.dispose();doorway.value.copy(gloom);steam.dispose();chaff.dispose();rope.dispose();last.dispose();if(old)old.visible=true;lane.dispose();far.dispose();within.dispose();black.dispose();hung.dispose();yd.dispose();b.dispose();set.world.remove(spot,spot.target,amber,lamp,lamp.target,aisle,snap,hay);hands.dispose();for(const x of [spot,amber,lamp,aisle])x.dispose();l.head.remove(collar,mouth);if(won){l.head.remove(won.mesh);won.dispose()};set.remove(l);set.sun.visible=true;delete set.world.userData.dark}
 }
}
void sign;void max

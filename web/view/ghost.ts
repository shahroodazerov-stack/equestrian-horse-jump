// A second pair in the ring beside yours. In the country and against the clock it is your
// own best ride, drawn pale. At home it is somebody who came to ride against you: a horse and a rider like any
// other, in their own coat and jacket, where they were at this second of their round.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {subject} from '../broadcast'
import {thrifty} from '../lite'
import {clip,withDetail} from '../mesh'
import {pair} from '../pair'
import {friend,ready,type Friend} from '../show/honour/company'
import type {Placed} from '../show/honour/when'
import {beside} from './beside'
type Switched={defines?:Record<string,unknown>}
// A part of the guest: what it is made of, and what it is drawn with while he comes or goes.
type Kept=Map<T.Material,T.Material>
type Coat={o:T.Mesh,whole:T.Material,faint?:T.Material,much:number,under?:T.Mesh,order:number}
// What a replay knows of him as it knows it of your own horse.
export type Ridden={touchdown:number,prepared:number,look:{head:number,eye:number},version:number,shoes?:number[]}
void ready()
export function ghost(){
 let comparison:ReturnType<typeof pair>|undefined,who:Friend|undefined,name='',own=new Map<T.Material,T.Material>(),depths=new Map<T.Material,T.Material>(),coats:Coat[]=[],warmed=0,seen=0,abreast=beside(),at=new Float32Array(0),then=0
 // Your own best ride is the same pair in the same coat, and one looks through it. First only
 // its depth is drawn, so that no leg shows through a flank, and the mark that the shutter
 // holds a pair still by (`tagSubject` in broadcast.ts). Then its colours go over that. A guest
 // is drawn the same way for the third of a second in which he comes or goes.
 const mix=(m:T.Material,a:T.BlendingSrcFactor,b:T.BlendingDstFactor,c:T.BlendingSrcFactor,d:T.BlendingDstFactor)=>Object.assign(m,{blending:T.CustomBlending,blendSrc:a,blendDst:b,blendSrcAlpha:c,blendDstAlpha:d})
 const copy=(from:T.Material)=>{
  const m=from.clone(),on=(from as Switched).defines;if(on)(m as Switched).defines={...on}
  m.onBeforeCompile=from.onBeforeCompile;m.customProgramCacheKey=from.customProgramCacheKey;m.userData=from.userData;return m
 }
 const faint=(from:T.Material,own:Kept)=>{let m=own.get(from);if(!m){m=copy(from);m.transparent=true;m.depthWrite=false;mix(m,T.SrcAlphaFactor,T.OneMinusSrcAlphaFactor,T.ZeroFactor,T.OneFactor);own.set(from,m)}return m}
 const deep=(from:T.Material,depths:Kept)=>{let m=depths.get(from);if(!m){m=copy(from);m.transparent=true;m.depthWrite=true;m.opacity=.5;mix(m,T.ZeroFactor,T.OneFactor,T.OneFactor,T.ZeroFactor);depths.set(from,m)}return m}
 const beneath=(o:T.Mesh,from:T.Material,depths:Kept)=>{
  // A clone would write out all that a part keeps for others and read it in again.
  const kept=o.userData;o.userData={};const under=o.clone(false) as T.Mesh;o.userData=kept;under.material=deep(from,depths);under.position.set(0,0,0);under.quaternion.identity();under.scale.set(1,1,1);under.castShadow=false
  if(o.morphTargetInfluences)under.morphTargetInfluences=o.morphTargetInfluences
  under.renderOrder=8;return under
 }
 // How much of the guest is there. All of him wears what everybody wears.
 function wears(much:number,coats:Coat[]){
  for(const c of coats){
   const all=much>=1||!c.faint;c.o.material=all?c.whole:c.faint!;c.o.renderOrder=all?c.order:9;if(c.under)c.under.visible=!all
   if(c.faint)c.faint.opacity=c.much*much
  }
 }
 function show(sc:T.Scene,model:T.Object3D,course:Course,s?:Float32Array,player?:Float32Array,turn?:number,eye?:T.Vector3,ridden?:Ridden){
  const dt=!player||player[0]<then?0:Math.min(1,(player[0]-then)/120);then=player?.[0]??0
  if(!s||!player){
   if(comparison)comparison.root.visible=false
   seen=0;return
  }
  const gap=Math.hypot(s[1]-player[1],s[2]-player[2])
  if(!comparison)prepare(sc,model,course)
  const actor=comparison!
  // Beside your own horse in a replay he is where the picture was planned with him.
  if(who&&ridden){seen=1;wears(1,coats);actor.root.visible=true;actor.pose(s,s[0]/120,0,ridden.touchdown,false,ridden.prepared,turn,ridden.look,ridden.version,ridden.shoes);return}
  if(who){
   // As close as in most of these the two ride side by side, see beside.ts. Two horses are
   // never in one place, and nobody has a horse before the lens: then the guest goes for a
   // third of a second and comes back.
   const {by,clear}=abreast(course,s,player);if(at.length!==s.length)at=new Float32Array(s.length)
   at.set(s);at[1]+=by*Math.cos(s[3]);at[2]-=by*Math.sin(s[3])
   const free=clear&&(!eye||open(at,player,eye))
   // Before the start he has been beside you all along, so he does not come: he is there. His
   // first picture is already drawn the other way, and the card has it ready for the ride.
   seen=player[25]<0&&(!warmed||!dt)?+free:clip(seen+(free?3:-5)*dt);actor.root.visible=seen>.02;if(!actor.root.visible)return
   wears(warmed++?seen:Math.min(seen,.999),coats)
   actor.pose(at,s[0]/120,0,Infinity,false,1,turn);return
  }
  // Not on top of you, and never between you and the lens.
  const goal=gap>2.3&&(!eye||open(s,player,eye))?clip((gap-2.3)/1.6)*clip((75-gap)/25):0
  seen=goal>seen?Math.min(goal,seen+3*dt):Math.max(goal,seen-5*dt)
  actor.root.visible=seen>.02
  if(!actor.root.visible)return
  for(const m of own.values())m.opacity=.85*seen
  actor.pose(s,s[0]/120,0,Infinity,false,1,turn)
 }
 // Whether the lens sees you: the guest is beside the line to your horse, or behind him.
 function open(s:Float32Array,p:Float32Array,eye:T.Vector3){
  const ax=eye.x,ay=-eye.z,dx=p[1]-ax,dy=p[2]-ay,l=Math.max(.1,Math.hypot(dx,dy)),u=s[1]-ax,v=s[2]-ay,along=(u*dx+v*dy)/l,off=Math.abs(u*dy-v*dx)/l
  return along>l-1.5||along>3.2&&off>1.15||along<-2
 }
 const keyOf=(guest?:Placed)=>guest?guest.name+'/'+guest.horse:''
 function guestIn(sc:T.Scene,model:T.Object3D,course:Course,guest:Placed,taken:string[]=[],light?:T.Data3DTexture,close=false){
  const who=friend(sc,model,course,guest,taken,light,close),own:Kept=new Map(),depths:Kept=new Map(),coats:Coat[]=[],{root}=who.actor
  // What he fades with is his own, because yours must not. Whoever stands opposite before a round
  // never fades, and for him that would be every shader of a pair once more, some of them twice.
  const parts:T.Mesh[]=[];root.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))parts.push(o)})
  for(const o of parts){
   const whole=o.material as T.Material,c:Coat={o,whole,...(close?{}:{faint:faint(whole,own)}),much:whole.opacity,order:o.renderOrder};o.userData={...o.userData,through:true,...(c.faint?{faint:c.faint}:{})}
   if(c.faint&&!whole.transparent){c.under=beneath(o,whole,depths);c.under.visible=false;o.add(c.under)}
   coats.push(c)
  }
  subject(root);root.visible=false
  return {name:keyOf(guest),who,own,depths,coats}
 }
 // Whoever rides beside you next time is made while you read how it went. They wait hidden, and
 // `prepare` finds them there.
 let next:ReturnType<typeof guestIn>|undefined
 function ahead(sc:T.Scene,model:T.Object3D,course:Course,guest:Placed,taken?:string[],light?:T.Data3DTexture):T.Object3D|undefined{
  const key=keyOf(guest);if(key===name&&comparison||next?.name===key)return
  if(next)leave(next)
  next=guestIn(sc,model,course,guest,taken,light);return next.who.actor.root
 }
 function prepare(sc:T.Scene,model:T.Object3D,course:Course,guest?:Placed,taken:string[]=[],light?:T.Data3DTexture,close=false){
  const key=keyOf(guest)
  if(comparison&&key===name&&(close||!who||coats[0]?.faint))return
  gone(true);name=key
  if(guest){
   const made=next?.name===key?next:guestIn(sc,model,course,guest,taken,light,close);if(made===next)next=undefined
   who=made.who;own=made.own;depths=made.depths;coats=made.coats;comparison=who.actor;return
  }
  comparison=withDetail(true,()=>pair(model,0,2,true,course))
  comparison.root.visible=false
  const parts:T.Mesh[]=[];comparison.root.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))parts.push(o)})
  for(const o of parts){
   const from=o.material as T.Material,under=beneath(o,from,depths)
   o.castShadow=false;o.renderOrder=9;o.userData={...o.userData,through:true};o.material=faint(from,own);o.add(under)
  }
  thrifty(comparison.root)
  sc.add(comparison.root)
 }
 // The next one who rides beside you wears the same kinds of cloth, but the shaders of a kind go with the
 // last material that has them. So the materials stay for as long as the ring does.
 let left:T.Material[]=[]
 // `clear` where the ring stays and only the pair goes. Otherwise the ring has taken all of
 // it down already.
 function leave({who,own,depths,coats}:{who:Friend,own:Kept,depths:Kept,coats:Coat[]}){
  wears(1,coats);for(const c of coats)c.under?.removeFromParent()
  who.drop(m=>left.push(m));left.push(...own.values(),...depths.values())
 }
 function gone(clear=false){
  if(clear&&who)leave({who,own,depths,coats})
  else if(clear)comparison?.root.removeFromParent()
  if(!who||!clear)for(const m of [...own.values(),...depths.values()])m.dispose()
  if(!clear){for(const m of [...left,...next?.own.values()??[],...next?.depths.values()??[]])m.dispose();left=[];next=undefined}
  own=new Map();depths=new Map();coats=[];comparison=who=undefined;name='';seen=then=warmed=0;abreast=beside()
 }
 return {show,prepare,ahead,get root(){return comparison?.root},hide(){if(comparison)comparison.root.visible=false;seen=0},gone}
}

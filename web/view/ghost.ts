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
void ready()
export function ghost(){
 let comparison:ReturnType<typeof pair>|undefined,who:Friend|undefined,name='',own=new Map<T.Material,T.Material>(),depths=new Map<T.Material,T.Material>(),seen=0,abreast=beside(),at=new Float32Array(0),then=0
 // Your own best ride is the same pair in the same coat, and one looks through it. First only
 // its depth is drawn, so that no leg shows through a flank, and the mark that the shutter
 // holds a pair still by (`tagSubject` in broadcast.ts). Then its colours go over that.
 const mix=(m:T.Material,a:T.BlendingSrcFactor,b:T.BlendingDstFactor,c:T.BlendingSrcFactor,d:T.BlendingDstFactor)=>Object.assign(m,{blending:T.CustomBlending,blendSrc:a,blendDst:b,blendSrcAlpha:c,blendDstAlpha:d})
 const copy=(from:T.Material)=>{
  const m=from.clone(),on=(from as Switched).defines;if(on)(m as Switched).defines={...on}
  m.onBeforeCompile=from.onBeforeCompile;m.customProgramCacheKey=from.customProgramCacheKey;m.userData=from.userData;return m
 }
 function show(sc:T.Scene,model:T.Object3D,course:Course,s?:Float32Array,player?:Float32Array,turn?:number,eye?:T.Vector3){
  const dt=!player||player[0]<then?0:Math.min(1,(player[0]-then)/120);then=player?.[0]??0
  if(!s||!player){
   if(comparison)comparison.root.visible=false
   seen=0;return
  }
  const gap=Math.hypot(s[1]-player[1],s[2]-player[2])
  if(!comparison)prepare(sc,model,course)
  const actor=comparison!
  if(who){
   // As close as in most of these the two ride side by side, see beside.ts. Two horses are
   // never in one place, and nobody has a horse before the lens: then the guest goes for a
   // third of a second and comes back.
   const {by,clear}=abreast(course,s,player);if(at.length!==s.length)at=new Float32Array(s.length)
   at.set(s);at[1]+=by*Math.cos(s[3]);at[2]-=by*Math.sin(s[3])
   seen=clip(seen+(clear&&(!eye||open(at,player,eye))?3:-5)*dt)
   actor.root.visible=seen>.02;if(!actor.root.visible)return
   for(const m of own.values())m.opacity=seen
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
 function prepare(sc:T.Scene,model:T.Object3D,course:Course,guest?:Placed,taken:string[]=[],light?:T.Data3DTexture){
  const key=guest?guest.name+'/'+guest.horse:''
  if(comparison&&key===name)return
  gone(true);name=key
  if(guest){
   who=friend(sc,model,course,guest,taken,light);comparison=who.actor
   // Materials of its own, because this pair fades and yours must not. The dots of the
   // hash close up entirely as soon as it is all there. A copy forgets the switches of the
   // shader, and without them a coat is not drawn at all.
   comparison.root.traverse(o=>{
    if(!(o instanceof T.Mesh)||Array.isArray(o.material))return
    const from=o.material as T.Material;let m=own.get(from)
    if(!m){m=copy(from);m.alphaHash=true;own.set(from,m)}
    o.material=m
   })
   subject(comparison.root);comparison.root.visible=false;return
  }
  comparison=withDetail(true,()=>pair(model,0,2,true,course))
  comparison.root.visible=false
  const parts:T.Mesh[]=[];comparison.root.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))parts.push(o)})
  for(const o of parts){
   const from=o.material as T.Material;let m=own.get(from),deep=depths.get(from)
   if(!m){m=copy(from);m.transparent=true;m.depthWrite=false;mix(m,T.SrcAlphaFactor,T.OneMinusSrcAlphaFactor,T.ZeroFactor,T.OneFactor);own.set(from,m)}
   if(!deep){deep=copy(from);deep.transparent=true;deep.depthWrite=true;deep.opacity=.5;mix(deep,T.ZeroFactor,T.OneFactor,T.OneFactor,T.ZeroFactor);depths.set(from,deep)}
   o.castShadow=false;const under=o.clone(false) as T.Mesh;under.material=deep;under.position.set(0,0,0);under.quaternion.identity();under.scale.set(1,1,1)
   if(o.morphTargetInfluences)under.morphTargetInfluences=o.morphTargetInfluences
   under.renderOrder=8;o.renderOrder=9;o.userData={...o.userData,through:true};o.material=m;o.add(under)
  }
  thrifty(comparison.root)
  sc.add(comparison.root)
 }
 // `clear` where the ring stays and only the pair goes. Otherwise the ring has taken all of
 // it down already.
 function gone(clear=false){
  if(clear&&who){const back=new Map([...own].map(([a,b])=>[b,a]));comparison!.root.traverse(o=>{if(o instanceof T.Mesh)o.material=back.get(o.material as T.Material)??o.material});who.drop()}
  else if(clear)comparison?.root.removeFromParent()
  for(const m of [...own.values(),...depths.values()])m.dispose()
  own=new Map();depths=new Map();comparison=who=undefined;name='';seen=then=0;abreast=beside()
 }
 return {show,prepare,get root(){return comparison?.root},hide(){if(comparison)comparison.root.visible=false;seen=0},gone}
}

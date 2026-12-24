// A second pair in the ring beside yours. In the country it is your own best ride, drawn
// pale. At home it is somebody who came to ride against you: a horse and a rider like any
// other, in their own coat and jacket, where they were at this second of their round.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {thrifty} from '../lite'
import {clip,withDetail} from '../mesh'
import {pair} from '../pair'
import {friend,ready,type Friend} from '../show/honour/company'
import type {Placed} from '../show/honour/when'
import {beside} from './beside'
type Switched={defines?:Record<string,unknown>}
void ready()
export function ghost(){
 let comparison:ReturnType<typeof pair>|undefined,who:Friend|undefined,name='',own=new Map<T.Material,T.Material>(),seen=0,abreast=beside(),at=new Float32Array(0),then=0
 const ghostInk=new T.MeshBasicMaterial({color:0x87f7fc,transparent:true,opacity:.27,depthWrite:false})
 // A single, depth-tested material keeps the ghost visually distinct. Fade
 // it at overlap so the player and the flags stay legible during a jump.
 function show(sc:T.Scene,model:T.Object3D,course:Course,s?:Float32Array,player?:Float32Array,turn?:number,eye?:T.Vector3){
  const dt=!player||player[0]<then?0:Math.min(1,(player[0]-then)/120);then=player?.[0]??0
  // Over the finish the round is at its end. The horse canters on and is gone in a few strides.
  if(!s&&player&&who&&seen>0&&at.length){
   seen=clip(seen-2.6*dt);comparison!.root.visible=seen>.02
   at[1]+=6.5*dt*Math.sin(at[3]);at[2]+=6.5*dt*Math.cos(at[3]);for(const m of own.values())m.opacity=seen
   if(seen>.02)comparison!.pose(at,at[0]/120,0,Infinity,false,1,turn);return
  }
  if(!s||!player||course.mode!==2&&!who){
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
  actor.root.visible=gap>2.3&&gap<75
  if(!actor.root.visible)return
  ghostInk.opacity=.23*clip((gap-2.3)/2.2)*clip((75-gap)/25)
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
    if(!m){m=from.clone();const on=(from as Switched).defines;if(on)(m as Switched).defines={...on};m.onBeforeCompile=from.onBeforeCompile;m.customProgramCacheKey=from.customProgramCacheKey;m.userData=from.userData;m.alphaHash=true;own.set(from,m)}
    o.material=m
   })
   comparison.root.visible=false;return
  }
  comparison=withDetail(true,()=>pair(model,0,2,true,course))
  comparison.root.visible=false;thrifty(comparison.root)
  comparison.root.traverse(o=>{
   if(o instanceof T.Mesh){o.material=ghostInk;o.castShadow=o.receiveShadow=false}
  })
  sc.add(comparison.root)
 }
 // `clear` where the ring stays and only the pair goes. Otherwise the ring has taken all of
 // it down already.
 function gone(clear=false){
  if(clear&&who){const back=new Map([...own].map(([a,b])=>[b,a]));comparison!.root.traverse(o=>{if(o instanceof T.Mesh)o.material=back.get(o.material as T.Material)??o.material});who.drop()}
  else if(clear)comparison?.root.removeFromParent()
  for(const m of own.values())m.dispose()
  own=new Map();comparison=who=undefined;name='';seen=then=0;abreast=beside()
 }
 return {show,prepare,get root(){return comparison?.root},hide(){if(comparison)comparison.root.visible=false;seen=0},gone}
}

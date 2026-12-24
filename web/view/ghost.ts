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
void ready()
export function ghost(){
 let comparison:ReturnType<typeof pair>|undefined,who:Friend|undefined,name='',own=new Map<T.Material,T.Material>(),seen=0
 const ghostInk=new T.MeshBasicMaterial({color:0x87f7fc,transparent:true,opacity:.27,depthWrite:false})
 // A single, depth-tested material keeps the ghost visually distinct. Fade
 // it at overlap so the player and the flags stay legible during a jump.
 function show(sc:T.Scene,model:T.Object3D,course:Course,s?:Float32Array,player?:Float32Array,turn?:number,eye?:T.Vector3){
  if(!s||!player||course.mode!==2&&!who){
   if(comparison)comparison.root.visible=false
   seen=0;return
  }
  const gap=Math.hypot(s[1]-player[1],s[2]-player[2])
  if(!comparison)prepare(sc,model,course)
  const actor=comparison!
  if(who){
   // Two horses cannot be in one place, and nobody rides with a horse before his eyes. So
   // the guest is only there where neither is the case, and comes and goes in a third of a second.
   const free=gap>2.9&&(!eye||past(s,player,eye)>1.7)?1:0
   seen=clip(seen+(free?.05:-.09))
   actor.root.visible=seen>.02;if(!actor.root.visible)return
   for(const m of own.values())m.opacity=seen
   actor.pose(s,s[0]/120,0,Infinity,false,1,turn);return
  }
  actor.root.visible=gap>2.3&&gap<75
  if(!actor.root.visible)return
  ghostInk.opacity=.23*clip((gap-2.3)/2.2)*clip((75-gap)/25)
  actor.pose(s,s[0]/120,0,Infinity,false,1,turn)
 }
 // Metres from the guest to the line between the lens and your horse.
 function past(s:Float32Array,p:Float32Array,eye:T.Vector3){
  const ax=eye.x,ay=-eye.z,dx=p[1]-ax,dy=p[2]-ay,l=Math.max(.1,dx*dx+dy*dy),t=clip(((s[1]-ax)*dx+(s[2]-ay)*dy)/l)
  return Math.hypot(s[1]-ax-t*dx,s[2]-ay-t*dy)
 }
 function prepare(sc:T.Scene,model:T.Object3D,course:Course,guest?:Placed,taken:string[]=[],light?:T.Data3DTexture){
  const key=guest?guest.name+'/'+guest.horse:''
  if(comparison&&key===name)return
  gone(true);name=key
  if(guest){
   who=friend(sc,model,course,guest,taken,light);comparison=who.actor
   // Materials of its own, because this pair fades and yours must not. The dots of the
   // hash close up entirely as soon as it is all there.
   comparison.root.traverse(o=>{
    if(!(o instanceof T.Mesh)||Array.isArray(o.material))return
    const from=o.material as T.Material;let m=own.get(from)
    if(!m){m=from.clone();m.onBeforeCompile=from.onBeforeCompile;m.customProgramCacheKey=from.customProgramCacheKey;m.userData=from.userData;m.alphaHash=true;own.set(from,m)}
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
  own=new Map();comparison=who=undefined;name='';seen=0
 }
 return {show,prepare,get root(){return comparison?.root},hide(){if(comparison)comparison.root.visible=false;seen=0},gone}
}

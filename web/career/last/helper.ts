// The people of the yard in the ring: Tomek with the saddle, Hanneke with the rug. They are
// the figures of web/people/cast-body.ts with a pose of their own from body.ts. Each has a
// line of the stage to itself, so nothing here touches the public.
import * as T from 'three'
import {body as figure,packOf,type Body as Figure} from '../../people/cast-body'
import type {Star} from '../../people/cast'
import {bones,carrier} from '../../people/crowd-pack'
import type {Frame} from '../../people/ride-fall'
import {V,afoot,clip,type Doing} from './body'
const wide=64,id=(n:string)=>bones.indexOf(n)
const B=Object.fromEntries(bones.map((b,i)=>[b,i])) as Record<string,number>
export type Mien=Partial<Record<'joy'|'worry'|'warm'|'cold'|'hurt'|'blink',number>>
const miens=['joy','worry','warm','cold','hurt','blink'] as const
const basis=new T.Matrix4(),x=V(),y=V(),z=V()
// The turn that takes a bone and the plane of its joint from rest to where they are now.
function turned(d0:T.Vector3,n0:T.Vector3,d1:T.Vector3,n1:T.Vector3){
 const of=(d:T.Vector3,n:T.Vector3)=>{y.copy(d).normalize();z.copy(n).addScaledVector(y,-n.dot(y)).normalize();x.crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(basis.makeBasis(x,y,z))}
 const a=of(d0,n0);return of(d1,n1).multiply(a.invert())
}
export type Helper=ReturnType<typeof helper>
export function helper(scene:T.Scene,who:Star,live:Record<string,T.IUniform>,low:boolean){
 const pack=packOf(who);if(!pack)return
 const {joints:J,turns,floor}=pack.frame,at=(n:string)=>V(J[B[n]*3],J[B[n]*3+1],J[B[n]*3+2])
 const data=new Float32Array(wide*4),stage={value:new T.DataTexture(data,wide,1,T.RGBAFormat,T.FloatType)}
 const one:Figure=figure(who,stage,live,low,{x:0,y:0,z:0});scene.add(one.mesh)
 const middle=V(0,at('thigh_l').y,0),from=(n:string)=>at(n).sub(middle)
 const frame:Frame={thigh:at('thigh_r').distanceTo(at('calf_r')),shin:at('calf_r').distanceTo(at('foot_r')),upper:at('upperarm_r').distanceTo(at('lowerarm_r')),fore:at('lowerarm_r').distanceTo(at('hand_r')),
  hip:at('thigh_r').z,shoulder:from('upperarm_r'),nape:from('neck_01'),face:from('head')}
 const sole=at('foot_r').y-floor
 const rest={arm:[0,1].map(j=>{const s=j?'_r':'_l',a=at('upperarm'+s),b=at('lowerarm'+s),c=at('hand'+s);return {up:b.clone().sub(a),fore:c.clone().sub(b),n:V().crossVectors(b.clone().sub(a),c.clone().sub(a))}}),
  leg:[0,1].map(j=>{const s=j?'_r':'_l',a=at('thigh'+s),b=at('calf'+s),c=at('foot'+s);return {up:b.clone().sub(a),low:c.clone().sub(b)}})}
 // Which way each hand curls its fingers when it holds something, from the pose at the rail.
 const holds=Math.max(0,pack.names.indexOf(who==='tomek'?'towel':'rail')),part=(pose:number,b:number)=>new T.Quaternion().fromArray(turns,(pose*26+b)*4)
 const Q=bones.map(()=>new T.Quaternion()),A=bones.map(()=>V()),n=V(),tone=new T.Color(0xcfccc3)
 const write=(b:number)=>{
  const {x,y,z,w}=Q[b],r=b*8,j=V(J[b*3],J[b*3+1],J[b*3+2]),t=A[b].clone().sub(j.applyQuaternion(Q[b]))
  data.set([x,y,z,w,.5*(t.x*w+t.y*z-t.z*y),.5*(t.y*w+t.z*x-t.x*z),.5*(t.z*w+t.x*y-t.y*x),-.5*(t.x*x+t.y*y+t.z*z)],r)
 }
 // `closed` is how far the hands hold on, left and right.
 function pose(d:Doing,mien:Mien={},closed:readonly [number,number]=[.4,.4],eye?:T.Vector3){
  const p=afoot(frame,{...d,sole}),back=d.at,chest=p.turn.clone().multiply(p.chest)
  // The figure stands at its own nought and the shader puts it into the ring.
  Q[0].copy(p.turn);A[0].copy(at('pelvis').sub(middle)).applyQuaternion(p.turn).add(p.hip)
  const chain=(b:number,q:T.Quaternion)=>{const u=carrier[b];Q[b].copy(q);A[b].set(J[b*3]-J[u*3],J[b*3+1]-J[u*3+1],J[b*3+2]-J[u*3+2]).applyQuaternion(Q[u]).add(A[u])}
  chain(1,p.turn.clone().slerp(chest,.3));chain(2,p.turn.clone().slerp(chest,.65));chain(3,chest);chain(B.neck_01,chest.clone().slerp(p.face,.5));chain(B.head,p.face)
  for(const j of [0,1]){
   const s=j?'_r':'_l',c=id('clavicle'+s),a=rest.arm[j],l=rest.leg[j]
   // The shoulder goes a little with a hand that reaches.
   chain(c,chest);A[id('upperarm'+s)].copy(p.shoulders[j])
   n.crossVectors(V().subVectors(p.elbows[j],p.shoulders[j]),V().subVectors(p.wrists[j],p.shoulders[j]))
   Q[id('upperarm'+s)].copy(turned(a.up,a.n,V().subVectors(p.elbows[j],p.shoulders[j]),n));A[id('lowerarm'+s)].copy(p.elbows[j])
   Q[id('lowerarm'+s)].copy(turned(a.fore,a.n,V().subVectors(p.wrists[j],p.elbows[j]),n));A[id('hand'+s)].copy(p.wrists[j]);Q[id('hand'+s)].copy(Q[id('lowerarm'+s)])
   for(const f of ['fingers','tips','thumb'])chain(id(f+s),Q[carrier[id(f+s)]].clone().multiply(part(0,id(f+s)).slerp(part(holds,id(f+s)),clip(closed[j]))))
   const side=V(0,0,1).applyQuaternion(p.turn)
   Q[id('thigh'+s)].copy(turned(l.up,V(0,0,1),V().subVectors(p.knees[j],p.hips[j]),side));A[id('thigh'+s)].copy(p.hips[j])
   Q[id('calf'+s)].copy(turned(l.low,V(0,0,1),V().subVectors(p.ankles[j],p.knees[j]),side));A[id('calf'+s)].copy(p.knees[j])
   Q[id('foot'+s)].copy(p.feet[j]);A[id('foot'+s)].copy(p.ankles[j])
  }
  for(const a of A)a.sub(back)
  bones.forEach((_,b)=>write(b))
  // The shader turns ahead into (sin yaw, cos yaw): with a quarter turn that is the X of the world.
  const put=(t:number,...v:number[])=>data.set(v,t*4),spot=(t:number,b:number,up=0)=>put(t,A[b].x,A[b].y+up,A[b].z,0)
  put(52,back.x,back.y,back.z,Math.PI/2);put(53,tone.r,tone.g,tone.b,1);put(54,0,1,.85,0);put(55,1,0,0,0);put(56,0,0,0,0)
  put(57,J[39],J[40],J[41],0);spot(58,B.lowerarm_l);spot(59,B.hand_l);spot(60,B.lowerarm_r);spot(61,B.hand_r);spot(62,B.head,.09);put(63,J[15],J[16],J[17],0)
  stage.value.needsUpdate=true;miens.forEach((m,i)=>{one.face[i]=mien[m]??0})
  one.at(0,eye?eye.distanceTo(back):5,back.x,back.y,back.z)
  return p
 }
 return {who,mesh:one.mesh,frame,pose,hide(){one.mesh.visible=false},drop(){one.mesh.removeFromParent();one.mesh.geometry.dispose();(one.mesh.material as T.Material).dispose();stage.value.dispose()}}
}

// The flesh over a shut hip and stifle (web/horse/haunch.ts): nought in a horse that stands, one
// line from the seat bone to the gaskin in a leg that is under him, no gap on the middle line.
import assert from 'node:assert/strict'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {haunch,hinds,rested} from '../../web/horse/haunch'
for(const low of [false,true]){
 const horse=await mare(low).then(m=>{let k:any;m.traverse((o:any)=>{if(o.isSkinnedMesh&&!k)k=o});return k as T.SkinnedMesh}),g=horse.geometry,p=g.attributes.position,now=hinds(),v=new T.Vector3()
 horse.updateMatrixWorld(true);const bone=(n:string)=>horse.skeleton.bones.find(b=>b.name===n)!
 assert(Math.max(...haunch(horse.skeleton,g,now).map(Math.abs))<1e-6,'a standing horse keeps his form')
 for(let k=0;k<4;k++){const a=g.attributes['_hind'+k];assert(a&&a.normalized&&a.count===p.count)}
 // Thigh and shin of both legs in degrees against the pelvis, set as the game leaves them: in the matrices of the world.
 const pose=(thigh:number,shin:number)=>{
  for(const s of ['LH','RH']){
   const turn=(at:[number,number],a:number)=>new T.Matrix4().makeTranslation(at[0],at[1],0).multiply(new T.Matrix4().makeRotationZ(a*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(-at[0],-at[1],0))
   const U=turn([-.735,1.300],thigh),knee=new T.Vector3(-.510,.955,0),L=turn([-.510,.955],shin),d=knee.clone().applyMatrix4(U).sub(knee);L.premultiply(new T.Matrix4().makeTranslation(d.x,d.y,0))
   const half=(a:T.Matrix4,b:T.Matrix4)=>{const m=new T.Matrix4();for(let i=0;i<16;i++)m.elements[i]=(a.elements[i]+b.elements[i])/2;return m}
   const of:Record<string,T.Matrix4>={Hip:half(new T.Matrix4(),U),Upper:U,Stifle:half(U,L),Lower:L,Hock:L,Cannon:L,Fetlock:L,Foot:L}
   for(const [n,m] of Object.entries(of)){const b=bone(s+n),i=horse.skeleton.bones.indexOf(b);b.matrixWorld.copy(m).multiply(horse.skeleton.boneInverses[i].clone().invert())}
  }
  haunch(horse.skeleton,g,now)
 }
 // How far the skin behind the thigh stands out over the straight line from the seat bone to the gaskin.
 const standsOut=(on:boolean)=>{
  const none=hinds(),at=(i:number)=>horse.applyBoneTransform(i,rested(g,on?now:none,i,v)).clone(),spot=(y:number)=>{let best=-1,x=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<.02&&p.getZ(i)<-.07&&p.getZ(i)>-.19&&p.getX(i)<x){x=p.getX(i);best=i}return best}
  const a=at(spot(1.27)),b=at(spot(.80)),n=new T.Vector3(-(a.y-b.y),a.x-b.x,0).normalize();let out=0
  for(const y of [1.18,1.10,1.02,.94,.88])out=Math.max(out,at(spot(y)).sub(a).dot(n));return out
 }
 for(const [u,l] of [[38,20],[36,0]]){pose(u,l);const was=standsOut(false),is=standsOut(true);console.log(low?'light':'full',u,l,'behind the line',was.toFixed(3),'now',is.toFixed(3));assert(is<was-.015&&is<.015,`thigh ${u}, shin ${l}: ${was} ${is}`)}
 // The two halves of the skin go one way where they meet, also with one leg ahead and one behind.
 const seen=new Map<string,T.Vector3>();let pairs=0
 now.set([1,-.6,.4,-.5,.8,.1])
 for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i))<1e-6&&p.getX(i)<-.4){const k=[p.getX(i),p.getY(i)].map(q=>q.toFixed(6)).join(),q=rested(g,now,i,v).clone(),o=seen.get(k);if(!o){seen.set(k,q);continue}assert(q.distanceTo(o)<2e-5&&Math.abs(q.z)<2e-5,k);pairs++}
 assert(pairs>20);console.log(low?'light':'full','middle',pairs)
}

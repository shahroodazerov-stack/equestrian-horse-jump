// The single hairs of the people without a helmet, web/people/cast-strands.ts: as many as asked for, close to the strips they
// are made from, and carried by the head as the strips are.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {unpackCast,starUnit} from '../../web/people/cast-pack'
import {bones} from '../../web/people/crowd-pack'
import {readGroom} from '../../web/people/groom'
import {grown,jointAt,manes,scalp,strips} from '../../web/people/cast-strands'
const seen=new Set<string>()
for(const f of ['givers','cast']){
 const b=readFileSync(new URL(`../../public/crowd/${f}.bin`,import.meta.url))
 for(const p of await unpackCast(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer)){
  const own=manes[p.who];if(!own)continue
  seen.add(p.who)
  const list=strips(p);assert(list.length>1500,p.who+' has '+list.length+' strips')
  const {file,head,neck}=grown(p,own),g=readGroom(file),K=g.points;assert.equal(bones[head],'head');assert.equal(bones[neck],'neck_01')
  assert(Math.abs(g.hairs/own.many-1)<.05,p.who+' has '+g.hairs+' hairs')
  const cell=.02,key=(q:number[])=>q.map(v=>Math.floor(v/cell)).join(),near=new Map<string,number[][]>();for(const l of list)for(const i of l){const q=[0,1,2].map(k=>p.position[i*4+k]/starUnit),n=key(q),c=near.get(n);if(c)c.push(q);else near.set(n,[q])}
  let lost=0,all=0
  for(let i=0;i<g.hairs;i+=9)for(let k=0;k<K;k++){
   const q=[0,1,2].map(c=>g.at[k].getComponent(i,c)*g.scale*32767+g.mid[c]);let far=9;all++
   for(const x of [-1,0,1])for(const y of [-1,0,1])for(const z of [-1,0,1])for(const o of near.get(key([q[0]+x*cell,q[1]+y*cell,q[2]+z*cell]))??[])far=Math.min(far,Math.hypot(o[0]-q[0],o[1]-q[1],o[2]-q[2]))
   if(far>.02)lost++
  }
  assert(lost/all<.02,`${p.who}: ${lost} of ${all} points hang in the air`)
  // The same twice, or the hair would jump when somebody is drawn at the gate and beside the horse.
  assert.deepEqual(new Uint8Array(grown(p,own).file),new Uint8Array(file))
  // Skin under the hair takes its colour, the face does not.
  scalp(p,own.ground);let under=0,face=0
  const top=Math.max(...list.flat().map(i=>p.position[i*4+1])),front=Math.max(...list.flat().map(i=>p.position[i*4]))
  for(let i=0;i<p.points;i++)if(p.skin[i*8+3]===1&&p.normal[i*4+3]>0){under++;if(p.position[i*4]>front&&p.position[i*4+1]<top-.09*starUnit)face++}
  assert(under>40&&face===0,`${p.who}: ${under} corners under hair, ${face} in the face`)
 }
}
assert.deepEqual([...seen].sort(),Object.keys(manes).sort())
// A joint out of a row of the stage: turned by a quarter, moved, and the person stands somewhere and looks somewhere.
{
 const wide=64,row=new Float32Array(wide*4*2),at=(slot:number,...v:number[])=>row.set(v,4*(wide+slot)),q=new T.Quaternion().setFromEuler(new T.Euler(.3,.5,-.2)),t=new T.Vector3(.02,.05,-.03),d=new T.Quaternion(t.x,t.y,t.z,0).multiply(q)
 at(10,q.x,q.y,q.z,q.w);at(11,d.x/2,d.y/2,d.z/2,d.w/2);at(52,4,1,-3,.7);at(53,0,0,0,1.04)
 const p=new T.Vector3(.08,1.6,.02),m=jointAt(new T.Matrix4(),row,wide,1,5),is=p.clone().applyMatrix4(m),r=p.clone().applyQuaternion(q).add(t),s=Math.sin(.7),c=Math.cos(.7),want=new T.Vector3(4+1.04*(s*r.x-c*r.z),1+1.04*r.y,-3+1.04*(c*r.x+s*r.z))
 assert(is.distanceTo(want)<1e-5,is.toArray()+' '+want.toArray())
}

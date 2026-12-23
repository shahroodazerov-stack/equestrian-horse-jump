import assert from 'node:assert/strict'
import type {Vector3} from 'three'
import type {Course} from '../../content/courses'
import {foreCarry} from '../../web/pose'
import {styles} from '../../web/horse/style-table'

// The riding core has every hoof and judges it. The picture may show one elsewhere
// only where nothing is judged: in the swing of a stride, by the lift of gait-limb.ts
// and the way of going of this horse, and in the air clear of every rail (hoofForm).
// A hoof on the ground or at a rail is exactly where the core has it.
export function hoofRoom(s:Float32Array,i:number,toe:Vector3,mount:number,course:Course){
 const fore=i%2>0,l=48+4*i,{knee,hock,reach}=styles[mount],x=s[l]+(fore&&!(s[15]&1<<i)?foreCarry(s):0),y=s[l+1]
 const up=toe.y-y,on=toe.x-x,near=1e-6
 assert(Math.abs(toe.z-s[l+2])<near)
 if(s[19]<0){
  const share=fore?knee:hock,thrown=fore?Math.abs(reach)*Math.min(1,1.5*Math.max(0,y)/.12):0
  assert(up>Math.min(0,share)*y-near&&up<((fore?.6:0)+Math.max(0,share))*y+near,`hoof ${i} at ${y} m is ${up} m off`)
  assert(Math.abs(on)<thrown+near,`hoof ${i} at ${y} m is ${on} m ahead`)
  return
 }
 const gate=s[46]>=0?course.g[s[46]]:undefined,sn=Math.sin(s[3]),cs=Math.cos(s[3])
 let free=0
 if(gate){
  const along=(s[1]+sn*x+cs*s[l+2]-gate.p[0])*gate.d[0]+(s[2]+cs*x-sn*s[l+2]-gate.p[1])*gate.d[1]
  if(along<-.25||along>gate.l+.25)free=.10
 }
 assert(Math.abs(up)<free+near&&Math.abs(on)<free+near,`hoof ${i} moved ${on}, ${up} m near a rail`)
}

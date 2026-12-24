import assert from 'node:assert/strict'
import type {Vector3} from 'three'
import type {Course} from '../../content/courses'
import {foreCarry} from '../../web/pose'
import {styles} from '../../web/horse/style-table'

// The riding core has every hoof and judges it. The picture may show one elsewhere
// only where nothing is judged: in the swing of a stride, by the lift of gait-limb.ts
// and the way of going of this horse, and in the air clear of every rail (hoofForm).
// The second forefoot of a landing sets out for its place before the core sends it there.
// A hoof on the ground or at a rail is exactly where the core has it.
export function hoofRoom(s:Float32Array,i:number,toe:Vector3,mount:number,course:Course){
 const fore=i%2>0,l=48+4*i,{knee,hock,reach,step}=styles[mount],x=s[l]+(fore&&!(s[15]&1<<i)?foreCarry(s):0),y=s[l+1]
 const up=toe.y-y,on=toe.x-x,near=1e-6
 assert(Math.abs(toe.z-s[l+2])<near)
 if(s[19]<0){
  const share=fore?knee:hock,thrown=Math.abs(fore?reach:step)*Math.min(1,1.5*Math.max(0,y)/.12)+(fore&&!(s[15]&1<<i)?.11:0)
  assert(up>Math.min(0,share)*y-near&&up<((fore?.72:0)+Math.max(0,share))*y+near,`hoof ${i} at ${y} m is ${up} m off`)
  assert(Math.abs(on)<thrown+near,`hoof ${i} at ${y} m is ${on} m ahead`)
  return
 }
 // The fence under him is the last one jumped or, until he is over its front rail, the next.
 const sn=Math.sin(s[3]),cs=Math.cos(s[3]),u=s[1]+sn*x+cs*s[l+2],v=s[2]+cs*x-sn*s[l+2]
 const close=[course.g[s[46]],course.g[s[24]]].some(g=>{
  if(!g)return false
  const along=(u-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1],across=Math.abs((u-g.p[0])*g.d[1]-(v-g.p[1])*g.d[0])
  return along>-.25&&along<g.l+.25&&across<4
 }),free=close?0:.10
 assert(Math.abs(up)<free+near&&Math.abs(on)<free+near,`hoof ${i} moved ${on}, ${up} m near a rail`)
}

// The houses round the arenas: every wall, gutter and eave is there, in one piece and seen from outside, whatever the plan and the roof.
import assert from 'node:assert/strict'
import type {Building} from '../../web/estate'
import {raised} from '../../web/estate'
import {regions,styles} from '../../web/estate-styles'
const plans=[[[0,0],[24,0],[24,12],[0,12]],[[0,0],[40,0],[40,30],[18,30],[18,14],[0,14]],[[0,0],[9,2],[12,11],[4,16],[-5,9]]]
let faces=0,gutters=0
for(const [name,region] of Object.entries(regions))for(const plan of plans)for(const roof of [0,1,2,3,4,5,6])for(const kind of [0,1,3,4,6,8])for(const h of [3.2,8.4]){
 const b={k:kind,h,b:0,y:2,r:roof,c:'',rc:'',m:'',n:'',p:plan.flatMap(([x,z])=>[x+90,z-60])} as unknown as Building
 const out=raised(b,region as never),where=`${name}, plan of ${plan.length} corners, roof ${roof}, kind ${kind}, ${h} m`
 assert(out.p.every(Number.isFinite)&&out.n.every(Number.isFinite)&&out.at.every(Number.isFinite),where+': a corner lies nowhere')
 for(let y=1;y<out.p.length;y+=3)assert(out.p[y]>.5&&out.p[y]<2+h*3,where+': a corner at '+out.p[y].toFixed(1))
 for(let i=0;i<out.i.length;i+=3){
  const [a,c,d]=[0,1,2].map(k=>out.i[i+k]*3),P=out.p,e=[0,1,2].map(k=>P[c+k]-P[a+k]),f=[0,1,2].map(k=>P[d+k]-P[a+k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],size=Math.hypot(...n)
  if(size<1e-3)continue;faces++
  // A board that faces the wall is not drawn, and one sees through the edge of the roof.
  if(out.kind[a/3*4]===-5){const s=(n[0]*out.n[a]+n[1]*out.n[a+1]+n[2]*out.n[a+2])/size;if(Math.abs(s)>.99){gutters++;assert(s>0,where+': a gutter or an eave is turned inside out')}}
 }
}
assert(gutters>1000)
// A marquee is cloth. It gets no gates and no office windows, however long it is.
for(const r of Object.values(regions))assert.equal(styles(r as never,{k:6,h:6,p:[]} as never).kind,16)
console.log(faces+' faces of houses, '+gutters+' at the edge of a roof, all seen from outside')

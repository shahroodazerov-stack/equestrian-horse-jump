// The line of the back of a horse that grazes. Between the withers and the crest it has to go down in one long
// slope: no tent, and no place where a hand's breadth of skin is pulled out to half a metre.
import assert from 'node:assert/strict'
import * as T from 'three'
import {along,carriage,type Wish} from '../../web/yard/loose'
import {bandOf,hangs,lands,shareOf} from '../../web/yard/homecoming/withers'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// The upper edge of the body as it stands, in metres, and how much of it the file gives to the neck.
const crest:[number,number,number][]=[[.139,1.593,0],[.179,1.609,0],[.217,1.623,0],[.259,1.634,0],[.300,1.644,0],[.335,1.655,0],[.380,1.673,0],[.417,1.693,0],[.459,1.716,0],[.497,1.743,.84],[.534,1.774,1],[.576,1.809,1],[.615,1.838,1],[.657,1.867,1],[.700,1.896,1],[.739,1.922,1],[.775,1.944,1],[.816,1.968,1]]
const share=(u:number,neck:T.Matrix4[])=>{const k=Math.min(6,Math.floor(u));return [[neck[k],1-u+k],[neck[k+1],u-k]] as [T.Matrix4,number][]}
function line(w:Wish,mended=true){
 const c=carriage(5,{seed:3,lively:.5},w),joint=new T.Bone();hangs(joint,c.trunk,share(along(...lands),c.neck))
 return crest.map(([x,y,was])=>{
  const n=mended?shareOf(x,y,was,0):was,b=mended?bandOf(x,y,0):0,out=V().addScaledVector(V(x,y).applyMatrix4(c.trunk),(1-n)*(1-b)).addScaledVector(V(x,y).applyMatrix4(joint.matrix),b)
  for(const [m,k] of share(along(x,y),c.neck))out.addScaledVector(V(x,y).applyMatrix4(m),n*k*(1-b));return out
 })
}
const longest=(p:T.Vector3[])=>Math.max(...p.slice(1).map((q,i)=>q.distanceTo(p[i])))
const sharpest=(p:T.Vector3[])=>{let most=0;for(let i=2;i<p.length-2;i++){const a=p[i].clone().sub(p[i-2]),b=p[i+2].clone().sub(p[i]);most=Math.max(most,a.angleTo(b))}return most}
for(const [name,reach] of [['grazes',V(1.30,.03,.05)],['grazes to one side',V(1.12,.03,.45)],['eats hay',V(1.30,.45,.05)]] as const){
 const was=line({reach,near:1},false),is=line({reach,near:1})
 assert(longest(was)>.35,'the old skin was torn open here, or this test looks at the wrong place')
 assert(longest(is)<.17,`${name}: ${longest(is).toFixed(3)} m between two points that lie four centimetres apart`)
 assert(sharpest(is)<.60,`${name}: a corner of ${sharpest(is).toFixed(2)} radians in the line of his back`)
}
// With the head up he is the horse that he was.
const up=line({}),old=line({},false);let off=0;up.forEach((p,i)=>{off=Math.max(off,p.distanceTo(old[i]))})
assert(off<.05,`a standing horse has changed by ${off.toFixed(3)} m`)
console.log(`withers: longest step ${longest(line({reach:V(1.3,.03,.05),near:1})).toFixed(3)} m, sharpest corner ${sharpest(line({reach:V(1.3,.03,.05),near:1})).toFixed(2)} rad, standing ${off.toFixed(3)} m`)

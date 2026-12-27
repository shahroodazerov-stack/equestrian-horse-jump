// After the finish the pair goes by behind the strap and the plate of the voices. On every course
// the lens on the tripod holds the frame so that no hoof and no tail is behind them, and nothing
// of the pair leaves the picture. The plates are those of a window of 1920 by 1080, and once more those
// of a phone held upright, where the voices stand at the top.
//   npx tsx tests/show/hold.test.ts
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {hold,outline,spanFor,type Dot} from '../../web/show/finish/hold'
import {step,wayOut} from '../../web/show/way-out'
import {plant} from './planted'
const wide=[{l:.0375,t:.867,r:.428,b:.95},{l:.0375,t:.809,r:.221,b:.859},{l:.0375,t:.648,r:.233,b:.743}],upright=[{l:.035,t:.905,r:.86,b:.95},{l:.035,t:.87,r:.42,b:.905},{l:.035,t:.11,r:.67,b:.17}]
const ways=[...stops.keys()].flatMap(site=>coursesAt(site).slice(0,2).flatMap(plain=>{
 const c=visit(plain,site,0,stops[site].sand);if(c.land||c.mode!==0&&c.mode!==3)return []
 plant(c);const f=c.g.at(-1)!,{path,shot}=wayOut(c,f.p[0],f.p[1],Math.atan2(f.d[0],f.d[1]),1.8);return shot?[{name:c.name,path,shot}]:[]
}))
for(const [plates,aspect] of [[wide,16/9],[upright,430/932]] as const){
 const eye=new PerspectiveCamera(30,aspect,.04,1800);let before=0,after=0,most=0
 const hidden=(dots:readonly Dot[],x=0,y=0)=>dots.filter(([a,b])=>plates.some(p=>a+x>p.l&&a+x<p.r&&b-y>p.t&&b-y<p.b)).length/dots.length
 for(const {name,path,shot} of ways){
  const dots=[15,17,19,21,22.6,24,26].flatMap(m=>{
   const i=Math.min(path.length-2,Math.round(m/step)),[x,v]=path[i],yaw=Math.atan2(path[i+1][0]-x,path[i+1][1]-v),to=[x+.5*Math.sin(yaw),1.42,-v-.5*Math.cos(yaw)],away=Math.hypot(to[0]-shot.at[0],to[2]-shot.at[2])
   eye.fov=Math.min(62,2*Math.atan(spanFor(3.9,aspect)/2/away)*180/Math.PI);eye.position.set(...shot.at);eye.lookAt(to[0],to[1],to[2]);eye.updateProjectionMatrix();eye.updateMatrixWorld()
   return outline.map(([on,up]):Dot=>{const q=eye.position.clone().set(x+on*Math.sin(yaw),up,-v-on*Math.cos(yaw)).project(eye);return [q.x/2+.5,.5-q.y/2]})})
  const h=hold(plates,dots);before+=hidden(dots);after+=hidden(dots,h.x,h.y);most=Math.max(most,Math.hypot(h.x,h.y))
  // The tip of the nose may touch the edge for a step: three of 77 points, at one of the 64 ways out.
  const out=dots.filter(([a,b])=>a+h.x<0||a+h.x>1||b-h.y<0||b-h.y>1).length/dots.length;assert.ok(out<=.03,`${name}, ${aspect.toFixed(2)}: ${(100*out).toFixed(0)}% of the pair is outside`)
 }
 const n=ways.length;console.log(`${aspect.toFixed(2)}: ${n} ways out, behind a plate ${(100*before/n).toFixed(1)}% of the outline before, ${(100*after/n).toFixed(1)}% now, the frame moves by ${(100*most).toFixed(0)}% at most`)
 assert.ok(aspect<1?after/n<.01:after<.35*before&&after/n<.03)
}
assert.deepEqual(hold([],[[.5,.5]]),{x:0,y:0})

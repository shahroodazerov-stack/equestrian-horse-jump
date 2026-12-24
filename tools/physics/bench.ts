// The horse on the bench: one rider with fixed habits, no fences, no help. What each way
// of riding gives on a straight line, and what the same turn costs ridden in several ways.
//   npx tsx tools/physics/bench.ts
import {readFileSync} from 'node:fs'
import {Ridden,late,still,type Aids,type Kind,type Soil} from '../../web/physics/horse'
export const module=()=>new WebAssembly.Module(readFileSync('public/world.wasm'))
// `inner` and `outer` for a turn to the right: hand in metres, leg in newtons on each stride.
export type Way={hand?:number,inner?:number,outer?:number,rein?:number,leg?:number,innerLeg?:number,off?:number,ahead?:number,up?:number,side?:number,look?:number}
export function aids(h:Ridden,w:Way):Aids{
 const a=still(),b=h.body,on=(i:0|1,n=0)=>n&&Math.abs(late(b,i)-(w.off??0)-Math.round(late(b,i)-(w.off??0)))<.11?n:0
 a.hand=[(w.hand??0)+(w.outer??0),(w.hand??0)+(w.inner??0)];a.rein=w.rein??0;a.leg=[on(0,w.leg),Math.max(on(1,w.leg),on(1,w.innerLeg))]
 a.ahead=w.ahead??0;a.up=w.up??.1;a.side=w.side??0;a.look=w.look??0;return a
}
export function straight(w:Way,seconds=6,kind?:Partial<Kind>,soil?:Soil){const h=new Ridden(6,1,kind,module());for(let i=0;i<seconds*120;i++)h.step(aids(h,w),soil);return h.body}
export function corner(w:Way,soil?:Soil,kind?:Partial<Kind>){
 const h=new Ridden(6,1,kind,module());for(let i=0;i<240;i++)h.step(aids(h,{leg:w.leg}))
 const from=h.body;let out=0,used=0,ticks=0
 while(h.body.yaw-from.yaw<Math.PI/2&&ticks<1200){h.step(aids(h,w),soil);const b=h.body;out+=Math.max(0,-b.drift)/120;used=Math.max(used,...b.feet.map(f=>f.used));ticks++}
 const b=h.body;return {done:ticks<1200,seconds:ticks/120,deep:b.v-from.v,wide:b.x-from.x,out,from:from.speed,to:b.speed,pushFrom:from.push,push:b.push,used,body:b}
}
// A light leg on every stride keeps a common horse in his canter. Without it he falls into a
// trot after about eight strides.
const light=50
export const lines:Record<string,Way>={
 'nothing':{},'light leg in the beat':{leg:light},'leg in the beat, open hand':{leg:150,rein:-.03},'leg off the beat, open hand':{leg:150,rein:-.03,off:.45},'leg in the beat, closed hand':{leg:150,hand:.045,rein:.01},
 'hand without leg':{hand:.045,rein:.01},'light leg, weight over his shoulders':{leg:light,ahead:.2,up:.2},'light leg, sits behind':{leg:light,ahead:-.12,up:0}
}
export const turns:Record<string,Way>={
 'weight and look':{leg:light,side:.08,look:1,up:.05},'inside rein':{leg:light,inner:.05,up:.05},'inside rein, with weight':{leg:light,inner:.05,side:.08,look:1,up:.05},
 'outside rein, inside leg':{leg:light,outer:.035,inner:.02,innerLeg:220,side:.05,look:1,up:.05},'the same with both legs':{outer:.035,inner:.02,innerLeg:220,leg:160,side:.05,look:1,up:.05}
}
if(process.argv[1]?.endsWith('bench.ts')){
 const f=(n:number)=>+n.toFixed(2)
 console.table(Object.fromEntries(Object.entries(lines).map(([n,w])=>{const b=straight(w);return [n,{speed:f(b.speed),stride:f(b.length),'on the hindquarters':f(b.rear),'under him':f((b.underL+b.underR)/2),'rein N':f(b.pullL),push:f(b.push)}]})))
 console.log('90 degrees to the right')
 console.table(Object.fromEntries(Object.entries(turns).map(([n,w])=>{const r=corner(w);return [n,{done:r.done,seconds:f(r.seconds),'m wide':f(r.wide),'m out over the shoulder':f(r.out),'speed lost':f(r.from-r.to),'push gained':f(r.push-r.pushFrom),'hold used':f(r.used)}]})))
}

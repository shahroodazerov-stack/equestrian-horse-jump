// Ground with edges: no hoof stands half on one, none leaps, and he feels how far he falls.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stepsAt,type Course} from '../../content/courses'
type Out={memory:WebAssembly.Memory,edge_steps(n:number):number,edge_height(x:number,v:number):number,edge_settle(x:number,v:number,dx:number,dv:number,high:number,time:number):number,edge_lift(i:number):number,edge_over(i:number,x:number,v:number,ux:number,uv:number,want:number):void,edge_trunk(hard:number):number,edge_sink(rear:number):void,horse_at():number,horse_set(speed:number,lead:number):void,horse_comes(speed:number,up:number,fall:number,water:number,slope:number,ahead:number,touched:number,lead:number):number}
const o=new WebAssembly.Instance(new WebAssembly.Module(readFileSync('public/world.wasm')),{}).exports as unknown as Out,f=new Float32Array(o.memory.buffer)
let r=11;const rnd=()=>(r=r*48271%2147483647)/2147483647
const ground=(...h:number[])=>{const steps=h.map((h,i)=>({p:[0,i*4] as [number,number],d:[0,1] as [number,number],w:8,h,l:.1,flat:20,back:3}));f.set(steps.flatMap(q=>[...q.p,...q.d,q.w,q.h,q.l,q.flat,q.back]),o.edge_steps(steps.length)/4);return {steps} as unknown as Course}
// The same ground as in the course, to a hundredth of a millimetre.
{const c=ground(1.1,-1.5);for(let i=0;i<4000;i++){const x=(rnd()-.5)*14,v=rnd()*34-3;assert.ok(Math.abs(o.edge_height(x,v)-stepsAt(c,x,v))<1e-5)}}
// Put down anywhere near an edge, a hoof stands on even ground, on the side it can reach.
let moved=0,worst=0
for(const h of [.4,1.1,-1.1,-1.8]){ground(h)
 for(let i=0;i<500;i++){
  const v=rnd()*1.2-.6,turn=(rnd()-.5)*1.2,dx=Math.sin(turn),dv=Math.cos(turn),high=o.edge_height(0,v-.5)+.1,a=o.edge_settle(0,v,dx,dv,high,.05)/4,[X,V,y,off]=f.subarray(a,a+4)
  const all=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([p,q])=>o.edge_height(X+.09*(p*dx+q*dv),V+.09*(p*dv-q*dx))),rough=Math.max(...all)-Math.min(...all)
  assert.ok(rough<.16,`step ${h}: a hoof stands on ${rough} m of difference`);assert.ok(v>.25||y<=high+.6,`it cannot get up ${y-high} m in a twentieth of a second`);if(Math.abs(off)>.01)moved++;worst=Math.max(worst,Math.abs(off))
 }
}
assert.ok(moved>200&&worst<=.51)
// Hooves of a canter and a gallop over steps up and down, begun anywhere, in any direction: none
// leaps, and only for a moment is one deeper in the face of a step than a hoof is thick.
let fastest=0,deepest=0,late=0,ticks=0
for(const h of [.5,1.1,-1,-1.8])for(let k=0;k<300;k++){ground(h)
 const pace=4+7*rnd(),turn=(rnd()-.5)*2.4,ux=2*pace*Math.sin(turn),uv=2*pace*Math.cos(turn),lift=o.edge_lift(0)/4;let x=0,v=-1.6*Math.cos(turn)-rnd()*2;f[lift]=o.edge_height(x,v);f[lift+1]=0;let was=f[lift]
 for(let t=0;t<30;t++){
  const from=o.edge_height(x,v);o.edge_over(0,x,v,ux,uv,from+.35*Math.sin(Math.PI*t/30));x+=ux/120;v+=uv/120
  const y=f[lift],deep=o.edge_height(x,v)-y;fastest=Math.max(fastest,Math.abs(y-was)*120);was=y;ticks++;deepest=Math.max(deepest,deep);if(deep>.05)late++
 }
}
assert.ok(fastest<=11.01,`${fastest} m/s`);assert.ok(late/ticks<.01,`${(100*late/ticks).toFixed(1)} % of the ticks inside the ground, ${deepest} m`)
// The legs give, more after a higher fall, never through the ground, and then he stands again.
const sinks=[2.6,4,6,8].map(hard=>{o.edge_trunk(-1);const a=o.edge_trunk(hard)/4;let deep=0,load=0;for(let t=0;t<120;t++){o.edge_sink(.45);deep=Math.max(deep,f[a]);load=Math.max(load,f[a+4]);assert.ok(f[a]<=.261&&f[a]>-.05)}assert.ok(Math.abs(f[a])<.01,'he comes up again');return {deep,load}})
for(let i=1;i<4;i++)assert.ok(sinks[i].deep>sinks[i-1].deep&&sinks[i].load>sinks[i-1].load);assert.ok(sinks[0].deep>.04&&sinks[0].load>1.2&&sinks[3].load<7)
// How he lands. A drop is harder than level ground and costs pace, a bank costs more of it and
// lets him down softly, water takes most. Weight behind helps down a drop, and hurts on a bank.
const land=(q:{speed?:number,up?:number,fall?:number,water?:number,slope?:number,ahead?:number,touched?:number}={})=>{o.horse_set(6.5,1);const a=o.horse_comes(q.speed??6.5,q.up??3,q.fall??0,q.water??0,q.slope??0,q.ahead??0,q.touched??0,1)/4;return {hard:f[a],speed:f[a+1],dive:f[a+2],throws:f[a+3]}}
const flat=land(),drop=land({fall:1.6,ahead:-.1}),caught=land({fall:1.6,ahead:.05}),bank=land({fall:-.35}),behind=land({fall:-.35,ahead:-.12}),pond=land({water:.5}),deep=land({fall:1,water:.6})
assert.ok(Math.abs(flat.hard-3)<.1&&flat.speed>5.9&&flat.dive<.05&&flat.throws<.1)
assert.ok(drop.hard>5.8&&drop.speed<flat.speed-.2&&drop.speed>4&&drop.throws<caught.throws-.15&&drop.dive<caught.dive)
assert.ok(caught.dive>.15&&drop.dive<.1&&deep.dive>.2,'too far forward, or in the water, he pitches over his forelegs');assert.ok(bank.hard<2&&behind.throws>bank.throws);assert.ok(pond.speed<flat.speed-.8&&deep.speed<pond.speed&&deep.dive>pond.dive)
assert.ok(land({fall:1.2,slope:-.2}).hard<land({fall:1.2}).hard-1,'a slope that goes on downwards lets him down easily')
const n=(q:object)=>Object.values(q).map(x=>+(x as number).toFixed(2)).join(' ')
console.log({moved,fastest:+fastest.toFixed(1),'% of ticks in a face':+(100*late/ticks).toFixed(2),deepest:+deepest.toFixed(2),sinks:sinks.map(n),'hard speed dive throws':{flat:n(flat),drop:n(drop),caught:n(caught),bank:n(bank),behind:n(behind),pond:n(pond),deep:n(deep)}})

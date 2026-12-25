// Ground that gives: every hoof one hole, as deep as the weight and the soil make it,
// and the next hoof stands in it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setWorld} from '../../web/physics/module'
import {Ground,open,type Print} from '../../web/physics/ground'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {coursesAt} from '../../content/circuit'
import {stateSize} from '../../content/ride-events'
import type {Course} from '../../content/courses'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const turf=[0,1,2,3,4,5,6,7,8,9].map(n=>coursesAt(n)[0]).find(c=>!c.circuit?.sand)!,sand={...turf,circuit:{...turf.circuit!,sand:true}} as Course
// A horse that canters straight on: hind, both of a pair, fore, and a moment in the air.
const stride=66,limbs=[[0,0,26,-.15],[2,14,40,.12],[1,14,40,-.13],[3,28,54,.14]]
type Way={x?:number,v?:number,speed?:number,turn?:number,from?:number,ticks?:number}
const stood=new Map<string,[number,number]>()
function canter(g:Ground,{x=0,v=0,speed=6,turn=0,from=0,ticks=stride*8}:Way={}){
 const s=new Float32Array(stateSize);let yaw=0,px=x,pv=v;stood.clear()
 for(let t=1;t<=ticks;t++){
  yaw+=turn/120;px+=Math.sin(yaw)*speed/120;pv+=Math.cos(yaw)*speed/120
  s.fill(0);s[0]=from+t;s[1]=px;s[2]=pv;s[3]=yaw;s[4]=speed;s[19]=-1
  for(const [k,on,off,side] of limbs){
   const at=48+4*k,down=(t-1)%stride,key=`${k}`,fx=Math.sin(s[3]),fz=Math.cos(s[3])
   if(down>=on&&down<off){
    if(down===on||!stood.has(key)){const a=(k%2?.65:-.55)+.5;stood.set(key,[px+a*fx+side*fz,pv+a*fz-side*fx])}
    const [u,w]=stood.get(key)!,dx=u-px,dz=w-pv;s[15]|=1<<k;s[at]=dx*fx+dz*fz;s[at+2]=dx*fz-dz*fx
   }else{stood.delete(key);s[at+1]=.2}
  }
  g.step(s)
 }
 return Array.from({length:g.count},(_,k)=>g.print(k))
}
const mid=(l:Print[],k:'sink'|'slide'|'load'|'litres'|'rim')=>{const a=l.map(p=>p[k]).sort((a,b)=>a-b);return a[a.length>>1]}
const near=(a:number,b:number,by:number)=>Math.abs(a-b)<=by

// 1. One hole for each landing, where the hoof was, and the soil decides the depth.
const firm=canter(new Ground(turf)),wet=canter(new Ground(turf,{grip:.6,deep:.5})),loose=canter(new Ground(sand))
assert.equal(firm.length,32)
if(process.env.SAY)console.table(firm.map(p=>({limb:p.limb,from:p.from,to:p.to,load:p.load|0,sink:p.sink,slide:p.slide})))
for(const p of firm.slice(4)){assert.ok(p.sink>.004&&p.sink<.03,`dry turf ${p.sink}`);assert.ok(p.load>3000&&p.load<16000,`${p.load} N`);assert.ok(p.to>p.from&&p.most>=p.from&&p.most<=p.to)}
assert.ok(mid(wet,'sink')>3*mid(firm,'sink')&&mid(loose,'sink')>1.4*mid(firm,'sink'))
assert.ok(mid(wet,'slide')>1.2*mid(firm,'slide'),'it holds less when it is wet')
// Over whole strides the hoofs carry the weight of the horse and rider, no more and
// no less: the mean load of a leg is two thirds of its peak.
{const late=firm.filter(p=>p.from>3*stride),carried=late.reduce((n,p)=>n+p.load*2/3*(p.to-p.from),0)/(5*stride);assert.ok(near(carried/(600*9.81),1,.2),`carries ${carried/9.81} kg`)}
// 2. Faster means farther and more of it in the air. A bend pulls the hoof outwards.
const slow=canter(new Ground(turf),{speed:4}),fast=canter(new Ground(turf),{speed:9})
assert.ok(mid(fast,'slide')>mid(slow,'slide')&&mid(fast,'litres')>mid(slow,'litres'))
{const right=canter(new Ground(turf),{turn:.8}).slice(8),out=right.filter(p=>p.sx*p.av-p.sv*p.ax<0);assert.ok(out.length>right.length*.9,`${out.length} of ${right.length} slide outwards`)}
// 3. The second horse on the same way steps into the holes of the first, and finds them firm.
{
 const g=new Ground(turf,{grip:.6,deep:.5}),one=canter(g).length,all=canter(g,{from:2000,ticks:stride*6}),first=all.slice(0,one),second=all.slice(one)
 let met=0;for(const p of second){const q=first.find(q=>Math.hypot(p.x-q.x,p.v-q.v)<.01&&q.limb===p.limb);if(!q||q.from<stride)continue;met++;assert.ok(p.level<-.6*q.sink,'he stands in the hole');assert.ok(p.sink<.75*q.sink,'and it is trodden firm');assert.ok(g.height(p.x,p.v)<=g.height(p.x,p.v,1999))}
 assert.ok(met>10)
}
// Mud runs back behind the hoof, most of it in the first seconds. Turf stays open.
{
 const over=(g:Ground)=>{const p=canter(g).find(p=>p.from>stride*2&&p.surface==='mud')??g.print(20),dug=(tick:number)=>p.level-g.height(p.x,p.v,tick);return {p,now:dug(p.to+6),later:dug(p.to+240),last:dug(p.to+7200),share:open(p,p.to+240)}}
 const mud=over(new Ground(turf,{grip:.6,deep:.8,wet:1,passes:40})),dry=over(new Ground(turf))
 assert.equal(mud.p.surface,'mud');assert.ok(mud.later<.85*mud.now&&mud.last<.75*mud.now&&mud.last>.2*mud.now,`mud ${mud.now}, ${mud.later}, ${mud.last}`)
 assert.equal(dry.p.closes,0);assert.ok(near(dry.last,dry.now,.0005),'dry turf closed again')
}
// 4. The shape: a hole with a rim around it, whole at any distance, nothing far away.
{
 const g=new Ground(sand),p=canter(g)[14],n=81,step=.01,h=[...g.patch(p.x-.4,p.v-.4,step,n,n)!]
 assert.ok(near(g.height(p.x,p.v),p.level-p.sink-p.toe*.35,.004));assert.ok(Math.max(...h)>.4*p.rim&&Math.max(...h)<=.05)
 assert.equal(h[40*n+40],g.height(Math.fround(p.x-.4)+Math.fround(step)*40,Math.fround(p.v-.4)+Math.fround(step)*40)||h[40*n+40])
 let steep=0;for(let j=0;j<n;j++)for(let i=1;i<n;i++)steep=Math.max(steep,Math.abs(h[j*n+i]-h[j*n+i-1]))
 assert.ok(steep<=.026,`a cliff of ${steep} m between two points`);assert.equal(g.height(p.x+3,p.v),0)
 // It grows while he stands on it. Before that there is nothing.
 assert.equal(g.height(p.x,p.v,p.from-1),0);assert.ok(g.height(p.x,p.v,p.from+2)>g.height(p.x,p.v,p.most)-1e-6)
}
// 5. The same ride gives the same ground, also after it was taken up again.
{
 const a=new Ground(turf),b=new Ground(turf),want=JSON.stringify(canter(a));canter(b);assert.equal(JSON.stringify(Array.from({length:b.count},(_,k)=>b.print(k))),want)
 const kept=b.count;b.back(stride*4);assert.ok(b.count<kept);for(let k=0;k<b.count;k++)assert.ok(b.print(k).from<=stride*4)
 assert.ok(near(b.height(a.print(3).x,a.print(3).v),a.height(a.print(3).x,a.print(3).v),1e-6))
}
// 6. On a real ride: every hoof that the ride puts down, and the ride does not notice.
const data=JSON.parse(readFileSync('tests/traces/contact.json','utf8')),{schooling}=await import('../../content/courses')
data.c=schooling
const run=new Run(new WebAssembly.Module(readFileSync('public/ride.wasm')),schooling,0,data.help,0,0,data);let steps=0
while(!run.finished&&run.s[0]<data.ticks)run.step(empty(),e=>{if(e.type===1)steps++})
assert.ok(near(run.ground.count,steps,.06*steps),`${run.ground.count} holes for ${steps} steps`)
console.log({holes:run.ground.count,steps,turf:mid(firm,'sink'),wet:mid(wet,'sink'),sand:mid(loose,'sink')})

// A horse at liberty: whatever it decides, no foot slides, the canter has its
// beats and its moment in the air, and the leading foot is the inner one.
import assert from 'node:assert/strict'
// The ring at home and this meadow need each other. The game always loads the ring first.
import '../../web/home/land'
import {runner,paces} from '../../web/yard/barn/run'
import {buildAt} from '../../web/yard/barn/newborn'
import {animal,type Sheep} from '../../web/yard/barn/herd'
import {Matrix4,Vector3} from 'three'
import type {Loose} from '../../web/yard/loose'
import type {Grazer} from '../../web/yard/barn/out'
import {field,outside} from '../../web/yard/barn/meadow-set'

const dt=1/60,ground=(x:number,z:number)=>.2*Math.sin(x*.2)*Math.cos(z*.17)
for(const k of [1,.72])for(const turn of [.5,-.5]){
 const beats:{foot:number,t:number}[]=[],r=runner({x:0,z:0,heading:.3,k,ground,landed:foot=>beats.push({foot,t})});let t=0,air=0,slid=0,far=0,under=0,time=0,heading=r.state.heading
 const was=r.feet.map(f=>({at:f.at.clone(),flying:true}))
 // Out of a stand, through the gaits, round in the canter, and down again.
 for(;t<25;t+=dt){
  const speed=t<1?0:t<4?1.4:t<8?3:t<16?5.4:t<20?1.2:0;r.step(dt,speed*Math.sqrt(k),t>5&&t<18?turn:0);r.wish(t,1)
  r.feet.forEach((f,i)=>{if(!f.flying&&!was[i].flying)slid=Math.max(slid,f.at.distanceTo(was[i].at));if(!f.flying)under=Math.max(under,Math.abs(f.at.y-ground(f.at.x,f.at.z)));was[i].at.copy(f.at);was[i].flying=f.flying
   // No hoof stands further away than a leg can reach.
   if(!f.flying)far=Math.max(far,Math.hypot(f.at.x-r.state.x,f.at.z-r.state.z))})
  assert.ok(Math.abs(Math.atan2(Math.sin(r.state.heading-heading),Math.cos(r.state.heading-heading)))<.05,'the horse does not snap round');heading=r.state.heading
  if(t>11&&t<16){time+=dt;if(r.flying===4)air+=dt}
 }
 assert.ok(slid<1e-9,'a foot slid by '+slid);assert.ok(under<1e-9,'a foot stands '+under+' from the ground')
 assert.ok(far<1.55*k,'a foot was left '+far);assert.ok(air/time>.06&&air/time<.4,'in the air for '+air/time)
 // Feet: near hind 0, near fore 1, off hind 2, off fore 3. Turning left, the near fore lands last and alone.
 const canter=beats.filter(b=>b.t>11&&b.t<16),lead=turn>0?1:3,first=turn>0?2:0,starts=canter.filter(b=>b.foot===first)
 assert.ok(starts.length>=7,'strides in five seconds: '+starts.length)
 for(let i=0;i<starts.length-1;i++){
  const stride=canter.filter(b=>b.t>=starts[i].t&&b.t<starts[i+1].t),order=stride.map(b=>b.foot),pair=stride.filter(b=>b.foot!==first&&b.foot!==lead)
  assert.equal(order.length,4);assert.equal(order[0],first);assert.equal(order[3],lead);assert.ok(Math.abs(pair[0].t-pair[1].t)<.05,'the diagonal lands together')
 }
 // The walk before it has four beats and never a moment in the air.
 const walk=beats.filter(b=>b.t>2.6&&b.t<4).map(b=>b.foot).join('');assert.ok('0123012301230123'.includes(walk)||'0321032103210321'.includes(walk),'the walk goes '+walk)
 assert.equal(r.state.speed,0);assert.equal(r.flying,0)
}
assert.ok(paces.canter.down<paces.trot.down)
// A foal grows into a yearling without a jump.
for(let w=1;w<100;w++)for(const key of ['leg','trunk'] as const){const a=buildAt(w)[key] as unknown,b=buildAt(w+1)[key] as unknown;if(typeof a==='number'&&typeof b==='number'){assert.ok(b>=a-1e-9);assert.ok(b-a<.06)}}
// Every hour of every week has a sky, and the sun is above the ground.
const kinds=new Set<string>();for(let week=0;week<52;week+=3)for(let at=5;at<22;at+=.5)for(const wet of [0,.8]){const o=outside({at,wet},week,5);kinds.add(o.kind);assert.ok(o.sun.y>.05&&Math.abs(o.sun.length()-1)<1e-6)}
for(const k of ['dawn','evening','grey','winter'])assert.ok(kinds.has(k),k)
// Twenty minutes in the field with five of them. Nobody goes through the rails or
// through a friend, all of them eat most of the time, the foal is never lost.
const horse={lips:new Vector3(1.4,.1,0),pose:()=>({root:new Matrix4(),face:new Matrix4()})} as unknown as Loose
for(const still of [false,true]){
 const herd:Sheep[]=[],said:string[]=[],who=(id:number,lively:number,more:object={})=>({id,look:{},who:{seed:id*3,lively},trust:.8,...more}) as unknown as Grazer
 const around={ground,near:()=>9,box:field,trough:new Vector3(...[-11.5,.8,18.4]),wind:0,gate:field.gate,still,wet:0,cold:0,others:()=>herd,say:(k:string,id:number)=>{said.push(k+id)},hears(){},print(){}}
 const five=[who(1,.3),who(2,.8,{dam:1,build:buildAt(7)}),who(3,.9,{build:buildAt(58)}),who(4,.1,{old:true}),who(5,.4)],spots=[[-2,-5],[-1,-3.5],[6,-14],[-7,-20],[10,-26]]
 five.forEach((g,i)=>herd.push(animal(g,horse,{x:spots[i][0],z:spots[i][1],heading:i,doing:'graze'},around)))
 const eats=herd.map(()=>0),fast=herd.map(()=>0);let near=9,close='',lost=0,when=''
 for(let i=0;i<20*60*30;i++){
  for(const a of herd){a.watch(new Vector3(0,1.6,8));a.tick(1/30)}
  herd.forEach((a,j)=>{const r=a.run.state;assert.ok(r.x>field.x0+.6&&r.x<field.x1-.6&&r.z>field.z0+.6&&r.z<field.z1-.6,a.g.id+' went through the rails, '+a.s.doing+[r.x,r.z,r.heading,r.speed,r.turning,i/30].map(n=>n.toFixed(2)));if(a.s.doing==='graze')eats[j]++;if(r.speed>3.6)fast[j]++
   for(const b of herd.slice(j+1)){if(b.g.dam===a.g.id)continue;const d=Math.hypot(b.run.state.x-r.x,b.run.state.z-r.z);if(d<near){near=d;close=a.g.id+a.s.doing+' '+b.g.id+b.s.doing}}})
  const d=herd[0].here.distanceTo(herd[1].here);if(d>lost){lost=d;when=herd[1].s.doing+' '+herd[0].s.doing+' '+(i/30).toFixed(0)}
 }
 const all=20*60*30;if(process.env.SHOW)console.log({k:herd.map(a=>a.k.toFixed(3)),still,near,close,lost,when,eats:eats.map(n=>(n/all).toFixed(2)),fast:fast.map(n=>(n/30).toFixed(0)),said:[...new Set(said)]})
 assert.ok(near>.8,'through each other: '+close+' '+near);assert.ok(lost<16,'the foal was left '+lost+' '+when);eats.forEach((n,i)=>assert.ok(n/all>(i===1?.08:.3),five[i].id+' eats '+n/all));if(still)assert.equal(fast.reduce((a,b)=>a+b),0,'nobody runs in a still field');else assert.ok(fast[1]>0&&fast[2]>0,'the young ones play')
 // A hand is held out: trust comes, distrust looks and goes on eating.
 herd[4].go('graze');herd[4].g.trust=.2;assert.equal(herd[4].call(new Vector3(0,1.6,8),new Vector3(0,1.1,7),new Vector3(0,0,6)),false);assert.equal(herd[4].s.doing,'stare')
 // Whoever lies in the grass lifts its head for a hand, and stays down.
 herd[0].go('rest');for(let i=0;i<300;i++)herd[0].tick(1/30);assert.equal(herd[0].call(new Vector3(0,1.6,8),new Vector3(0,1.1,7),new Vector3(0,0,6)),false);assert.equal(herd[0].s.doing,'rest');assert.ok(herd[0].s.wary<.1&&herd[0].s.down>.99)
}
console.log('field ok')

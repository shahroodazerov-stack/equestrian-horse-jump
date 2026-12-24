// A horse at liberty: whatever it decides, no foot slides, the canter has its
// beats and its moment in the air, and the leading foot is the inner one.
import assert from 'node:assert/strict'
import {runner,paces} from '../../web/yard/barn/run'
import {buildAt} from '../../web/yard/barn/newborn'
import {outside} from '../../web/yard/barn/meadow-set'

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
console.log('field ok')

// The ridden body: no aid does its work alone, and every way of riding has its price.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Ridden,still} from '../../web/physics/horse'
import {aids,corner,lines,module,straight,turns,type Way} from '../../tools/physics/bench'
// Straight on.
const S=Object.fromEntries(Object.entries(lines).map(([n,w])=>[n,straight(w)])),open=S['leg in the beat, open hand'],off=S['leg off the beat, open hand'],closed=S['leg in the beat, closed hand'],hand=S['hand without leg'],none=S['light leg in the beat'],ahead=S['light leg, weight over his shoulders']
assert.ok(Math.abs(none.speed-6.5)<.6&&none.rate>1.55&&none.rate<1.9,'a light leg keeps him in his canter')
assert.ok(open.length>none.length+.45&&open.length>closed.length+1.2,'the same leg makes a long stride or a short one')
assert.ok(closed.rear>none.rear+.04&&closed.underL>none.underL+.1&&closed.speed<none.speed-.8&&closed.push>none.push+.1,'gathered he carries himself behind, and has more to jump with though he goes slower')
assert.ok(hand.rear<closed.rear-.03&&hand.push<closed.push-.3&&hand.push<none.push,'hand without leg gathers nobody')
assert.ok(open.length>off.length+.3&&open.push>off.push+.5,'a leg off the beat is half lost')
assert.ok(ahead.rear<none.rear-.05&&ahead.push<none.push-.3)
// Nobody rides him: he falls into a trot after six to nine strides, a keen one later. A tap
// without a look at the beat, every .6 s, loses the canter as well, and never goes like the same leg in the beat.
{
 const alone=(forward:number,tap:boolean)=>{let strides=0,push=0,speed=0;for(let p=0;p<12;p++){const h=new Ridden(6,1,{forward},module());let last=0,on=true
  for(let i=0;i<960;i++){const a=still();if(tap&&(i+6*p)%72<18)a.leg=[150,150];h.step(a);const b=h.body;if(b.gait<3)on=false;if(on&&b.phase<last)strides++;last=b.phase;if(i>480){push+=b.push;speed+=b.speed}}}return {strides:strides/12,push:push/12/479,speed:speed/12/479}}
 const common=alone(1,false),keen=alone(1.35,false),blind=alone(1,true)
 assert.ok(common.strides>=6&&common.strides<=9,`${common.strides} strides`);assert.ok(keen.strides>common.strides+1)
 assert.ok(blind.strides<9&&blind.push<open.push-1.2&&blind.speed<open.speed-2.5,`${JSON.stringify(blind)} against ${JSON.stringify(common)}`)
}
// The same turn, several ways.
const T=Object.fromEntries(Object.entries(turns).map(([n,w])=>[n,corner(w)])),seat=T['weight and look'],inside=T['inside rein'],proper=T['outside rein, inside leg'],both=T['the same with both legs']
for(const [n,r] of Object.entries(T))assert.ok(r.done&&r.used<1.001,n)
assert.ok(inside.out>3*proper.out,`out over the shoulder: ${inside.out}, ${proper.out}`)
assert.ok(proper.wide<.45*seat.wide&&proper.from-proper.to<inside.from-inside.to-.6&&proper.push-proper.pushFrom>inside.push-inside.pushFrom+.3,'round the inner leg he keeps his pace and his push')
assert.ok(both.push>proper.push+.1&&both.wide>proper.wide+2,'more leg gives more to jump with and needs more room')
// Inside one stride the turn goes on evenly, though one foot after the other makes it.
{
 const h=new Ridden(6,1,undefined,module()),w=turns['outside rein, inside leg'],r:number[]=[];for(let i=0;i<480;i++){h.step(aids(h,w));if(i>=360)r.push(h.body.turn)}
 const mean=r.reduce((a,b)=>a+b)/r.length;assert.ok((Math.max(...r)-Math.min(...r))/2<.4*mean,`${Math.min(...r)} to ${Math.max(...r)}`)
}
// Three seconds of the same turn. Weight and eyes alone bring him round a little; a rein or
// a leg turns him more, and only all together turn him within the room of a course.
{
 const deg=(w:Way)=>{const h=new Ridden(6,1,undefined,module()),on={leg:60,up:.1};for(let i=0;i<360;i++)h.step(aids(h,on));const y=h.body.yaw;for(let i=0;i<360;i++)h.step(aids(h,{...on,...w}));return (h.body.yaw-y)*180/Math.PI}
 const key={side:.08,look:1},steer=deg(key),rein=deg({inner:.05}),two=deg({inner:.05,...key}),full=deg({...turns['outside rein, inside leg'],leg:60})
 console.log({steer,rein,two,full});assert.ok(steer>20&&steer<38&&rein>steer+20&&two>rein+30&&full>65)
}
// Weight before the rein: he leans first and turns tighter in the first second.
{
 const late=(first:number)=>{const h=new Ridden(6,1,undefined,module());for(let i=0;i<240;i++)h.step(aids(h,{leg:50}));const from=h.body.yaw;for(let i=0;i<150;i++)h.step(aids(h,i<30?(first?{leg:50,side:.08,look:1}:{leg:50}):{side:.08,look:1,...turns['outside rein, inside leg']}));return h.body.yaw-from}
 assert.ok(late(1)>late(0)*1.08,`${late(1)} against ${late(0)}`)
}
// On wet turf the same turn takes more of what the ground can hold, and he goes wider when it holds no more.
{const w:Way={...turns['outside rein, inside leg'],outer:.06,innerLeg:280,side:.08},dry=corner(w),wet=corner(w,{grip:.6,slope:0,deep:.3}),ice=corner(w,{grip:.2,slope:0,deep:0});assert.ok(wet.used>.99&&dry.used<.9&&wet.used<1.001&&ice.used<1.001&&ice.out>dry.out*2,`${dry.out} ${ice.out}; ${dry.wide} ${wet.wide} ${ice.wide}; ${dry.used} ${wet.used}`)}
// Left and right are the same, and a crooked horse is not.
{
 const mirror=(w:Way,lead:number,sign:number)=>{const h=new Ridden(6,lead,undefined,module());for(let i=0;i<600;i++){const a=aids(h,{});a.side=sign*.05;a.hand=sign>0?[0,.04]:[.04,0];h.step(a)};return h.body},a=mirror({},1,1),b=mirror({},-1,-1)
 assert.ok(Math.abs(a.yaw+b.yaw)<1e-3&&Math.abs(a.speed-b.speed)<1e-3,`${a.yaw} ${b.yaw}`);assert.ok(Math.abs(straight({},6,{crooked:1}).yaw)>.02)
}
// Whatever a rider does, he stays a horse.
{let r=7;const rnd=()=>(r=Math.imul(r,48271)%2147483647,Math.abs(r)/2147483647),h=new Ridden(6,1,undefined,module())
 for(let i=0;i<120*60;i++){const a=still();a.hand=[rnd()*.08,rnd()*.08];a.leg=[rnd()<.2?300:0,rnd()<.2?300:0];a.behind=[+(rnd()<.5),+(rnd()<.5)];a.side=rnd()*.16-.08;a.ahead=rnd()*.35-.15;a.up=rnd()*.25;a.look=rnd()*2-1;a.rein=rnd()*.1-.06;h.step(a,{grip:.3+.7*rnd(),slope:rnd()*.4-.2,deep:rnd()});if(i%120===0){const b=h.body;assert.ok(Object.values(b).every(v=>typeof v!=='number'||Number.isFinite(v)));assert.ok(b.speed>=0&&b.speed<13&&Math.abs(b.lean)<=.6&&b.rear>.3&&b.rear<.66&&Math.abs(b.drift)<4,JSON.stringify(b))}}}
// A saved moment goes on to the last bit, and C++ outside the browser gives the same bits.
{
 const go=(h:Ridden,n:number)=>{for(let i=0;i<n;i++)h.step({...still(),hand:[.02,.05],side:.05,leg:[i%70<14?150:0,0]})}
 const h=new Ridden(6,1,undefined,module());go(h,200);const k=h.save();go(h,300);const want=h.save();h.restore(k);go(h,300);assert.deepEqual(h.save(),want)
 const dir=mkdtempSync(join(tmpdir(),'horse'))
 try{
  writeFileSync(join(dir,'a.cpp'),`#include "${process.cwd()}/sim/world/horse.h"
#include <cstdio>
int main(){horse::Horse h;horse::set(h,6,1);auto go=[&](int n){for(int i=0;i<n;i++){horse::Aids a{};a.up=.1f;a.hand[0]=.02f;a.hand[1]=.05f;a.side=.05f;a.leg[0]=i%70<14?150:0;horse::step(h,a,{1,0,0},{1,1,1,1,0});}};go(200);go(300);printf("%a %a %a %a",h.x,h.v,h.speed,h.push);}`)
  execFileSync('g++',['-std=c++17','-O2','-ffp-contract=off',join(dir,'a.cpp'),'-o',join(dir,'a')])
  const [x,v,speed,push]=execFileSync(join(dir,'a')).toString().split(' ').map(t=>{const [,sign,whole,part='',p]=/(-?)0x(\d)\.?([0-9a-f]*)p([+-]\d+)/.exec(t)!;return (sign?-1:1)*(+whole+(part?parseInt(part,16)/16**part.length:0))*2**+p})
  const b=h.body;assert.deepEqual([x,v,speed,push],[b.x,b.v,b.speed,b.push])
 }finally{rmSync(dir,{recursive:true})}
}
console.log({long:open.length,short:closed.length,wide:Object.values(T).map(r=>+r.wide.toFixed(1))})
// From a halt to a canter and back, by nothing but more or less work: walk, trot, canter,
// on the lead that leg and weight ask for, and the change of lead in the air.
{
 const said=(b:{gait:number,lead:number})=>['halt','walk','trot','canter'][b.gait]+(b.gait<3?'':b.lead>0?' right':' left')
 for(const side of [1,-1]){
  const h=new Ridden(0,1,undefined,module()),way:string[]=[said(h.body)],own=side>0?' right':' left',other=side>0?' left':' right'
  const go=(s:number,w:Way,back:[number,number]=[0,0])=>{for(let i=0;i<s*120;i++){const a=aids(h,w);a.behind=back;if(h.body.gait===0&&w.leg&&i%90<20)a.leg=[w.leg,w.leg];h.step(a);const n=said(h.body);if(n!==way.at(-1))way.push(n)}return h.body}
  const outer:[number,number]=side>0?[1,0]:[0,1],inner:[number,number]=side>0?[0,1]:[1,0]
  go(3,{leg:50});const walk=go(6,{});assert.equal(way.join(', '),'halt, walk');assert.ok(walk.speed>1.3&&walk.speed<2.1)
  go(3,{leg:130});const trot=go(6,{});assert.equal(way.join(', '),'halt, walk, trot');assert.ok(trot.speed>3&&trot.speed<4.3)
  go(4,{leg:200,side:.05*side},outer);const canter=go(4,{leg:50});assert.equal(way.join(', '),'halt, walk, trot, canter'+own);assert.ok(canter.speed>5&&canter.speed<7.5)
  go(3,{leg:150,hand:.03,side:-.08*side,look:-side},inner);assert.equal(way.at(-1),'canter'+other,way.join(', '));assert.equal(way.length,5)
  go(3,{leg:50});go(14,{hand:.055,ahead:-.08,up:0});assert.equal(way.slice(5).join(', '),'trot, walk, halt');assert.equal(h.body.speed,0)
 }
}

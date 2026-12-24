// The promises of the new ride. npx tsx tests/riding/ride.test.ts
// Every number here was measured on real horses, asked for by the design, or
// needed by the picture. The tables behind them: tools/riding/physics.
import assert from 'node:assert/strict'
import {Core,Dev,Happens,St,module,neutral,quiet,ride,rider,single,straight,type Jump,type Traits} from '../../tools/riding/physics/lib'
import {smooth} from '../../tools/riding/physics/steady'
import {wild} from '../../tools/riding/physics/wild'
import {causes,calls,packAssists,stateSize} from '../../content/ride-events'
import {followLine,nearest,type Controls} from '../../web/sim'
import {ring,schooling,xc} from '../../content/courses'
import {trailOf,trails} from '../../content/country'

const wasm=await module()
const top:Traits={power:88,scope:80,care:75,courage:85,temper:50,stamina:50,stride:50,trust:80}
const near=(x:number,want:number,by:number,what:string)=>assert.ok(Math.abs(x-want)<=by,`${what}: ${x.toFixed(3)}, wanted ${want} ± ${by}`)
const gap=(j:Jump)=>Math.min(j.fore,j.hind)
const over=(o:object)=>single(wasm,{h:1.4,off:0,imp:.85,traits:top,speed:6,...o} as never)
let done=0
const check=(name:string,f:()=>void)=>{f();done++;console.log('ok',name)}

check('the arc is that of measured horses',()=>{
 for(const [h,l,up,by,on] of [[1,1,2.5,.2,6],[1.8,0,3.3,.25,5.1],[2.09,0,3.7,.25,5.2]]){
  const j=over({h,l,imp:.9,speed:h>1.7?5.6:6}).jump!
  near(j.up,up,by,`speed upwards over ${h}`);near(j.forward,on,.6,`speed forwards over ${h}`)
 }
 let last=0
 for(const h of [1,1.2,1.4,1.6]){const j=over({h}).jump!;assert.ok(j.up>last,'higher fences take more');last=j.up;assert.ok(gap(j)>.01&&gap(j)<.2,`a good jump over ${h} has a little air, not a lot: ${gap(j)}`);assert.ok(j.takeOff>1.7&&j.takeOff<3.1&&j.landing>1.9&&j.landing<3.4)}
})
check('a wrong spot costs little by little',()=>{
 for(const [h,l] of [[1.1,0],[1.4,0],[1.4,1.4]]){
  const line=[-.8,-.4,-.2,0,.2,.4,.6,.8,1,1.2].map(off=>gap(over({h,l,off}).jump!))
  // Two tenths of a metre are 34 ms at a canter. A foot that comes down as fast as he falls loses 15 cm in that time.
  for(let i=2;i<line.length;i++)assert.ok(Math.abs(line[i]-line[i-1])<.2,`no cliff at ${h}×${l}: ${line.map(x=>x.toFixed(2))}`)
  assert.ok(line.slice(2,5).every(x=>x>.01),`the middle is comfortable at ${h}×${l}: ${line.map(x=>x.toFixed(2))}`)
 }
 assert.ok(gap(over({l:1.4,off:-1}).jump!)<-.05&&gap(over({l:1.4,off:1.3}).jump!)<-.03,'both ends cost a rail')
})
check('impulsion, the aid and the line count',()=>{
 // The widest oxer of a Grand Prix, for the best horse there is.
 const wide={h:1.6,l:1.6,traits:{...top,power:99,scope:99,care:85}}
 const power=[0,.25,.5,.75,1].map(imp=>gap(over({...wide,imp}).jump!))
 for(let i=1;i<5;i++)assert.ok(power[i]>=power[i-1]-.03,`more power costs nothing but what a careful horse then need not save: ${power}`)
 assert.ok(power[0]<-.1&&power[4]>-.03,`an empty horse cannot, a full one leaves it up: ${power.map(x=>x.toFixed(3))}`)
 assert.ok(gap(over({...wide,aid:.2}).jump!)>gap(over({...wide,aid:-.1}).jump!)+.04,'a late aid is worth less')
 assert.ok(gap(over({...wide,aid:.2}).jump!)>gap(over({...wide,aid:.05}).jump!)+.015,'and so is one at the last moment')
 assert.ok(gap(over({h:1.4,l:1.4,align:1}).jump!)>gap(over({h:1.4,l:1.4,align:.77}).jump!)+.03,'a slanted line makes the oxer wider')
})
check('doubles ride in the strides they are built for',()=>{
 let at=34
 const meet=(d:number,h:number)=>{
  const core=new Core(wasm,straight([[at,h,0],[at+d,h,0]])),s=core.state,jumps:Jump[]=[];core.tune({canter:5.9,boldBase:6,eyeOff:0,shyOften:0,buckOften:0})
  let asked=0
  while(!s[29]&&s[0]<1700&&jumps.length<2){const k=quiet();k[1]=.5;k[3]=.55;if(s[19]<0&&s[20]>=0&&s[St.Left]>=0&&s[St.Left]*s[9]/s[4]<.2&&asked!==s[20]){k[5]=8;asked=s[20]}core.step(k,e=>{if(e.type===Happens.TakeOff)jumps.push(e.jump!)})}
  return jumps
 }
 for(let i=0;i<10;i++){const off=meet(40,1.3)[0].off;if(Math.abs(off)<.01)break;at-=off}
 for(const [d,strides] of [[7.5,1],[11,2],[14.6,3],[18.2,4],[21.8,5]]){const j=meet(d,1.3)[1];assert.equal(j.strides-1,strides,`${d} m`);assert.ok(Math.abs(j.off)<.4,`${d} m misses by ${j.off}`)}
 assert.ok(Math.abs(meet(11,1.3)[1].off)<.3,'11 m over 1.30 ride within a tenth of a stride')
})
check('only hooves drop poles',()=>{
 for(const c of ring.slice(0,5))for(let seed=1;seed<5;seed++){
  const core=new Core(wasm,c,{seed}),low=new Map<number,number>(),r=ride(core,rider(c,{mend:seed>2}))
  for(const e of r.events)if(e.type===Happens.Rattle)low.set(e.index,Math.max(low.get(e.index)??0,e.value))
  const down=r.events.filter(e=>e.type===Happens.Rail)
  for(const e of down)assert.ok(low.get(e.index)!>.03,'a hoof was below the clean line first')
  for(const j of r.jumps)if(c.g[j.index].k===1&&gap(j)>0)assert.ok(!down.some(e=>e.index===j.index&&!r.events.some(q=>q.type===Happens.Refusal)),'a clean jump leaves it up')
  // And none stays up when a hoof went through it, whatever another foot did before.
  if(!r.events.some(e=>e.type===Happens.Refusal))for(const j of r.jumps)if(c.g[j.index].k===1&&gap(j)<-.04)assert.ok(down.some(e=>e.index===j.index),`a hoof was ${(-100*gap(j)).toFixed(0)} cm below the rail and it stayed up`)
 }
})
check('hooves stand, and nothing leaps in the picture',()=>{
 for(const c of [schooling,ring[3],trailOf('alps')!])for(const [n,traits] of [neutral,{power:95,scope:90,care:90,courage:20,temper:98,stamina:20,stride:95,trust:10},top].entries())for(let seed=1;seed<7;seed++){
  let j=0
  const core=new Core(wasm,c,{traits,seed,ground:{grip:1-seed%5*.22,deep:seed%3*.45}})
  const hand=seed===1?rider(c,{fill:true,mend:true}):wild(seed+100*n,s=>{j=nearest(c.route,s[1],s[2],j);return followLine(s,c.route,j)})
  const {most}=smooth(core,hand)
  assert.ok(most.slip<.001,`${c.id}: a standing hoof slid ${most.slip} m`)
  assert.ok(most.step<.26,`${c.id}: a foot leapt ${most.step} m in a tick`)
  // He falls from a metre and a quarter at the most, which is 5 metres a second. A leap shows as a change of that speed.
  assert.ok(most.height<.042&&most.pitch<.045&&most.kink<.7,`${c.id}: the trunk leapt ${most.height} ${most.pitch} ${most.kink}`)
  assert.ok(core.state.every(Number.isFinite))
 }
 // A horse who comes down in front of the rails still finishes the stride in which he lands.
 let short=0
 for(let at=34;at<38;at+=.25){
  const core=new Core(wasm,straight([[at,1.7,0]]),{traits:{...neutral,power:0,scope:0,courage:95}});core.tune({boldBase:6,thrustLow:8,eyeOff:0,tooLong:4})
  const {r,most}=smooth(core,s=>{const k=quiet();k[3]=s[20]>=0&&s[St.Left]<3?1:0;k[1]=-.6;return k})
  const down=r.events.find(e=>e.type===Happens.Landing);if(down&&r.events.some(e=>e.type===Happens.Refusal&&e.tick===down.tick))short++
  assert.ok(most.step<.26&&most.slip<.001,`a foot leapt ${most.step} m in a tick after a landing in front of the rails`)
 }
 assert.ok(short,'some came down in front')
})
check('the same inputs give the same ride, from any snapshot too',()=>{
 for(const c of [ring[2],trails[1]]){
  const inputs:Controls[]=[],a=new Core(wasm,c,{seed:5}),h=rider(c,{pace:.4,hand:.6,mend:true,ask:.1})
  const ra=ride(a,s=>{const k=h(s);inputs.push(k);return k}),end=a.state.slice(),b=new Core(wasm,c,{seed:5});let i=0
  const rb=ride(b,()=>inputs[i++]);assert.deepEqual([...b.state],[...end]);assert.equal(JSON.stringify(rb.events),JSON.stringify(ra.events))
  const flying=ra.events.filter(e=>e.type===Happens.TakeOff).map(e=>e.tick+25)
  for(let n=0;n<12;n++){
   const stop=n%2?flying[n%flying.length]:1+(n*7919*31)%(ra.ticks-2),q=new Core(wasm,c,{seed:5})
   while(q.state[0]<stop)q.step(inputs[q.state[0]],()=>{})
   if(n%2)assert.ok(q.state[19]>=0,'in the air')
   const p=new Core(wasm,c,{seed:5});p.restore(q.snapshot())
   while(!p.state[29])p.step(inputs[p.state[0]],()=>{})
   assert.deepEqual([...p.state],[...end])
  }
 }
 const other=new Core(wasm,ring[0]);assert.throws(()=>other.restore(new Core(wasm,ring[1]).snapshot()))
})
check('every jump reports itself',()=>{
 const core=new Core(wasm,ring[0],{traits:top,seed:2}),r=ride(core,rider(ring[0],{fill:true,mend:true}))
 assert.equal(core.state.length,stateSize)
 assert.equal(r.status,1)
 const jumps=r.events.filter(e=>e.type===Happens.Jumped),off=r.events.filter(e=>e.type===Happens.TakeOff)
 assert.equal(jumps.length,ring[0].g.filter(g=>g.k).length);assert.equal(off.length,jumps.length)
 for(const e of jumps){const j=e.jump!;assert.ok(calls.includes(j.call)&&causes.includes(j.cause)&&e.value>=0&&e.value<=1&&j.index===e.index&&j.impulsion>.3&&j.balance>.3)}
 for(const v of ['Impulsion','Heat','Trust','Seat','Tank'] as const)assert.ok(core.state[St[v]]>=0&&core.state[St[v]]<=1,v)
 assert.ok(Number.isFinite(core.state[Dev.Spot]))
})
check('the horse has a say, and the leg answers',()=>{
 const stops=(leg:number,slant=0)=>{let n=0,side=0
  for(let seed=1;seed<=120;seed++){
   const course=straight([[40,1.2,0]]);course.g[1].d=[Math.sin(slant),Math.cos(slant)]
   const c=new Core(wasm,course,{traits:{...neutral,courage:5+seed*37%50,trust:20+seed*53%60},seed}),s=c.state;let over=false
   while(!over&&s[0]<1500&&!s[29]){const k=quiet();k[1]=leg;k[3]=.5;c.step(k,e=>{if(e.type===Happens.Refusal){n++;if(e.side)side++;assert.ok(e.cause);over=true}if(e.type===Happens.TakeOff)over=true})}
  }
  return {n,side}
 }
 assert.ok(stops(-.3).n>=5,'taken back in front of the fence some stop');assert.equal(stops(.6).n,0,'with the leg they go')
 assert.equal(stops(.2,.35).n,0,'twenty degrees are no trouble')
 // Two strides out he thinks of the spot he will get, not of the place where he will be in a stride.
 let early=0
 for(let at=40;at<43.6;at+=.3){
  const core=new Core(wasm,straight([[at,1.2,0]]),{traits:neutral}),s=core.state;let before=0,gone=false
  core.tune({eyeOff:0});while(!gone&&!s[29]&&s[0]<1500){const k=quiet();k[1]=.4;k[3]=.5;core.step(k,e=>{if(e.type===Happens.TakeOff)gone=true});if(!before&&s[Dev.Will]&&s[St.Left]>1.5&&Math.abs(s[St.Miss])<.7)before=s[Dev.Will]}
  if(before){early++;assert.ok(before>.7,`two strides from a good spot he doubted: ${before.toFixed(2)}`)}
 }
 assert.ok(early,'he made up his mind two strides out')
 assert.ok(stops(.2,.84).side>60,'at nearly fifty most timid horses run out')
})
check('a rider can fall, and the ride ends when he sits up again',()=>{
 const hot:Traits={power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50};let falls=0
 for(let seed=1;seed<=60;seed++){
  const core=new Core(wasm,ring[seed%5],{traits:hot,seed}),r=ride(core,rider(ring[seed%5],{pace:1,ask:null,assist:packAssists({eye:0,takeOff:true,balance:true,seat:false})})),e=r.events.find(e=>e.type===Happens.RiderFall)
  // Behind the finish a fall costs him his dignity and nothing else.
  if(e&&r.status!==1){
   falls++;
   // Never out of a clear sky: a stirrup went before, and he was thrown about more than once.
   assert.ok(r.events.some(q=>q.type===Happens.StirrupLost&&q.tick<e.tick-120),'he had lost a stirrup and had time to notice')
   assert.ok(r.events.filter(q=>q.type===Happens.Unseated&&q.tick<e.tick).length>1,'he was warned');assert.equal(r.status,8);near((r.ticks-e.tick)/120,6.5,.05,'seconds without a rider');assert.ok(core.state[4]<2.2,'the horse has come back to a walk')}
  if(seed>6)continue
  const held=ride(new Core(wasm,ring[0],{traits:hot,seed}),rider(ring[0],{pace:1,ask:null,assist:packAssists({eye:0,takeOff:true,balance:true,seat:true})}))
  assert.ok(!held.events.some(e=>e.type===Happens.RiderFall),'the help with the seat holds him')
 }
 assert.ok(falls>0&&falls<36,`${falls} falls in sixty rounds with the leg on all the way round, sitting still over every fence`)
})
check('the country empties a horse that is ridden flat out',()=>{
 const go=(pace:number)=>{
  const c=xc,h=rider(c,{pace,mend:true,assist:packAssists({eye:2,takeOff:true,balance:true,seat:true})}),core=new Core(wasm,c,{seed:2})
  let half=1;const r=ride(core,s=>{const k=h(s);if(s[5]<4)k[5]|=1;if(s[24]<c.g.length*.75)half=s[St.Tank];return k});return {r,left:half}
 }
 const calm=go(0),mad=go(1)
 assert.ok(mad.left<.22,`empty before the last quarter: ${mad.left}`);assert.ok(calm.left>.3,`and not at the asked pace: ${calm.left}`)
 assert.ok(mad.r.events.some(e=>e.type===Happens.Empty))
})
check('a step stays cheap',()=>{
 const c=ring[2],h=rider(c,{fill:true}),core=new Core(wasm,c),k=h(core.state),from=process.hrtime.bigint();let n=0
 for(let i=0;i<40&&n<200000;i++){core.load();while(!core.state[29]&&core.state[0]<6000){core.step(k,()=>{});n++}}
 const micro=Number(process.hrtime.bigint()-from)/1000/n;assert.ok(micro<20,`${micro} microseconds`)
})
console.log(done+' checks of the ride passed')

// The hands feel the canter, the leg and the fence through the controller, and nothing twice.
import assert from 'node:assert/strict'
import {Happens,St,stateSize} from '../../content/ride-events'
import {Pulse} from '../../web/hands/pulse'
const s=new Float32Array(stateSize);s[6]=3;s[8]=1;s[19]=-1;s[St.Left]=-1
const step=(limb:number)=>({tick:0,type:Happens.Step,index:-1,value:6,limb}) as never
const p=new Pulse(),beat=(left:number)=>{s[St.Left]=left;return p.event(step(3),s,true)!.much}
// Three beats: the hind foot that begins, the other foreleg, and the leading one.
assert.deepEqual([0,2,1,3].map(l=>p.event(step(l),s,true)?.kind),['hind',undefined,'hoof','lead'])
s[8]=-1;assert.deepEqual([2,0,3,1].map(l=>p.event(step(l),s,true)?.kind),['hind',undefined,'hoof','lead'],'The same on the left lead');s[8]=1
assert.ok(beat(-1)===1&&beat(5)===1&&beat(3)<beat(2)&&beat(2)<beat(1)&&beat(1)>1.8,'It counts him in to the fence')
// The leg is answered once, by whether it met the stride.
const leg=(met:number)=>{s[St.Leg]=0;p.step(s);s[St.Leg]=1;s[St.Beat]=met;const f=p.step(s);assert.equal(p.step(s),undefined);return f!}
assert.equal(leg(.2).kind,'dull');assert.equal(leg(.9).kind,'leg');assert.ok(leg(.95).much>leg(.6).much)
// He leans on the hand: told when it begins, and again only after he has let go.
s[St.Leg]=0;const pulls=[.1,.5,.6,.4,.5,.1,.5].map(v=>{s[St.Against]=v;return p.step(s)?.kind});assert.deepEqual(pulls,[undefined,'pull',undefined,undefined,undefined,undefined,'pull']);s[St.Against]=0;p.step(s)
// Down from high up is harder than from a pole.
const down=(h:number)=>{p.event({type:Happens.TakeOff,index:1} as never,s,true);s[19]=.5;s[17]=h;p.step(s);s[19]=-1;return p.event({type:Happens.Landing,index:1} as never,s,true)!.much}
assert.ok(down(1.4)>down(.3)+.3)
assert.equal(p.event({type:Happens.Rattle,limb:1,value:.02} as never,s,true)!.kind,'touch');assert.equal(p.event({type:Happens.Rattle,limb:0,value:.02} as never,s,true)!.kind,'knock')
// From riding 30 on a jump that came together is one deep push and a soft landing, and one that did not lands in two.
{const jump=(well:number,version=30)=>{const q=new Pulse();q.clear(version);s[189]=well;const up=q.event({type:Happens.TakeOff,index:1} as never,s,true)!;s[19]=.5;s[17]=1.2;const air=[0,0,0].map(()=>q.step(s));s[19]=-1
  const lands=q.event({type:Happens.Landing,index:1} as never,s,true)!,after=Array.from({length:40},()=>q.step(s)?.kind).filter(Boolean);return {up:up.kind,air:air.filter(Boolean).length,lands:lands.much,after}}
 const well=jump(.95),bad=jump(.05),old=jump(0,26)
 assert.ok(well.up==='lift'&&bad.up==='takeoff'&&old.up==='takeoff'&&!well.air);assert.ok(well.lands<.7*bad.lands)
 assert.deepEqual([well.after,bad.after,old.after],[[],['knock'],[]])
 // A canter that is dying is felt weaker beat by beat, with one of them missing now and then.
 const q=new Pulse();q.clear(30);s[St.Left]=-1;const strides=()=>[0,1,0,1].flatMap((_,i)=>i%2?[]:[0,1,3]).map(l=>q.event(step(l),s,true)?.much??0)
 s[188]=0;const sound=strides();s[188]=.8;const dying=strides()
 assert.ok(sound.every(v=>v>=1)&&dying.every(v=>v<.8)&&dying.filter(v=>!v).length===1&&dying[2]!>dying[0]!,`${sound} ${dying}`);s[188]=s[189]=0}
// Across the country a gallop that is lost in the open is told once, and not where he comes back for a fence.
{const q=new Pulse();q.clear(30);const [gait,gap,tick]=[s[6],s[21],s[0]],slows=(at:number,to:number)=>{s[0]=at;s[21]=to;s[6]=4;q.step(s);s[6]=3;return q.step(s)?.kind}
 assert.deepEqual([slows(100,80),slows(300,80),slows(1000,12),slows(1100,80)],['fade',undefined,undefined,'fade']);q.clear(26);assert.equal(slows(5000,80),undefined)
 s[6]=gait!;s[21]=gap!;s[0]=tick!}
// A motor gets the stronger of two at once, and never more than it can do.
const sent:any[]=[];Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[{vibrationActuator:{effects:[],playEffect:(_:string,e:any)=>{sent.push(e);return Promise.resolve()}}}]},configurable:true})
const {rumble}=await import('../../web/haptics')
rumble(0,'land',1,undefined,1.1);rumble(0,'leg',1);rumble(0,'lead',1,[1,1],2.7);assert.equal(sent.length,1);rumble(0,'stop',1);assert.equal(sent.length,2)
assert.ok(sent.every(e=>e.strongMagnitude<=1&&e.weakMagnitude<=1));rumble(0,'land',0);assert.equal(sent.length,2,'Off is off')
console.log('The canter, the leg, the hand and the fence are felt')

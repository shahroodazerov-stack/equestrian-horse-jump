// A schooled horse: what the dressage tests ask for comes out of leg, hand, weight and hip,
// on both sides alike, and nothing of it changes the horse who jumps.
import assert from 'node:assert/strict'
import {Ridden,late,still,type Body} from '../../web/physics/horse'
import {module} from '../../tools/physics/bench'
const m=module(),{PI,abs,hypot,atan2}=Math
// Newtons of leg in the beat, inner and outer for the side he bends to; `behind` the outer one lies
// behind the girth. Hands in metres.
type Way={both?:number,inner?:number,outer?:number,behind?:boolean,hand?:number,innerHand?:number,outerHand?:number,rein?:number,ahead?:number,side?:number,look?:number,lift?:number}
type Mean={speed:number,drift:number,turn:number,rate:number,lofty:number,poise:number,off:number,round:number,body:Body}
class Test{
 h:Ridden;constructor(speed:number,public side=1,school=1){this.h=new Ridden(speed,side,{school},m)}
 // The means of the second half, to the side he bends to. off: how far he moves beside the way he looks.
 go(seconds:number,w:Way,look?:(b:Body)=>void):Mean{
  const {h,side}=this,inn=side>0?1:0,n={speed:0,drift:0,turn:0,rate:0,lofty:0,poise:0,round:0};let k=0
  for(let i=0;i<seconds*120;i++){
   const a=still(),b=h.body,on=(i:0|1,n:number)=>n&&abs(late(b,i))<.11?n:0,leg=(i:number)=>on(i as 0|1,(i===inn?w.inner:w.outer)??w.both??0),hand=(i:number)=>(w.hand??0)+((i===inn?w.innerHand:w.outerHand)??0)
   a.leg=[leg(0),leg(1)];a.behind=[+(!!w.behind&&inn===1),+(!!w.behind&&inn===0)];a.hand=[hand(0),hand(1)];a.rein=w.rein??0;a.ahead=w.ahead??0;a.side=side*(w.side??0);a.look=side*(w.look??0);a.lift=side*(w.lift??0);a.up=0
   h.step(a);const now=h.body;look?.(now);if(i>=seconds*60){k++;n.speed+=now.speed;n.rate+=now.rate;n.lofty+=now.lofty;n.poise+=now.poise;n.round+=now.round;n.drift+=side*now.drift;n.turn+=side*now.turn}
  }
  for(const q of Object.keys(n) as (keyof typeof n)[])n[q]/=k
  return {...n,off:atan2(n.drift,n.speed)*180/PI,body:h.body}
 }
}
const working:Way={both:70,hand:.012},ready:Way={both:100,hand:.03},say:Record<string,string>={},f=(n:number)=>n.toFixed(2)
// The trot: collected, working, extended. It stays a trot, however much leg comes with the hand on.
{
 const t=new Test(3.4),mid=t.go(5,working),long=t.go(6,{both:220,hand:.012}),short=t.go(5,{both:110,hand:.042,ahead:-.05})
 for(const [n,q] of Object.entries({mid,long,short}))assert.equal(q.body.gait,2,n);assert.ok(long.speed>mid.speed+1.2&&long.speed<6.2&&short.speed<mid.speed-.6&&short.speed>2)
 assert.ok(long.body.length>short.body.length+1,'longer steps');assert.ok(long.rate<short.rate*1.2,'and hardly quicker ones');say.trot=[short,mid,long].map(q=>f(q.speed)).join(' ')
 const pass=t.go(6,{both:220,hand:.05,ahead:-.06}),on=t.go(6,{both:220,hand:.075,ahead:-.08})
 assert.ok(pass.body.gait===2&&pass.lofty>.4&&pass.speed>1.2&&pass.speed<2.8&&pass.rate<short.rate-.15,`passage ${JSON.stringify(pass)}`)
 assert.ok(on.body.gait===2&&on.lofty>.5&&on.speed<.4&&abs(on.drift)<.1&&abs(on.turn)<.05,`piaffe ${f(on.speed)}`)
 const out=t.go(4,working);assert.ok(out.body.gait===2&&out.speed>3&&out.lofty<.1,'he trots on out of it');say.passage=f(pass.speed);say.piaffe=f(on.speed)
 let ticks=0,done=0;t.go(8,{hand:.06,ahead:-.08},b=>{ticks++;if(!done&&b.gait===0)done=ticks/120});const halt=t.h.body;assert.ok(done>0&&done<6&&halt.speed===0&&halt.drift===0,`halt after ${done} s`);say.halt=f(done)
}
// The walk, short and long, and no trot out of it.
{const t=new Test(1.5),long=t.go(6,{both:65,rein:-.02}),short=t.go(6,{both:55,hand:.035});assert.ok(long.body.gait===1&&short.body.gait===1&&long.speed>short.speed+.4&&long.speed<2.25);say.walk=f(short.speed)+' '+f(long.speed)}
// Sideways, on both sides alike. Away from the leg with the weight in the middle, towards the
// bend when the outer leg sends him and the weight goes there. The nose hardly turns meanwhile.
for(const side of [1,-1]){
 const start=()=>{const t=new Test(3.4,side);t.go(4,ready);return t}
 const yields=start().go(5,{inner:180,outer:40,hand:.025}),shoulder=start().go(5,{inner:200,outer:60,outerHand:.045,innerHand:.035}),half=start().go(5,{outer:200,behind:true,inner:110,outerHand:.035,innerHand:.045,side:.05,look:.4}),turned=start().go(5,{inner:200,outer:60,outerHand:.02,innerHand:.045,side:.06,look:1})
 assert.ok(yields.off<-8&&yields.off>-28,`leg yield ${yields.off}`);assert.ok(shoulder.off<-8&&shoulder.off>-28,`shoulder-in ${shoulder.off}`);assert.ok(half.off>14&&half.off<34,`half-pass ${half.off}`)
 for(const [n,q] of Object.entries({yields,shoulder,half})){assert.equal(q.body.gait,2);assert.ok(abs(q.turn)<.23,`${n} turns by ${q.turn}`);assert.ok(q.speed>2.2)}
 assert.ok(turned.turn>.35&&turned.off>-8,`the same leg with weight, eyes and rein in the turn turns him: ${turned.turn}`)
 say['sideways '+(side>0?'right':'left')]=[yields,shoulder,half].map(q=>q.off.toFixed(0)+'°').join(' ')
}
// The canter begins from the hip, not from more leg. Collected he nearly canters on the spot, and
// with weight, inner leg and outer rein he turns about his inner hind foot.
for(const side of [1,-1]){
 const t=new Test(3.4,side);t.go(4,ready);const on=t.go(1.5,{...ready,lift:1});assert.ok(on.body.gait===3&&on.body.lead===side,'strikes off on the lead of the hip')
 const canter=t.go(4,{both:120,hand:.045,ahead:-.05}),short=t.go(5,{both:210,hand:.075,ahead:-.10});assert.ok(short.body.gait===3&&short.speed<canter.speed-1.2&&short.speed<3.4,`collected ${short.speed}`)
 const y=t.h.body.yaw,x=t.h.body.x,v=t.h.body.v;let ticks=0,done=0,far=0
 const round=t.go(9,{outer:200,behind:true,inner:240,outerHand:.085,innerHand:.075,ahead:-.10,side:.08,look:1},b=>{ticks++;if(!done){far=Math.max(far,hypot(b.x-x,b.v-v));if(side*(b.yaw-y)>2*PI)done=ticks/120}})
 assert.ok(done>3&&done<8,`a pirouette in ${done} s`);assert.ok(far<4.2,`it is ${far} m wide`);assert.equal(round.body.gait,3);assert.equal(round.body.lead,side);say['pirouette '+(side>0?'right':'left')]=`${f(done)} s, ${f(far)} m`
}
// Changes: every fourth stride, every second, every one. He takes the hip and nothing else for it.
for(const each of [4,2,1]){
 const t=new Test(5,1),b0:Way={both:120,hand:.035};t.go(3,b0);let strides=0,last=t.h.body.phase,lead=t.h.body.lead,changes=0,crossed=0,want=lead
 for(let i=0;i<8*120;i++){
  const b=t.h.body;if(b.phase<last){strides++;if(strides%each===0)want=-want}last=b.phase
  const a=still(),on=(i:0|1)=>abs(late(b,i))<.11?120:0;a.leg=[on(0),on(1)];a.hand=[.035,.035];a.up=0;a.lift=want;t.h.step(a);const n=t.h.body
  assert.equal(n.gait,3);if(n.lead!==lead){lead=n.lead;changes++;crossed=Math.max(crossed,n.crossed)}
 }
 assert.ok(abs(changes-strides/each)<=2,`${changes} changes in ${strides} strides, one each ${each}`);assert.ok(crossed<.1,'both ends together');say['changes, one in '+each]=changes+' in '+strides+' strides'
}
// The horse who only jumps knows none of it: hip and lateral aids leave him as he is.
{
 const run=(lift:number)=>{const h=new Ridden(6,1,undefined,m);for(let i=0;i<900;i++){const a=still();a.leg=[i%70<14?180:0,i%70<20?120:0];a.hand=[.03,.02];a.behind=[+(i>400),0];a.side=.03;a.lift=lift;h.step(a)}return h.save()}
 assert.deepEqual(run(1),run(0));const h=new Ridden(3.4,1,undefined,m);h.step(still());assert.ok(h.body.lofty===0&&h.body.round===0)
}
console.log(say)

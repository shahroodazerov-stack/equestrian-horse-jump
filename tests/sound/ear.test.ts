// One can ride with closed eyes. The three beats of the canter tell how he goes, the
// saddle comes up before the hind foot is down, an aid that met the stride sounds
// like one, and a very good jump sounds like nothing else. Rides from before
// revision 22 stay as they were.
import assert from 'node:assert/strict'
import {Impacts,type Hit} from '../../web/impacts'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
import {Beats,Ear,between,going,leap} from '../../web/sound/ear'
import {talk} from '../../web/sound/place'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {coursesAt,stops,visit} from '../../content/circuit'
import {empty} from '../../web/sim'
import {today,afresh} from '../../tools/sound/today'
import {ridden} from '../../tools/shoot/scripted'

const c=visit(coursesAt(1)[3],1,0,stops[1].sand)
const state=(more:Record<number,number>={})=>{const s=new Float32Array(stateSize);s[0]=900;s[4]=6;s[6]=3;s[8]=1;s[15]=15;s[9]=3.5;s[10]=1.65;s[11]=.85;s[15]=15;s[19]=-1;s[21]=30;s[St.Tank]=.8;s[St.Impulsion]=.85;s[St.Hand]=.4;s[St.Left]=-1;for(const [k,v] of Object.entries(more))s[+k]=v;return s}
const loud=(h:Hit)=>20*Math.log10(h.level),groups=(h:Hit)=>layers(h,new Takes()).map(l=>l.group)
const carried=state(),flat=state({[St.Impulsion]:.25,11:.6}),wild=state({4:7.8,11:.3,[St.Impulsion]:.4})
{
 const [a,b,w]=[carried,flat,wild].map(going)
 assert.ok(a.drive>.9&&a.heavy<.05&&!a.rush);assert.ok(b.drive<.05&&b.heavy>.5&&!b.rush);assert.ok(w.rush>.9&&w.heavy>.7&&w.drive<.05)
 assert.deepEqual(going(carried.slice(0,128)),{drive:0,heavy:0,rush:0})
}
// On the right lead the left hind begins and the right fore ends the stride.
const beat=(s:Float32Array,limb:number)=>{const fx=new Impacts();fx.event({tick:900,type:1,index:0,value:s[4],limb,plane:0,u:0,v:0},c,s);return fx.hits.find(h=>h.kind==='grass')!}
const first=(s:Float32Array)=>beat(s,0),last=(s:Float32Array)=>beat(s,3)
assert.ok(loud(first(carried))-loud(last(carried))>loud(first(flat))-loud(last(flat))+6,'the weight goes from the first beat to the last')
assert.ok(first(carried).deep!>.7&&!last(carried).dull&&last(flat).dull!>.4&&!first(flat).deep)
assert.ok(groups(first(carried)).includes('thud')&&!groups(last(carried)).includes('thud')&&groups(last(flat)).includes('thud'))
assert.ok(groups(first(wild)).includes('brush')&&!groups(first(carried)).includes('brush')&&first(wild).rate>first(flat).rate)
{
 const h=first(carried.slice(0,128))
 assert.ok(h.deep===undefined&&h.dull===undefined);assert.deepEqual(groups(h),['turf'])
}
// Leg, hand and flow of revision 25, given to the ear as numbers.
const said=(before:Record<number,number>,after:Record<number,number>)=>{const fx=new Impacts(),s=state(before);fx.step(c,s);fx.hits.length=0;Object.assign(s,after);s[0]++;for(const [k,v] of Object.entries(after))s[+k]=v;fx.step(c,s);return {fx,s,hits:fx.hits.slice()}}
{
 const good=said({7:.3},{[St.Leg]:.8,[St.Beat]:1}),bad=said({7:.3},{[St.Leg]:.8,[St.Beat]:.1}),leg=(x:typeof good)=>x.hits.filter(h=>h.how==='leg')
 assert.equal(leg(good).length,1);assert.equal(leg(bad).length,1)
 const [a,b]=[leg(good)[0],leg(bad)[0]].map(h=>layers(h,new Takes()))
 assert.ok(a[0].cut!<b[0].cut!&&a[0].rate<b[0].rate&&a.some(l=>l.group==='heave')&&b.some(l=>l.group==='creak'))
 // He answers with the next hind foot, and only with that one.
 const s=state({[St.Impulsion]:.6,11:.6}),push=(fx:Impacts)=>{fx.hits.length=0;fx.event({tick:905,type:1,index:0,value:6,limb:0,plane:0,u:0,v:0},c,s);return fx.hits.find(h=>h.kind==='grass')!.deep!}
 const with_=push(good.fx),after=push(good.fx),without=push(bad.fx);assert.ok(with_>after+.2&&without<after+.05)
}
{
 const left=said({[St.ReinL]:.3,[St.ReinR]:.3},{[St.ReinL]:.7}),both=said({},{[St.Hand]:.75}),none=said({},{[St.Hand]:.45}),rein=(x:typeof left)=>x.hits.filter(h=>h.how==='rein')
 assert.ok(rein(left).length===1&&rein(left)[0].pan<-.2);assert.ok(rein(both).length===1&&!rein(both)[0].pan);assert.equal(rein(none).length,0)
}
assert.deepEqual(said({[St.Flow]:.5},{[St.Flow]:.6}).hits.map(h=>h.how),['blow'])
assert.deepEqual(said({[St.Flow]:.8},{[St.Flow]:.4}).hits.map(h=>h.how),['huff'])
// A very good jump is the quiet one: one deep push and a soft landing.
{
 const jump=(off:number,impulsion:number,balance:number)=>{
  const fx=new Impacts(),s=state(),e=(type:number,more:object={})=>fx.event({tick:900,type,index:3,value:0,limb:-1,plane:-1,u:0,v:0,...more} as never,c,s)
  e(H.TakeOff,{jump:{off,impulsion,balance}});e(H.Landing);const at=(how:string)=>fx.hits.find(h=>h.how===how)
  return {push:layers(at('push')!,new Takes()),land:layers(at('land')!,new Takes())}
 }
 const good=jump(.03,.9,.85),bad=jump(-.7,.3,.5),thuds=(l:ReturnType<typeof layers>)=>l.filter(x=>x.group==='thud')
 // Two takes in the same hundredth of a second are one push.
 const beats=(l:ReturnType<typeof layers>)=>new Set(thuds(l).map(x=>Math.round(x.after*50))).size
 assert.ok(beats(good.push)===1&&beats(bad.push)===2&&good.push[0].cut!<bad.push[0].cut!)
 assert.ok(good.land[0].level<bad.land[0].level&&good.land[0].cut!<bad.land[0].cut!)
 assert.ok(leap({off:.03,impulsion:.9,balance:.85})!>.9&&leap({off:.6,impulsion:.9,balance:.85})!<.01&&leap()===undefined)
}
// Riding 30 says it itself. A jump that came together is one push, his breath and the leather
// in a quiet hall, and nothing on him rattles. Behind a bad one everything does.
{
 const over=(good:number)=>{
  const fx=new Impacts(),s=state({189:.5}),e=(type:number,more:object={})=>fx.event({tick:s[0],type,index:3,value:0,limb:-1,plane:-1,u:0,v:0,...more} as never,c,s),jump={off:.03,impulsion:.9,balance:.85}
  e(H.TakeOff,{jump});e(H.Landing);fx.hits.length=0;s[189]=good;s[19]=.1;s[0]=2000
  e(H.TakeOff,{jump});for(let i=0;i<100;i++){s[0]++;fx.step(c,s)}s[19]=-1;e(H.Landing);return fx.hits
 }
 const fine=over(1),poor=over(0),how=(l:Hit[],k:string)=>l.filter(h=>h.how===k)
 assert.equal(how(fine,'air').length,1);assert.equal(how(fine,'loose').length,0);assert.equal(how(poor,'air').length,0);assert.equal(how(poor,'loose').length,1)
 const drum=(l:Hit[])=>layers(how(l,'push')[0],new Takes()),torn=(l:Hit[])=>drum(l).some(q=>/drag|brush/.test(q.group));assert.ok(!torn(fine)&&torn(poor))
 assert.ok(Math.min(...drum(fine).map(l=>l.cut!))<400,'the push is felt')
}
// Caught in the mouth he shakes his head at the next stride, and the bit rings. A rider
// who was left behind comes down in the saddle. Whoever goes with him hears neither.
{
 const after=(fold:number,mouth:number)=>{const fx=new Impacts();fx.event({tick:900,type:H.Jumped,index:3,value:.5,limb:-1,plane:-1,u:0,v:0,jump:{fold,mouth}} as never,c,state());return fx.hits}
 assert.deepEqual(after(.06,0),[]);assert.deepEqual(after(-.1,.1),[])
 assert.deepEqual(after(-.9,.8).map(h=>h.how).sort(),['caught','huff','sit']);assert.deepEqual(after(.7,0).map(h=>h.how),['sit'])
 const bad=after(-.9,.8),mild=after(-.5,.4),of=(l:Hit[],how:string)=>l.find(h=>h.how===how)!.level
 assert.ok(of(bad,'caught')>of(mild,'caught')&&of(bad,'sit')>of(mild,'sit'));for(const h of bad)assert.ok(layers(h,new Takes()).length>0)
 assert.deepEqual(between(),{mouth:0,seat:0})
}
// The third beat stands out for whoever has not found it, and goes when eight of ten have met it.
{
 const b=new Beats();assert.equal(b.need,1);for(let i=0;i<8;i++)b.hear(.9);assert.equal(b.need,0);for(let i=0;i<10;i++)b.hear(.2);assert.equal(b.need,1)
 const step=(limb:number,teaches:boolean)=>{const fx=new Impacts(),s=new Float32Array(192);s[4]=6;s[6]=3;s[8]=1;s[15]=15;s[19]=-1;s[10]=1.7;s[St.Impulsion]=.6;s[11]=.8;fx.teaches=()=>teaches;fx.event({type:1,tick:100,limb,u:0,v:0,value:6} as never,c,s);return fx.hits.find(h=>h.limb===limb)!}
 const first=(h:{level:number})=>20*Math.log10(h.level);assert.ok(first(step(3,true))-first(step(3,false))>5&&first(step(0,true))<first(step(0,false))-2)
 // The saddle speaks with that step, in the riding where each leg counts for itself.
 const e=new Ear(),s=new Float32Array(192),at:number[]=[];s[6]=3;s[19]=-1;s[10]=1.7;s[St.Aids]=2;for(let i=0;i<300;i++){s[7]=i/70%1;if(e.step(s).some(a=>a.kind==='lift'))at.push(s[7])}
 assert.ok(at.length>=4&&at.every(p=>p>=.47&&p<.5),at.join())
}
// Whole rounds of an older riding, whose hands lose their way in the drawn Grand Prix of Aachen and not in this one. The saddle comes up once in every stride, a sixth
// of a second before the hind foot, and grows towards the fence.
const deep:Record<string,number>={}
await Promise.all((['good','rush'] as const).map(async hand=>{
 const r=today(1,3,hand),run=afresh(r),s=run.s,fx=new Impacts(),takes=new Takes(),lifts:{tick:number,left:number,level:number}[]=[],hinds:number[]=[],air:[number,number][]=[]
 let flying=0,sum=0,n=0
 while(!run.finished&&s[0]<r.ticks){
  const was=fx.hits.length
  run.step(empty(),e=>{fx.event(e,c,s);if(e.type===1&&s[6]>=3&&e.limb===(s[8]>0?0:2))hinds.push(e.tick);if(e.type===3)flying=e.tick;if(e.type===12)air.push([flying,e.tick])})
  fx.step(c,s,run.rails)
  for(const h of fx.hits.slice(was)){if(h.how==='lift')lifts.push({tick:h.tick,left:s[St.Left],level:h.level});if(h.deep!==undefined&&h.limb===(s[8]>0?0:2)){sum+=h.deep;n++}}
 }
 deep[hand]=sum/n
 for(const h of fx.hits)for(const l of layers(h,takes))assert.ok(Number.isFinite(l.level)&&l.rate>.4&&l.rate<2&&l.take>=0,h.kind+' '+h.how)
 const gaps=lifts.map(l=>(hinds.find(t=>t>l.tick)??NaN)-l.tick).filter(Number.isFinite).sort((a,b)=>a-b),mid=gaps[gaps.length>>1]/120
 const close=lifts.filter(l=>l.left>=0&&l.left<1.2),far=lifts.filter(l=>l.left<0||l.left>4),mean=(l:typeof lifts)=>l.reduce((a,x)=>a+x.level,0)/l.length
 console.log(hand,'strides',hinds.length,'lifts',lifts.length,'before the hind foot',mid.toFixed(3),'s, near',mean(close).toFixed(3),'far',mean(far).toFixed(3))
 assert.ok(lifts.length>hinds.length*.85&&lifts.length<=hinds.length*1.1&&mid>.13&&mid<.2)
 assert.ok(mean(close)>1.5*mean(far))
 // Nothing of the horse sounds while he is in the air.
 for(const [a,b] of air)assert.ok(!fx.hits.some(h=>h.tick>a+30&&h.tick<b-1&&(h.kind==='breath'||h.how==='lift'||h.how==='leg')),`silence from ${a} to ${b}`)
}))
assert.ok(deep.good>deep.rush+.4,JSON.stringify(deep))
// Where each leg is his own (from version 26 on) one press is heard once, and a good one is told
// from a dead one. What the hands do within a stride is no sound of its own.
{
 const run=ridden({rider:'near',version:26,most:4000}),legs:number[]=[],reins:number[]=[],ear=new Ear();let presses=0,on=false,strides=0,was=0
 for(let t=1;t<run.rec.ticks;t++){
  run.seek(t);const s=run.s;for(const a of ear.step(s)){if(a.kind==='leg')legs.push(a.good!);if(a.kind==='rein')reins.push(t)}
  const now=s[St.LegL]>.3||s[St.LegR]>.3;if(now&&!on&&s[19]<0)presses++;on=now
  if(s[6]>=3&&s[7]<was-.5)strides++;was=s[7]
 }
 console.log(`26: ${presses} presses, heard ${legs.length}, of them good ${legs.filter(g=>g>.55).length}; reins ${reins.length} in ${strides} strides`)
 assert.ok(legs.length>presses*.7&&legs.length<presses*1.25);assert.ok(legs.filter(g=>g>.55).length>legs.length*.6);assert.ok(reins.length<strides*2)
}
// The longer a round stays clear, the less they talk between the fences. One rail
// and it is over.
{
 const mood=(jumps:number,faults=0)=>{const next=jumps+1,g=c.g[next];return talk(state({4:6,24:next,30:jumps,27:faults,1:g.p[0]-26*g.d[0],2:g.p[1]-26*g.d[1],25:100}),c)}
 const all=Array.from({length:c.g.length-4},(_,i)=>mood(i+1)),lost=Array.from({length:c.g.length-4},(_,i)=>mood(i+1,4))
 for(let i=1;i<all.length;i++)assert.ok(all[i]<=all[i-1]+.01)
 assert.ok(all[0]>.7&&all.at(-1)!<.3&&lost.at(-1)!>.7,all.map(x=>x.toFixed(2)).join(' '))
}
console.log('One can hear how he goes',deep)

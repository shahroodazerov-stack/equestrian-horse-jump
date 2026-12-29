// What the muscles do and what shakes: numbers that can be drawn, from every moment of a
// real round, without a jump and without a memory.
import assert from 'node:assert/strict'
import {exert,groups,at,shakeAt,shakes,size,slack,type Effort} from '../../web/horse/muscles'
import {gaits} from '../../web/horse/gait-trunk'
import {follow} from '../../web/horse/life'
import {mare} from '../rig-canvas'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair')

const calm:Effort={phase:0,rate:1.67,speed:6,lead:1,gaits:gaits(6),changed:Infinity,on:1,since:Infinity,until:Infinity,push:.2,size:.5,ready:0,grade:0,brake:0,turn:0,held:0}
const now=(e:Partial<Effort>)=>{const o=slack();const q={...calm,...e};q.gaits=e.gaits??gaits(q.speed);exert(o,q);return o}
const stride=(e:Partial<Effort>,k:number,n=240)=>Array.from({length:n},(_,i)=>now({...e,phase:i/n})[k])
const peak=(l:number[])=>l.indexOf(Math.max(...l))/l.length,wide=(l:number[])=>Math.max(...l)-Math.min(...l)
const near=(x:number,want:number,by:number,what:string)=>{const d=Math.abs((x-want+1.5)%1-.5);assert(d<=by,`${what} is hardest at ${x.toFixed(2)}, wanted ${want}`)}
// Where wires on real horses find each burst (docs/gaits.md, B): share of the stride from
// the first hind foot, right lead. The other lead is the mirror image.
near(peak(stride({},at('triceps',false))),.235+.15,.05,'triceps of the trailing foreleg')
near(peak(stride({},at('triceps',true))),.48+.15,.05,'triceps of the leading foreleg')
near(peak(stride({},at('croup',false))),.15,.04,'gluteus of the trailing hind leg')
near(peak(stride({},at('ham',true))),.235+.165,.05,'biceps of the leading hind leg')
// The wires give the mean of both sides. Ridden, one side follows the other (slice 22): from the saddle one sees them work in turn.
{const l=stride({},at('neck',false)),r=stride({},at('neck',true));near(peak(l.map((v,i)=>v+r[i])),.57,.03,'splenius');near(peak(r),.64,.02,'splenius beside the leading leg');near(peak(l),.50,.02,'splenius of the other side')
 // And a hard rein tightens the side it lies on, a soft one neither.
 const hard=now({rein:[.5,1]}),soft=now({rein:[.5,.5]}),none=now({});assert(hard[at('neck',true)]>soft[at('neck',true)]+.2&&hard[at('neck',false)]===soft[at('neck',false)]&&soft[at('neck',true)]===none[at('neck',true)])}
for(const g of groups)for(const p of [.1,.3,.55,.8])assert(Math.abs(now({phase:p})[at(g,false)]-now({phase:p,lead:-1})[at(g,true)])<1e-6,g+' does not mirror')
// More with speed, uphill, in the push; less than half of it in the air.
assert(wide(stride({speed:12},at('ham',true)))>1.1*wide(stride({speed:7},at('ham',true))))
assert(Math.max(...stride({speed:1.5,rate:.95},at('triceps',true)))<.6*Math.max(...stride({},at('triceps',true))))
assert(Math.max(...stride({grade:.15},at('croup',true)))>1.1*Math.max(...stride({},at('croup',true))))
{const push=now({on:0,since:.14,until:.5}),fly=now({on:0,since:.42,until:.30}),land=now({on:0,since:.7,until:-.06});for(const g of ['croup','thigh','ham','loin'] as const){assert(push[at(g,false)]>.7);assert(fly[at(g,false)]<.35*push[at(g,false)],g+' does not rest in the air')}assert(land[at('triceps',false)]>.6&&land[at('neck',false)]>.5)}
// Millimetres at the walk, two to three centimetres at the belly when he lands.
const mm=(e:Partial<Effort>,k:typeof shakes[number])=>1000*wide(stride(e,shakeAt(k)))
for(const [e,a,b] of [[{speed:1.5,rate:.95},1,8],[{speed:3.3,rate:1.38},6,22],[{},8,26],[{speed:9.5,rate:1.86},8,34]] as const){const got=mm(e,'bellyUp');assert(got>a&&got<b,`the belly goes through ${got.toFixed(1)} mm at ${e.speed??6} m/s`)}
{let low=0;for(let t=0;t<.6;t+=.005)low=Math.min(low,now({on:0,since:.7+t,until:-t,size:1})[shakeAt('bellyUp')]);assert(low<-.018&&low>-.034,`the belly falls ${low} m at the landing`)}

// A whole round, tick by tick, and again from the back in the wrong order.
{
 const run=ridden({rider:'good',seed:1,ring:0,most:4400}),actor=pair(await mare(true),0,0,true,run.course),events=run.rec.events
 const look=(tick:number)=>{run.seek(tick);follow(actor.way,{events,c:run.course,version:22},run.s);actor.pose(run.s,run.s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),22,run.shoesAt());return Float32Array.from(actor.work)}
 const seen=new Map<number,Float32Array>();let last:Float32Array|undefined,before:Float32Array|undefined,most=0,kick=0;const far=new Array(size).fill(0),names=[...groups.flatMap(g=>[g+' left',g+' right']),...shakes];let where='',at_=''
 const neck={least:{side:0,up:0,wide:1},most:{side:0,up:0,wide:1},tick:{side:0,up:0,wide:0}};let bent:{side:number,up:number,wide:number}|undefined
 for(let tick=1;tick<4300;tick++){
  const w=look(tick);assert(w.every(Number.isFinite))
  {const n={...actor.necks};for(const k of ['side','up','wide'] as const){neck.least[k]=Math.min(neck.least[k],n[k]);neck.most[k]=Math.max(neck.most[k],n[k]);if(bent)neck.tick[k]=Math.max(neck.tick[k],Math.abs(n[k]-bent[k]))}bent=n}
  w.forEach((x,i)=>{
   far[i]=Math.max(far[i],Math.abs(x))
   if(i<2*groups.length)assert(x>=0&&x<=1)
   if(last&&i<2*groups.length&&Math.abs(x-last[i])>most){most=Math.abs(x-last[i]);where=names[i]+' at '+tick}
   if(last&&i>=2*groups.length&&Math.abs(x-last[i])>kick){kick=Math.abs(x-last[i]);at_=names[i]+' at '+tick}
  })
  before=last;last=w;if(tick%97===0)seen.set(tick,w)
 }
 if(process.env.SAY)console.log(names.map((n,i)=>n+' '+far[i].toFixed(i<16?2:4)).join('\n'),'\n',most,where,kick,at_)
 for(let i=0;i<2*groups.length;i++)assert(far[i]>.4,names[i]+' never works')
 for(let i=2*groups.length;i<size;i++)assert(far[i]>.003&&far[i]<.032,`${names[i]} goes ${far[i]} m`)
 // The last stride before a fence may take .3 s, and there a muscle is hard within .06 s of it.
 // No flesh is faster than 1 m/s. In the ring of the real Athens fence follows fence more closely, and the croup of one push
 // comes to .305; the ring before it had .26.
 assert(most<.32,`a muscle jumps by ${most.toFixed(2)}: ${where}`);assert(kick<.0085,`flesh jumps by ${(1000*kick).toFixed(1)} mm: ${at_}`)
 // The neck itself: seen from the saddle it grows and shrinks by a fifth and bends to both sides, and never faster than half a metre a second.
 console.log('neck',JSON.stringify(neck,(_,x)=>typeof x==='number'?+x.toFixed(4):x))
 assert(neck.most.wide>1.06&&neck.most.wide<1.13&&neck.least.wide<.90&&neck.least.wide>.84&&neck.most.side>.02&&neck.least.side<-.02&&Math.max(neck.most.side,-neck.least.side)<.045,'the neck is a plank or a hose')
 assert(neck.tick.side<.0042&&neck.tick.up<.0042&&neck.tick.wide<.018,'the neck leaps')
 for(const [tick,w] of [...seen].reverse())look(tick).forEach((x,i)=>assert(Math.abs(x-w[i])<1e-6,`${names[i]} at ${tick} remembers`))
}
console.log('muscles work and rest where wires on real horses find it, and shake without a memory')

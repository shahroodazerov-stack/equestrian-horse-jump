// What the yard leaves in a round, measured with the riding of the career (23)
// and always the same hands on the same courses. Each kind of care is done to the
// same horses with the rules of the yard, then they are ridden, and what a rider
// could notice is counted. The effects that are promised in web/yard/effect.ts
// rest on this table, and tests/yard/effect.test.ts keeps a short version of it.
//   npx tsx tools/yard/felt.ts [n=24] [tall=130] [who=good] [only=oats,field] [nights=1]
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {formerly} from '../../content/circuit'
import {raised} from '../../content/classes'
import {recordOf,type Mount} from '../../content/horse'
import {St} from '../../content/ride-events'
import type {RideEvent} from '../../web/sim'
import type {Core} from '../../web/ride/core'
import {fatigueOf,type Horse} from '../../web/career'
import {strain} from '../../web/career/riding'
import {judge} from '../../web/yard/care'
import {moment,temper,type Life,type Moment} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import type {Shown} from '../../web/yard/effect'
import {cared,cares as works,finds} from '../../web/yard/evening'
import {able,settled} from '../../web/yard/record'
import {mountFor} from '../../web/yard/rounds'
import {freshest,tuned} from '../../web/yard/training'
import {pass} from '../../web/yard/week'
import {skills} from '../riding/players'
import {round as ride,type Round} from '../riding/round'

// BEFORE=1 leaves out web/yard/effect.ts: how it was until 24 December.
const old=!!process.env.BEFORE
process.env.RIDE22??=fileURLToPath(new URL('../../public/ride23.wasm',import.meta.url))
void readFileSync
export const at=moment(2,10)
const show=(rounds:number)=>({away:true,rounds,tall:1,plan:1}),home=(plan:number)=>({away:false,rounds:0,tall:1,plan})
// A horse of a career, nine years old, four ordinary weeks before a show.
export const plain=(i:number):Life=>{
 let l=lifeFor({id:i,look:i%6,age:7+i%6,scope:150,grade:130,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']},11+i,at-4)
 for(const [k,w] of [show(2),home(0),home(1),home(1)].entries())l=pass(l,w,at-4+k)
 return {...l,body:{...l.body,weight:50}}
}
const body=(l:Life,b:Partial<Life['body']>):Life=>({...l,body:{...l.body,...b}})
const feed=(l:Life,ration:[number,number,number]):Life=>judge(l,{did:'feed',ration,waited:true,seconds:20},at).life
const groom=(l:Life,gentle=1):Life=>judge(l,{did:'groom',clean:{neck:1,shoulder:1,back:1,belly:1,croup:1,legs:1,withers:1},lay:1,gentle,itched:true,feet:[true,true,true,true],felt:true,seconds:60},at).life
const out=(l:Life,field:0|1|2=1):Life=>judge(l,{did:'lead',slack:1,let:1,frights:[],field,seconds:60},at).life
// What can be done to a horse in a week, by the rules of the yard.
export const cares:Record<string,(l:Life)=>Life>={
 plain:l=>l,
 cared:l=>out(groom(feed(l,[3,2,1]))),
 'three oats':l=>feed(l,[3,3,1]),
 'five oats':l=>feed(l,[3,5,1]),
 'no oats':l=>feed(l,[2,0,0]),
 field:l=>out(l,1),
 'five oats and field':l=>out(feed(l,[3,5,1]),1),
 box:l=>({...l,field:0,sour:Math.max(l.sour,35)}),
 sour:l=>({...l,sour:65}),
 'trust 85':l=>({...l,trust:85}),
 'trust 30':l=>({...l,trust:30}),
 fat:l=>body(l,{weight:75}),
 thin:l=>body(l,{weight:27}),
 'legs 55':l=>body(l,{legs:55}),
 rub:l=>({...l,signs:[['rub',at,-1]]}),
 neglected:l=>({...body(feed(l,[3,5,0]),{weight:72}),field:0,sour:60,trust:35})
}
// And what is done in the evening at a show, for each thing that a day can leave.
export const nights=Object.fromEntries(finds.flatMap(f=>works.map(w=>[f+', '+w,(l:Life)=>cared(l,at,2,f,1,w,true)] as const))) as Record<string,(l:Life)=>Life>
export type Felt={mount:Mount,rounds:Round[],heat:number[],hand:number[],end:number[]}
export function felt(l:Life,i:number,seed:number,who:keyof typeof skills='good',tall=130,when:Moment=at,turn:(m:Mount)=>Mount=m=>m){
 // The old plans, so that the table can be laid beside the ones of before: they are longer than the drawn courses.
 const c=raised(formerly(i%8)[0],tall),own=recordOf({id:1,name:'x',look:l.frame,sex:0,age:9},7),r=old?tuned(able(own,l,when),l,when):settled(own,l,when),m=turn(mountFor(r,l,when,c))
 let pull=0,ticks=0,late=0,lates=0,hot=0,low=0,most=0,open=false;const events:RideEvent[]=[]
 // The bench keeps what it needs of a round. The yard reads the events, so they are listened to on the way.
 const listen=(sim:Core)=>{if(open)return;open=true;const step=sim.step.bind(sim);sim.step=(m,heard)=>step(m,e=>{events.push({...e});heard(e)})}
 const q=ride(c,skills[who],{traits:m,seed,fatigue:strain(fatigueOf({fresh:Math.min(96,freshest(l))} as Horse)),act:(s,_,sim)=>{listen(sim);most=Math.max(most,s[St.Heat]);if(!hot&&s[St.Heat]>.45)hot=s[24];if(!low&&s[St.Tank]<.5)low=s[24];if(s[19]<0&&s[4]>3){if(s[24]<=4){pull+=s[St.Hand];ticks++}else if(s[24]>=9){late+=s[St.Hand];lates++}}}})
 return {m,q,c,events,pull:pull/Math.max(1,ticks),late:late/Math.max(1,lates),hot,low,most,of:c.g.length-2}
}
// Would a rider notice it, beside the same round on the horse as the groom sends
// it? A sign on the screen that comes or stays away, or three fences sooner or
// later. Or a jump that it saved. Rails and bucks are left out here: they fall
// differently as soon as anything is different, so they are counted in the mean.
type One=ReturnType<typeof felt>
const signs=(a:One)=>[a.hot||99,a.low||99]
export function noticed(a:One,b:One):string{
 const [h0,l0]=signs(a),[h1,l1]=signs(b)
 if(Math.abs(h0-h1)>=3)return h0<h1?'strong':'quiet'
 if(Math.abs(l0-l1)>=3)return l0<l1?'empty':'lasts'
 return a.q.fences.some((q,i)=>q.jump?.saved&&!b.q.fences[i]?.jump?.saved)?'saved':''
}
// What the signs of the ride showed at each take-off, as web/yard/feature.ts notes it.
export const shownIn=(a:One):Shown[]=>a.q.fences.filter(q=>q.jump).map(q=>[q.i,q.heat,q.tank])
const base=new Map<string,One>()
const mean=(v:readonly number[])=>v.length?v.reduce((n,q)=>n+q,0)/v.length:0
export type Row={rails:number,clear:number,stops:number,time:number,pull:number,heat:number,speed:number,tank:number,hind:number,first:number,saved:number,bucks:number,late:number,most:number,hot:number,low:number,shows:number,sinks:number,felt:number,seen:Record<string,number>,m:Mount}
export function row(f:(l:Life)=>Life,n=24,who:keyof typeof skills='good',tall=130,turn?:(m:Mount)=>Mount):Row{
 const all=Array.from({length:n},(_,i)=>felt(f(plain(i%12)),i,40+i,who,tall,at,turn)),fences=(from:number,to?:number)=>all.flatMap(a=>a.q.fences.filter(q=>q.jump).slice(from,to)),jumps=(from:number,to?:number)=>fences(from,to).map(q=>q.jump!)
 const m=Object.fromEntries(Object.keys(all[0].m).map(k=>[k,mean(all.map(a=>a.m[k as keyof Mount]))])) as Mount
 const when=(k:'hot'|'low')=>mean(all.filter(a=>a[k]).map(a=>a[k]))
 const seen:Record<string,number>={};all.forEach((a,i)=>{const key=[i,who,tall].join();let b=base.get(key);if(!b)base.set(key,b=felt(plain(i%12),i,40+i,who,tall));const w=noticed(a,b);if(w)seen[w]=(seen[w]??0)+1})
 return {m,seen,felt:Object.values(seen).reduce((q,v)=>q+v,0)/n,late:mean(all.map(a=>a.late)),most:mean(all.map(a=>a.most)),shows:mean(all.map(a=>Number(!!a.hot))),hot:when('hot'),sinks:mean(all.map(a=>Number(!!a.low))),low:when('low'),rails:mean(all.map(a=>a.q.rails)),clear:mean(all.map(a=>Number(a.q.status===1&&!a.q.faults))),stops:mean(all.map(a=>a.q.stops)),time:mean(all.filter(a=>a.q.status===1).map(a=>a.q.time)),pull:mean(all.map(a=>a.pull)),
  heat:mean(fences(0,3).map(q=>q.heat)),speed:mean(fences(0,3).map(q=>q.speed)),tank:mean(all.map(a=>a.q.fences.filter(q=>q.jump).at(-1)?.tank??0)),hind:100*mean(jumps(-3).map(j=>j.hind)),first:100*mean(jumps(0,3).map(j=>j.hind)),saved:mean(all.map(a=>a.q.fences.filter(q=>q.jump?.saved).length)),bucks:mean(all.map(a=>a.q.fences.filter(q=>/buck|spook/.test(q.more)).length))}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),n=Number(o.n??24),only=o.only?.split(',')
 console.log('| care | noticed | clear | rails | stops | seconds | most heat | Temper on screen, from fence | Strength on screen, from fence | hand 1-4 | hand 9 on | hind cm 1-3 | hind cm last 3 | strength left | saved | bucks | power scope care courage temper stamina | str sup ride tech | trust |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
 for(const [k,f] of Object.entries(o.nights?nights:cares)){
  if(only&&!only.includes(k))continue
  const r=row(f,n,(o.who??'good') as 'good',Number(o.tall??130)),m=r.m,w=(...k:(keyof Mount)[])=>k.map(q=>m[q].toFixed(0)).join(' ')
  console.log(`| ${k} | ${(100*r.felt).toFixed(0)} % (${Object.entries(r.seen).sort((a,b)=>b[1]-a[1]).slice(0,3).map(q=>q.join(' ')).join(', ')}) | ${(100*r.clear).toFixed(0)} | ${r.rails.toFixed(2)} | ${r.stops.toFixed(2)} | ${r.time.toFixed(2)} | ${r.most.toFixed(2)} | ${(100*r.shows).toFixed(0)} %, ${r.hot.toFixed(0)} | ${(100*r.sinks).toFixed(0)} %, ${r.low.toFixed(0)} | ${r.pull.toFixed(3)} | ${r.late.toFixed(3)} | ${r.first.toFixed(1)} | ${r.hind.toFixed(1)} | ${r.tank.toFixed(3)} | ${r.saved.toFixed(2)} | ${r.bucks.toFixed(2)} | ${w('power','scope','care','courage','temper','stamina')} | ${w('strength','suppleness','rideability','technique')} | ${w('trust')} |`)
 }
}
export {temper}

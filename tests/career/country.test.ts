// The country classes of the career are a skill. Who gallops flat out and presses Space anywhere
// seldom wins, who rides to the clock is placed often, and a weekend that was begun on the older
// riding ends on it, by the rule it was begun with. Run: npx tsx tests/career/country.test.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../../content/season-plan'
import {Happens} from '../../content/ride-events'
import {entries,rideAs,sheetOf,table,type Kept,type Who} from '../../tools/career/country'
import * as K from '../../web/career'
import {classes,courseOf,off,standings,toTheTime,waited,waiting,type Row} from '../../web/contest'
import {byTheClock,galloped,older,versionOf} from '../../web/career/riding'
import {today} from '../../web/career/showday'
import {desk} from '../../web/career/desk'
import {blank} from '../../web/career/facts'
import {newest} from '../../web/riding-core'
import {checked,fresh} from '../../web/vault'

ok.equal(galloped,32,'The career gallops on the riding that its rivals were measured on');ok.equal(versionOf([1]),older);ok.equal(versionOf([1,2]),galloped)
// --- Rules ------------------------------------------------------------------------------
const ride=calendar(1).find(s=>s.legs.includes('ride'))!,combined=calendar(1).find(s=>s.legs.includes('combined'))!
{
 const [k]=classes(ride),row=(id:number,f:number,t:number,near?:number):Row=>({id,h:'',r:[[f,t,0,...(near===undefined?[]:[near])]] as Row['r']}),order=(...r:Row[])=>standings(k,r).map(q=>q.row.id)
 ok.deepEqual(order(row(1,0,260,off(260,300)),row(2,0,297,off(297,300)),row(3,.4,301,off(301,300)),row(4,20,300,0)),[2,1,3,4],'Faults first, then nearest to the time')
 ok.deepEqual(order(row(1,0,260),row(2,0,297)),[1,2],'A class from before still goes to the faster one')
 // From the last fence home at a canter, and at a walk.
 const c=courseOf(ride,1,k),i=c.g.length-2,g=c.g[i],e=c.g.at(-1)!,far=Math.hypot(g.p[0]-e.p[0],g.p[1]-e.p[1]),came=(v:number)=>waited(c,[{type:Happens.Landing,index:i,tick:1000},{type:Happens.Finish,index:-1,tick:1000+far/v*120}])
 ok.ok(!came(7)&&!came(3.6)&&came(1.7));ok.ok(!waited(c,[{type:Happens.Landing,index:i,tick:1000}]),'Nobody waits who did not come home')
}
// --- Weekends, begun today and begun before ------------------------------------------------
const begun=(show:typeof ride)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:1,horse:'Paperboat',hard:1,seed:6});while(c.state!.week<show.week)K.endWeek(c);ok.equal(K.arrive(c,show.id,[1]),'');ok.equal(K.enter(c,1),'');return c}
const disk=(c:K.Career)=>checked(JSON.parse(JSON.stringify({...fresh(),career:c}))).career!
{
 const c=disk(begun(ride)),t=K.ticket(c)!,live=c.state!.visit!.live!;ok.equal(today(c)!.version,galloped);ok.equal(live.v,galloped);ok.ok(live.rows.every(toTheTime))
 ok.equal(K.chase(c.state!,t.cls,live,0),undefined,'Nobody has a time to beat, everybody rides against the clock')
 // Who waits in front of the finish pays for it, and it is said.
 const i=t.course.g.length-2,v=desk(c,blank()).ridden(t.course,[{type:Happens.Landing,index:i,tick:1000},{type:Happens.Finish,index:-1,tick:9000}] as never,{status:1,score:0,time:t.course.limit-1} as never,{tired:.1})!.verdict,me=v.rows.find(q=>!q.id)!.r[0]
 ok.deepEqual(me,[waiting,t.course.limit-1,0,1]);ok.ok(v.notes.some(n=>n.includes(String(waiting))));disk(c)
}
{
 // One from before: the number 21, and rounds without a fourth place.
 const c=begun(ride),l=c.state!.visit!.live!;l.v=older;l.rows=l.rows.map(q=>({...q,r:q.r.map(r=>r.slice(0,3) as typeof r)}))
 const had=disk(c);ok.equal(today(had)!.version,older,'Begun on 21, finished on 21')
 const limit=K.ticket(had)!.course.limit,v=K.ridden(had,{status:1,score:0,time:limit*.7,tired:.1,waited:true})!;ok.equal(v.place,1,'And by the rule of that day');ok.equal(v.rows.find(q=>!q.id)!.r[0].length,3)
 // One that was begun on 27 ends on it, by the rule of today.
 const last=begun(ride);last.state!.visit!.live!.v=27;const kept=disk(last);ok.equal(today(kept)!.version,27,'Begun on 27, finished on 27');const at_=K.ticket(kept)!.course.limit;ok.equal(K.ridden(kept,{status:1,score:0,time:at_-1,tired:.1})!.rows.find(q=>!q.id)!.r[0][3],1)
 const none=begun(ride);delete none.state!.visit!.live!.v;ok.equal(today(disk(none))!.version,older,'Older still, without a number')
}
for(const v of [byTheClock,30]){
 // Begun on a riding that is finished by now: ridden to its end on it, and still against the clock.
 const c=begun(ride);c.state!.visit!.live!.v=v;const had=disk(c);ok.equal(today(had)!.version,v)
 const limit=K.ticket(had)!.course.limit,got=K.ridden(had,{status:1,score:0,time:limit-5,tired:.1,waited:true})!;ok.deepEqual(got.rows.find(q=>!q.id)!.r[0],[waiting,limit-5,0,5],'Begun on '+v)
}
{
 const c=begun(combined);ok.equal(K.ticket(c)!.course.mode,1);ok.equal(today(c)!.version,older,'Dressage stays where it is');ok.equal(K.ridden(c,{status:1,score:70,time:300,tired:.05})!.again,true)
 ok.equal(K.ticket(c)!.course.mode,2);ok.equal(today(c)!.version,galloped);const limit=K.ticket(c)!.course.limit,v=K.ridden(c,{status:1,score:0,time:limit-5,tired:.1})!;ok.equal(v.rows.find(q=>!q.id)!.r[1][3],5)
 const was=begun(combined);was.state!.visit!.live!.v=older;K.ridden(was,{status:1,score:70,time:300,tired:.05});ok.equal(today(was)!.version,older,'Dressage was ridden before the change: the country as well on 21')
}
// --- Real rounds, all eight countries, among the fields of five worlds at the strength of a new career
const rounds:Kept[]=[],list=entries();ok.equal(list.length,calendar(1).filter(s=>places[s.place].land).length)
for(const who of ['flat 8','good, clock','near, clock'] as Who[])for(const seed of [1,2])for(const e of list){const r=rideAs(e,who,seed,galloped);rounds.push({show:e.show.id,who,seed,version:galloped,r:sheetOf(r),limit:e.course.limit,end:''})}
{
 // The beach, where flat out always comes home: he stops in front of the finish until the clock is right.
 const e=list.find(e=>e.course.land==='shore')!,r=rideAs(e,'flat, waits',1,galloped);ok.ok(r.result.status===1&&waited(r.c,r.events));ok.ok(sheetOf(r)[0]>=waiting)
}
const at=table(50,rounds),share=(who:Who)=>{const c=at.get(who)!;return {home:c.home/c.n,won:c.wins/c.n,three:c.three/c.n,placed:c.places/c.n}},flat=share('flat 8'),good=share('good, clock'),near=share('near, clock'),say=(q:typeof flat)=>[q.home,q.won,q.three,q.placed].map(n=>Math.round(100*n)).join(', ')
console.log(`Home, won, first three, first eight in %: flat out ${say(flat)}; good ${say(good)}; nearly perfect ${say(near)}`)
ok.ok(flat.won<=.1,'Flat out wins: '+flat.won)
ok.ok(good.home>=.8&&good.placed>=.4&&good.won>=.03&&good.won<.5,'good: '+say(good))
ok.ok(near.won>=.12&&near.won<.7&&near.won>flat.won+.08&&near.three>=.3,'near: '+say(near))

// A round of the career is ridden on the riding its rivals were measured with,
// by the horse from the yard as it is today, and a class that was started on the
// older riding is finished on it. Run: npx tsx tests/career/riding.test.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../../content/season-plan'
import {mountNames} from '../../content/horse'
import {coreAt,ridden} from '../../tools/career/saddle'
import * as K from '../../web/career'
import {floorAt} from '../../content/small'
import {courseOf} from '../../web/contest'
import {galloped,measured,older,strain} from '../../web/career/riding'
import {mountFor,today} from '../../web/career/showday'
import {supported} from '../../web/riding-core'
import {Run} from '../../web/run'
import {checked,fresh,type Ride} from '../../web/vault'

// A ring that is narrower than the field of those ridings. Every place has its own size today, and none is just as wide as that field.
const hall=(s:{place:string})=>floorAt(places[s.place].site).half<floorAt().half
const found=(narrow=true)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:1,horse:'Paperboat',hard:1,seed:6}),y=c.state!;const s=calendar(1).find(s=>!s.level&&s.week>(narrow?3:8)&&!places[s.place].land&&hall(s)===narrow)!;while(y.week<s.week)K.endWeek(c);ok.equal(K.arrive(c,s.id,[1]),'');ok.equal(K.enter(c,1),'');return c}
let told=''
const disk=(c:K.Career,rides:Ride[]=[])=>JSON.parse(JSON.stringify({...fresh(),career:c,rides})),c=found(),y=c.state!,h=y.horses[0]
ok.ok(supported(measured)&&measured>older)
// --- The horse from the yard, on its own riding ------------------------------------
{
 const t=K.ticket(c)!,d=today(c)!;ok.equal(d.version,measured);ok.deepEqual(d.mount,mountFor(c,1));ok.equal(d.fatigue,strain(t.fatigue));ok.ok(strain(.1)<.04&&strain(.3)>.1&&strain(.85)>.8,'An ordinary week is not felt, two shows too many are');ok.ok(mountNames.every(k=>Number.isFinite(d.mount[k])))
 h.shaken=1;ok.ok(today(c)!.mount.courage<d.mount.courage,'After a fall it looks twice');delete h.shaken
 const course=K.rideOf(c,t),r=ridden(course,d,'good',{seed:2});ok.ok(r.version===measured&&r.result.status===1,'It gets round');ok.deepEqual(r.mount,d.mount)
 // The round is kept with the horse in it and comes out of the save the same.
 const kept=checked(disk(c,[r])).rides[0],again=new Run(coreAt(kept.version),kept.c,kept.horse,kept.help,kept.fatigue,kept.start,kept);while(!again.finished&&again.s[0]<kept.ticks)again.step([0,0,0,0,0,0,0,0]);ok.equal(again.s[27],r.result.score);ok.ok(Math.abs(again.s[26]-r.result.time)<.02)
 // What it is born with decides about the rails: the same rider, the same course,
 // where the fences are high enough to ask for it.
 const high=courseOf(t.show,1,{...t.cls,tall:140})
 const down=(care:number,power:number)=>Array.from({length:14},(_,i)=>ridden(high,{...d,mount:{...d.mount,care,power}},'good',{seed:i}).result.score).reduce((a,b)=>a+b,0)
 const bad=down(15,30),fine=down(85,75);ok.ok(bad>fine*1.3+4,`A careless, weak horse ${bad} faults, a careful, strong one ${fine}`)
 // And so does the week before it.
 const tired=Array.from({length:14},(_,i)=>ridden(high,{...d,fatigue:.7},'good',{seed:i}).result.score).reduce((a,b)=>a+b,0),rested=Array.from({length:14},(_,i)=>ridden(high,{...d,fatigue:0},'good',{seed:i}).result.score).reduce((a,b)=>a+b,0)
 told=`careless ${bad}, careful ${fine}, tired ${tired}, rested ${rested}`
 ok.ok(tired>rested*1.1,`Tired ${tired} faults, rested ${rested}`)
}
// --- Saves from before ------------------------------------------------------------------
{
 // In a hall that is narrower than the ring of those ridings he would go on through the wall.
 for(const v of [undefined,25,26]){const was=disk(c);was.career!.state!.visit!.live!.v=v;ok.equal(today(checked(was).career!)!.version,measured,'A class in a narrow hall goes on with the riding of today')}
 const c2=found(false);{const c=c2
 const was=JSON.parse(JSON.stringify(c)) as K.Career;delete was.state!.visit!.live!.v
 const old=checked(disk(was)).career!;ok.equal(today(old)!.version,measured,'A wide lawn has more room than the field of the older riding, so it goes on with the riding of today')
 K.ridden(old,{status:1,score:4,time:66,tired:.1});const v=old.state!.visit!;v.next=1;if(K.enter(old,1)==='')ok.equal(today(old)!.version,measured,'The next class is ridden on the new one')
 // Begun on one of the ridings between: today's one as well, and the horse as it is. No show has a ring of the old size any more.
 for(const v of [25,26]){const was=disk(c);was.career!.state!.visit!.live!.v=v;const old=checked(was).career!,d=today(old)!;ok.equal(d.version,measured);ok.deepEqual(d.mount,mountFor(old,1))}
 ok.throws(()=>{const bad=disk(c);bad.career.state.visit.live.v=3;checked(bad)})
 }
}
// --- Between two classes ------------------------------------------------------------------
{
 const c=found();c.state!.visit!.live=undefined;ok.equal(today(c),undefined);const d=today(c,'Paperboat')!;ok.equal(d.version,measured);ok.deepEqual(d.mount,mountFor(c,1),'For the warm-up')
 const q=c.state!.market[0];ok.equal(today(c,q.name)!.version,measured,'And a horse of the market that is tried');ok.equal(today(c,'Nobody'),undefined)
}
// Dressage stays where it is. The country has a riding of its own, see country.test.ts.
{
 const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:1,horse:'Paperboat',hard:1,seed:6}),y=c.state!,s=calendar(1).find(s=>s.legs.includes('combined')||s.legs.includes('ride'))!;while(y.week<s.week)K.endWeek(c)
 ok.equal(K.arrive(c,s.id,[1]),'');ok.equal(K.enter(c,1),'');ok.equal(today(c)!.version,s.legs.includes('combined')?older:galloped)
}
console.log(`Faults of 14 rounds: ${told}`)
console.log(`A round of the career is ridden on ${measured} by the horse from the yard, and so is what was started on ${older} in a ring of another size`)

// The one test that counts. A mare of the career is covered. You are there when
// the foal stands, you name it, teach it, wait for it, put a rider on it, take
// it into a box and bring it on. At five it goes into its first class, and that
// round is ridden with the real simulation. Then the game is saved and loaded,
// and it is all still there. With --print both diaries are written out.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {checked,fresh} from '../../web/vault'
import {inWeek} from '../../content/season-plan'
import {recordOf,checkedMount} from '../../content/horse'
import {diaryKeys,seenKeys,sentence} from '../../content/yard/diary'
import {afterRide,afterWeek,kept,mountOn} from '../../web/yard/calendar'
import {judge} from '../../web/yard/care'
import type {Deed} from '../../web/yard/hands'
import {hooks} from '../../web/yard/hooks'
import {answer,signsOf} from '../../web/yard/health'
import {ageOf,moment,seasonOf,sound,weekOf,type Entry,type Life} from '../../web/yard/life'
import {within} from '../../web/yard/growth'
import {keyOf} from '../../web/yard/pedigree'
import {keep,lifeOf,wornBy} from '../../web/yard/record'
import {coverMare,dueOf,lesson,lessonsFor,mayCover,mayMove,moveIn,nameFoal,night,shelfOf,store,suitors,settleUp} from '../../web/yard/shelf'
import {advise,readiness,write7} from '../../web/yard/training'
import {round} from '../../tools/yard/hand'

const print=process.argv.includes('--print'),say=(...t:unknown[])=>{if(print)console.log(...t)}
hooks.record=(y,h)=>{const at=moment(1,y.week);return keep(y,{...h},lifeOf(y,h,at),at).record??recordOf(h,y.seed)}
let c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:9},40000);hooks.week=(y,s,away)=>{afterWeek(y as K.State,s,away);if(c.state===y)settleUp(c)}
c.state!.horses[0].sex=0;c.state!.works.boxes=1
const now=()=>moment(c.season,c.state!.week),mare=1,pat:Deed={did:'groom',clean:{neck:1,withers:1,back:1,croup:1,shoulder:1,belly:.6,legs:.6},lay:.9,gentle:.95,itched:true,feet:[true,true,true,true],felt:true,seconds:60},lead:Deed={did:'lead',slack:.8,let:1,frights:[],field:1,seconds:60}
// What you do in a week: brush it, take it out, listen, and write its seven days.
function care(id:number){
 const y=c.state!,at=now(),h=y.horses.find(q=>q.id===id);if(!h)return
 let l=lifeOf(y,h,at);for(const s of signsOf(l))if(s[3]===undefined){const a=answer(l,s[0],1,at);l=a.life;c.cash-=a.price}
 l=judge(l,at%2?pat:lead,at).life;const [life,plan]=write7(l,advise(l,at).days);h.plan=plan;keep(y,h,life,at)
}
let guard=0;const week=()=>{assert.ok(guard++<420,'It takes too long');for(const h of c.state!.horses)care(h.id);c.cash=Math.max(c.cash,9000);K.endWeek(c)}

// --- A stallion for this mare, and the wait -------------------------------------------------
while(weekOf(now())<9)week()
let tries=0;while(!(dueOf(c.state!,mare)?.end[0]==='foal')){if(!mayCover(c,mare)){tries++;c.cash=30000;const good=suitors(c).filter(s=>s.stallion&&s.fee<3200).sort((a,b)=>b.fee-a.fee)[0];assert.equal(coverMare(c,mare,good.key,'chilled'),'')}week()}
while(!shelfOf(c.state!).young.length)week()
// --- The night ------------------------------------------------------------------------------------
const foal=()=>shelfOf(c.state!).young[0],id=foal().id,when=night(foal());assert.ok(when.stood>=12&&foal().life.dam===keyOf(mare));assert.equal(lesson(c,id,'touch',1)instanceof Object&&foal().life.diary.at(-1)![1],'learned');assert.ok(nameFoal(c,id,'Small Hours'))
say('Born in season',c.season,'after',tries,'tries, at',when.hour+':'+String(when.minute).padStart(2,'0')+', on its feet after',when.stood,'minutes')
// --- By hand, one thing at a time --------------------------------------------------------------------
const born={trust:foal().life.trust,nature:[...foal().life.nature]};let taught=1
while(mayMove(c,id)!==''){const q=foal();for(const l of lessonsFor(q,now()).slice(0,1))if('went'in(lesson(c,id,l.id,.95)))taught++;if(ageOf(foal().life,now())>=4&&mayMove(c,id)==='boxes')assert.fail('No box');week()}
assert.ok(foal().life.diary.some(e=>e[1]==='backed')&&taught>=10,'Taught '+taught);assert.ok(foal().life.trust>born.trust+15);assert.equal(moveIn(c,id),'');const at4=now()
const mine=()=>c.state!.horses.find(h=>h.id===id)!,life=()=>mine().record!.life as unknown as Life,then=[...life().skill];assert.equal(kept(c.state!,mine(),c.season),'young')
// --- A year of work, and the first class ----------------------------------------------------------------
const show=()=>inWeek(c.season,c.state!.week).find(s=>!s.level&&!s.legs.includes('ride')&&!s.legs.includes('combined')&&K.classes(s).some(k=>k.need<=mine().grade&&!K.classOpen(c,s,k)))
while(mine().age<5||weekOf(now())<6||!show())week()
say('A year in the box:',then.join(' '),'to',life().skill.join(' '),'of',within(life(),now()).join(' '));assert.ok(now()-at4>=47&&life().skill[4]>then[4]+3&&life().skill[3]>then[3]+3,'A year of work shows: '+then+' '+life().skill);assert.equal(kept(c.state!,mine(),c.season),'')
{const l=life(),a=advise(l,now(),'show'),[own,plan]=write7(l,a.days);mine().plan=plan;keep(c.state!,mine(),own,now())}const before=c.state!.week;K.endWeek(c);if(c.state!.week===before||!show())while(!show())week()
const r=readiness(life(),now()),s=show()!;say('First class at',mine().age,'in',s.id+', ready for',mine().grade,'cm of',mine().scope+',',r.state,r.score,'trust',life().trust.toFixed(0));assert.equal(mine().age,5);assert.ok(['right','fair'].includes(r.state),r.state)
c.cash=20000;assert.equal(K.arrive(c,s.id,[id]),'');for(const k of K.classes(s)){if(K.classOpen(c,s,k)||k.need>mine().grade){K.skip(c);continue}break}
assert.equal(K.enter(c,id),'');const t=K.ticket(c)!,course=K.rideOf(c,t);assert.equal(course.entry!.horse,'Small Hours');assert.ok(checkedMount(mountOn(c,mine(),course)))
const ride=round(course,K.buildOf(mine()),t.fatigue,{seed:5,error:.35});assert.equal(ride.result.status,1,'Home');assert.equal(afterRide(c,ride)!.id,id);const v=K.ridden(c,{status:ride.result.status,score:ride.result.score,time:ride.result.time,tired:.1})!
say('Its first round:',ride.result.score,'faults in',ride.result.time.toFixed(2)+' s over',course.g.filter(g=>g.k).length,'fences at',t.cls.tall,'cm, place',v.place,'of',v.rows.length);assert.ok(life().diary.some(e=>e[1]==='first'&&e[3]===t.cls.tall));assert.equal(mine().rides,1)
while(c.state!.visit&&!c.state!.visit.live&&c.state!.visit.next<K.classes(s).length)K.skip(c);if(c.state!.visit?.live)while(K.ticket(c)&&K.ridden(c,{status:6,score:0,time:30,tired:.1})!.again);K.endWeek(c)
// --- Save, load, and it is all still there ---------------------------------------------------------------------
{
 const old=JSON.stringify(c),back=checked({...fresh(),rides:[JSON.parse(JSON.stringify(ride))],career:JSON.parse(old)});assert.equal(JSON.stringify(back.career),JSON.stringify(checked({...fresh(),career:JSON.parse(old)}).career));assert.equal(back.rides[0].c.entry!.horse,'Small Hours')
 const h=back.career!.state!.horses.find(q=>q.id===id)!,l=h.record!.life as unknown as Life;assert.ok(sound(l));assert.deepEqual(l,life());assert.deepEqual(l.nature,born.nature);assert.equal(l.dam,keyOf(mare));assert.equal(l.diary[0][1],'born');for(const k of ['born','stood','named','learned','backed','moved','first'])assert.ok(l.diary.some(e=>e[1]===k),k+' is remembered')
 assert.deepEqual(shelfOf(back.career!.state!).names[keyOf(id)],['Small Hours',l.sire,l.dam]);assert.equal(wornBy(h,now()).coat,wornBy(mine(),now()).coat)
 c=back.career!;K.endWeek(c);assert.ok(sound(life()));void store
}
// --- Two diaries, side by side: two animals, or two rows of numbers? ------------------------------------------------
{
 const mum=c.state!.horses.find(h=>h.id===mare)!,both=[mine(),mum].map(h=>({name:h.name,told:(h.record!.life as unknown as Life).diary.map((e,i)=>[e,sentence(e,h.name,i)] as [Entry,string])}))
 for(const b of both)for(const [e,t] of b.told)assert.ok(t.length>10&&!/undefined|NaN|\[object/.test(t),b.name+' '+JSON.stringify(e)+' '+t)
 const said=both.map(b=>new Set(b.told.map(q=>q[1].replaceAll(b.name,'…'))));assert.ok([...said[0]].filter(x=>said[1].has(x)).length<said[0].size*.35,'Two horses, two diaries')
 for(const b of both)say('\n### '+b.name+'\n'+b.told.slice(-60).map(([e,t])=>'- Season '+seasonOf(e[0])+', week '+weekOf(e[0])+': '+t).join('\n'))
 assert.ok(diaryKeys.length>=30&&seenKeys.length===5+7+6)
}
console.log('From the covering to the first class in '+guard+' weeks, and all of it is in the save')

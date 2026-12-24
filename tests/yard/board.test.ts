// The board of the tack room: what a week promises is what it does, what waits
// for an answer is asked, and nobody is told what nobody can know. With --print
// it shows the board of one horse and the news of a year.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {checked,fresh} from '../../web/vault'
import {leads,remarks,pasts,waits,weekdays} from '../../content/yard/board'
import {calendar} from '../../content/season-plan'
import {work} from '../../content/yard/work'
import {afterWeek} from '../../web/yard/calendar'
import {ahead,behind,choices,coming,leaveIt,news,nothingYet,pages,ready,remember,reply,setDay,setWeek,weeksFor} from '../../web/yard/board'
import {hooks} from '../../web/yard/hooks'
import {moment,write} from '../../web/yard/life'
import {keep,lifeOf} from '../../web/yard/record'
import {barred,coverMare,dueOf,mayCover,settleUp,shelfOf,suitors} from '../../web/yard/shelf'

const print=process.argv.includes('--print'),say=(...t:unknown[])=>{if(print)console.log(...t)}
let c!:K.Career;hooks.week=(y,s,away)=>{afterWeek(y as K.State,s,away);if(c?.state===y)settleUp(c)}
const at=()=>moment(c.season,c.state!.week),life=(h:K.Horse)=>structuredClone(lifeOf(c.state!,h,at()))
c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:21},60000);const y=c.state!,h=y.horses[0];h.sex=0
// Every text that a page could get: finished, and no hole in it.
const whole=(v:unknown,where='')=>{if(typeof v==='string')assert.ok(v.length>1&&!/undefined|NaN|\{|\}|\[object/.test(v),where+': '+v);else if(typeof v==='number')assert.ok(Number.isFinite(v),where);else if(v&&typeof v==='object')for(const [k,q] of Object.entries(v))whole(q,where+'/'+k)}

// --- Before the first week ---------------------------------------------------------------------
assert.equal(behind(c,h),undefined);whole(nothingYet(h));whole(choices());assert.equal(choices().length,10);assert.equal(weekdays().length,7)
for(const [k,f] of Object.entries({...remarks,...pasts,...waits}))whole(f('Thalia',2,3,4),k)
whole(ready(c,h));const first=ahead(c,h);whole(first);assert.equal(first.own,false);assert.equal(first.days.length,7)

// --- A week of your own: what it promises and what it does -------------------------------------------
const was=life(h);was.skill=was.skill.map((v,i)=>Math.max(5,Math.min(v,was.cap[i])-6)) as typeof was.skill;was.body.legs=88;delete was.signs;delete was.body.hurt;keep(y,h,was,at())
h.grade=100
setWeek(c,h,[0,5,2,8,4,2,0]);const plan=ahead(c,h);whole(plan);assert.ok(plan.own&&plan.days.map(d=>d.kind).join()==='0,5,2,8,4,2,0');assert.ok(!plan.days.some(d=>d.does))
assert.ok(plan.days[1].hard&&plan.days[1].legs<0&&plan.days[1].spring<0&&plan.days[0].legs>0&&plan.days[0].spring>0,'Hard days cost, quiet days give back')
assert.deepEqual(ahead(c,h,[0,5,2,8,4,2,0]).sums,plan.sums,'A wish is the same as the plan');const before=JSON.stringify(h);ahead(c,h,[6,6,6,6,6,6,6]);assert.equal(JSON.stringify(h),before,'Asking changes nothing')
K.endWeek(c);const done=behind(c,h)!;whole(done);assert.ok(!done.away);assert.deepEqual(done.days.map(d=>d.kind),plan.days.map(d=>d.does?.kind??d.kind))
for(const [name,by] of plan.sums.builds)assert.ok(Math.abs(done.skills.find(s=>s.name===name)!.by-by)<.06,`${name}: promised ${by}, came ${done.skills.find(s=>s.name===name)!.by}`)
say('\nAhead:',plan.days.map(d=>`${d.day} ${d.name} (${d.effort}) ${d.builds.map(([n,b])=>n+' '+b).join(', ')} | legs ${d.legs} mood ${d.mood} spring ${d.spring}`).join('\n  '),'\n  in all',plan.sums,'\n  then:',plan.then.says,plan.then.score,'\n ',plan.notes)
say('\nBehind:',done.says,'\n ',done.days.map(d=>d.name).join(', '),'\n ',done.skills.map(s=>`${s.name} ${s.now} (${s.by>=0?'+':''}${s.by})`).join(', '),'\n ',done.body.map(s=>`${s.name} ${s.now} (${s.by>=0?'+':''}${s.by})`).join(', '),'\n ',done.lines)

// --- What the board remarks ------------------------------------------------------------------------------
const notes=(days:number[])=>ahead(c,h,days).notes
assert.ok(notes([5,6,0,1,8,2,0]).some(t=>t.includes('Monday')&&t.includes('Tuesday')));assert.ok(notes([5,0,6,1,8,2,0]).some(t=>t.includes('Wednesday')));assert.ok(!notes([5,0,1,6,8,2,0]).some(t=>t.includes('two easy days')))
assert.ok(notes([0,2,2,0,2,2,6]).some(t=>t.includes('Sunday')));assert.ok(ahead(c,h,[6,6,6,6,6,6,6]).then.score<ahead(c,h,[0,2,4,0,2,8,1]).then.score-8)
for(const days of [[0,0,0,0,0,0,0],[2,2,2,2,2,2,2],[0,5,2,8,4,2,0]]){const n=notes(days);assert.ok(n.length>0&&n.length<4);whole(n)}
setDay(c,h,2,3);assert.equal(ahead(c,h).days[2].kind,3);leaveIt(c,h,1);assert.equal(ahead(c,h).own,false);assert.equal(h.plan,1)
const best=weeksFor(c,h);whole(best);assert.ok(best[0].best&&best.filter(b=>b.best).length===1&&best.length>=3)

// --- What the sheet draws, and the way back ------------------------------------------------------------------
{const a=ahead(c,h),{ready:up,tired}=a.line;assert.ok(up.length===8&&tired.length===8);assert.equal(up[0],ready(c,h).score,'The line begins today');assert.equal(up[7],a.then.score,'and ends with what is said about Sunday')
 assert.ok(!a.locked&&[...up,...tired].every(v=>v>=0&&v<=100));const g=ahead(c,h,[3,0,0,0,0,0,0]).line;assert.ok(g.tired[1]>g.tired[0]&&g.tired[7]<g.tired[1],'A gallop tires, and the field gives it back')}
{const was=ahead(c,h),back=remember(c,h);setWeek(c,h,[6,6,6,6,6,6,6]);assert.ok(ahead(c,h).own);const legs=life(h);legs.body.legs-=7;keep(y,h,legs,at());back()
 const now=ahead(c,h);assert.deepEqual([now.own,h.plan,now.days.map(d=>d.kind)],[was.own,1,was.days.map(d=>d.kind)],'The plan is what it was');assert.equal(life(h).body.legs,legs.body.legs,'and what has happened to the horse since stays');legs.body.legs+=7;keep(y,h,legs,at())}
// The days to come do not change the days before, not even for a horse that nobody has watched for a week yet.
{const n=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:5},60000),q=n.state!.horses[0],today=ready(n,q).score;setWeek(n,q,[6,3,6,3,6,3,6]);assert.equal(ready(n,q).score,today);leaveIt(n,q,2);assert.equal(ready(n,q).score,today)}
assert.equal(coming(c,h),undefined,'Without a plan of the season there is no show')
{const show=calendar(c.season).find(s=>s.week>y.week+1)!;(y as {plan?:unknown}).plan={v:1,season:c.season,made:y.week,stops:[{show:show.id,week:show.week,h:[h.id],why:[]}],aims:[]};const to=coming(c,h)!;assert.equal(to.weeks,show.week-y.week);whole(leads('Thalia',to));assert.equal(leads('Thalia'),'','Without a show there is nothing to say');delete (y as {plan?:unknown}).plan}

// --- A sign asks, and the answer costs what it says ---------------------------------------------------------
const ailing=write(life(h),at(),'sign','cough',-1);ailing.signs=[['cough',at(),-1]];keep(y,h,ailing,at())
const ask=news(c).find(n=>n.kind==='ask')!;assert.ok(ask&&ask.key==='cough'&&ask.ask!.length===3&&/cough/i.test(ask.text));whole(ask);assert.equal(news(c)[0].kind,'ask','What waits for an answer comes first')
assert.ok(ahead(c,h,[0,5,2,8,4,2,0]).days.some(d=>d.does),'The groom spares it until you have answered');whole(ahead(c,h,[0,5,2,8,4,2,0]))
const cash=c.cash,price=ask.ask!.find(a=>a.choice===2)!.price;c.cash=price-1;assert.equal(reply(c,h,'cough',2),'money');assert.equal(c.cash,price-1);c.cash=cash
assert.equal(reply(c,h,'cough',2),'');assert.equal(c.cash,cash-price);assert.ok(!news(c).some(n=>n.kind==='ask'));assert.ok(pages(c,h).length>0);whole(pages(c,h))

// --- A year with a mare: the news say what somebody could know, and no more -----------------------------------
const seen=new Set<string>();let last='',tries=0
for(let n=0;n<120&&!shelfOf(y).young.some(q=>at()-q.life.born>4);n++){
 if(!mayCover(c,h.id)&&!dueOf(y,h.id)&&tries<9){tries++;const s=suitors(c).filter(s=>s.stallion).sort((a,b)=>a.fee-b.fee)[0];assert.equal(coverMare(c,h.id,s.key),'')}
 const all=news(c);whole(all);for(const q of all){seen.add(q.kind+' '+q.key);const t=`${c.season}/${y.week} [${q.kind}] ${q.text}`;if(q.kind!=='diary'&&q.text!==last)say(t);last=q.text}
 const d=dueOf(y,h.id);if(d&&!d.seen)assert.ok(all.some(q=>q.key==='scan')&&!all.some(q=>q.key==='due'||q.key==='infoal'&&q.at>=d.c.at),'Before the scan nobody knows')
 if(barred(y,h.id,at())){const a=ahead(c,h,[5,6,4,2,3,6,2]);assert.ok(a.locked,'Nobody is asked for a plan that would not be kept');assert.equal(a.notes.length,1);assert.ok(a.days.every(d=>[0,1,8,9].includes(d.does?.kind??d.kind)));assert.ok(/foal/i.test(a.notes[0]),a.notes[0])}
 K.endWeek(c);whole(behind(c,h)!);whole(ready(c,h))
}
for(const k of ['wait scan','news infoal','wait due','news born','wait name','wait lesson'])assert.ok(seen.has(k),'Never heard: '+k)

// --- The save keeps the last week, and a broken one costs no more than a horse without a past ----------------------
const back=checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!;assert.deepEqual(behind(back,back.state!.horses[0]),behind(c,h))
// A career from before there was a yard: ten weeks without it, saved, loaded, and gone on with.
{const keepers={...hooks};delete hooks.week;delete hooks.record;let old=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:5},40000);old.state!.horses.push(K.newHorse(old.state!.nextHorse++,2,1,{name:'Old Rope',sex:0,age:9,grade:130,scope:150}));for(let i=0;i<10;i++)K.endWeek(old)
 assert.ok(!old.state!.horses.some(h=>h.record?.life)&&!old.state!.yard,'Nothing of the yard is in it');old=checked({...fresh(),career:JSON.parse(JSON.stringify(old))}).career!;Object.assign(hooks,keepers)
 for(const q of old.state!.horses){whole(ahead(old,q));whole(ready(old,q));assert.equal(behind(old,q),undefined)}whole(news(old));K.endWeek(old);for(const q of old.state!.horses)whole(behind(old,q)!);assert.equal(old.state!.horses.length,2)}
const bytes=JSON.stringify(life(h).last).length;assert.ok(bytes<190,bytes+' bytes');say('\nThe last week of a horse takes',bytes,'bytes in the save')
console.log('The board promises what the week does, asks what has to be answered, and keeps the secrets of the screen')

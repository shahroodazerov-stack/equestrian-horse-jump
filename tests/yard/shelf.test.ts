// Everybody who is not in a box: mares in foal, youngsters, the retired, the
// laboratory, the register and the board. With --print it shows the board of
// five years. Money and room are looked at after every step.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {checked,fresh} from '../../web/vault'
import {barredFrom,most,prices,reasons,says,unnamed} from '../../content/yard/breeding'
import {afterWeek,kept} from '../../web/yard/calendar'
import {hooks} from '../../web/yard/hooks'
import {ageOf,moment,sound,weekOf} from '../../web/yard/life'
import {heightOf} from '../../web/yard/growth'
import {keyOf} from '../../web/yard/pedigree'
import {lifeOf} from '../../web/yard/record'
import {slateOf} from '../../content/yard/box'
import {bornWith,dressed,lifeIn,papersIn,stalls} from '../../web/yard/pages/stalls'
import {barred,buyYoung,checkedShelf,costOf,coverMare,dueOf,empty,everybody,find,lesson,lessonsFor,mayCover,mayMove,moveIn,nameFoal,night,outlook,papers,pasture,retire,sellYoung,settleUp,sheet,shelfOf,story,suitors,test,valueOf} from '../../web/yard/shelf'

const print=process.argv.includes('--print'),say=(...t:unknown[])=>{if(print)console.log(...t)}
let c!:K.Career;hooks.week=(y,s,away)=>{afterWeek(y as K.State,s,away);if(c?.state===y)settleUp(c)}
const now=()=>moment(c.season,c.state!.week),board=()=>shelfOf(c.state!).news.map(([at,what,name,...more])=>Math.floor(at/52)+'/'+weekOf(at)+' '+says(what,name,...more)),round=()=>{const back=checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!;assert.deepEqual(back,JSON.parse(JSON.stringify(c)),'What the save keeps is what there was');return back}
const until=(ok:()=>boolean,most=120)=>{let n=0;while(!ok()){assert.ok(n++<most,'It never came');K.endWeek(c)}return n}
c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:9},40000);const y=c.state!
y.horses[0].sex=0;y.horses.push(K.newHorse(y.nextHorse++,1,1,{name:'Harbour Bell',sex:0,age:9,grade:130,scope:155}),K.newHorse(y.nextHorse++,4,1,{name:'Old Rope',sex:2,age:12,grade:140,scope:155}));y.works.boxes=2
const [mare,second,stud]=y.horses.map(h=>h.id),spent=(f:()=>void)=>{const was=c.cash;f();return was-c.cash}

// --- Before: why not, what it costs, what can be known -----------------------------------
assert.equal(mayCover(c,stud),'mare');assert.equal(mayCover(c,mare),'season','Not in January');for(const k of Object.keys(reasons))assert.ok(reasons[k]('Thalia').length>8)
until(()=>weekOf(now())>=8);assert.equal(mayCover(c,mare),'')
const book=suitors(c),own=book.find(s=>s.own===stud)!,dear=book.filter(s=>s.stallion).sort((a,b)=>b.fee-a.fee)[0];assert.ok(own&&own.fee===0&&book.length>20&&dear.fee>2000)
const look=outlook(c,mare,dear);assert.ok(look.chance>.3&&look.chance<.9&&!look.odds&&look.index);assert.equal(sheet(y,mare,now()),undefined)
assert.equal(spent(()=>assert.equal(test(c,mare),'')),prices.lab);assert.equal(spent(()=>test(c,mare)),0,'Once is enough');assert.ok(outlook(c,mare,dear).odds&&sheet(y,mare,now()))
assert.equal(coverMare(c,mare,'nobody'),'stud');const cash=c.cash;c.cash=100;assert.equal(coverMare(c,mare,dear.key),'money');c.cash=cash

// --- The covering, the scan, and a second try -----------------------------------------------
const price=costOf(c,mare,dear,'chilled');assert.equal(price,dear.fee+prices.chilled+prices.scan);assert.equal(spent(()=>assert.equal(coverMare(c,mare,dear.key,'chilled'),'')),price);assert.equal(mayCover(c,mare),'full')
assert.equal(costOf(c,mare,dear,'chilled'),prices.chilled+prices.scan,'The fee is for the season');assert.equal(costOf(c,mare,own,'natural',true),prices.scan+prices.lent)
assert.ok(shelfOf(y).names[keyOf(mare)]&&lifeOf(y,y.horses[0],now()).diary.at(-1)![1]==='covered');round()
// Until she carries one. Nobody is told before the scan.
let tries=1;until(()=>{const d=dueOf(y,mare);if(d&&!d.seen)assert.ok(!board().some(t=>t.includes('heartbeat')));if(!d&&!mayCover(c,mare)){tries++;assert.equal(coverMare(c,mare,tries%2?dear.key:own.key),'')}return !!d?.seen&&d.end[0]==='foal'},200)
say('In foal after',tries,'tries, week',weekOf(now()),'of season',c.season);assert.ok(board().some(t=>t.includes('heartbeat')))
const due=dueOf(y,mare)!;assert.equal(barred(y,mare,due.c.at+barredFrom-1),'');assert.equal(barred(y,mare,due.c.at+barredFrom),'infoal','The rule of the FEI')

// --- The night, the name, the first weeks ---------------------------------------------------
until(()=>shelfOf(y).young.length>0,60);const s=()=>shelfOf(c.state!),f=()=>s().young[0];assert.ok(sound(f().life)&&f().life.dam===keyOf(mare)&&!dueOf(y,mare))
assert.ok(board().some(t=>t.includes('two of them'))&&board().some(t=>t.includes('looks at her side')),'You are told before it comes, and when it is there');assert.equal(kept(y,y.horses[0],c.season),'foal')
const n=night(f());assert.ok(n.stood>=12&&n.stood<=143&&f().life.diary.some(e=>e[1]==='stood'&&e[2]===n.stood));const told=story(y,f(),c.season,now());say(told.join('\n'));assert.ok(told.length>=4&&told.every(t=>!/undefined|NaN|\{/.test(t)))
assert.ok(unnamed(true,'Thalia').includes('Thalia'));assert.equal(nameFoal(c,f().id,'<b>'),false);assert.equal(nameFoal(c,f().id,'  '),false);assert.ok(nameFoal(c,f().id,' Small Hours '));assert.equal(f().name,'Small Hours');assert.equal(papers(y,c.season)[keyOf(f().id)][0],'Small Hours')
assert.equal(sellYoung(c,f().id),'early','Not from under its dam');if(!inSeasonNow())until(inSeasonNow)
function inSeasonNow(){return ['','soon','full'].includes(mayCover(c,mare))}
assert.ok(lessonsFor(f(),now()).length>0);const first=lessonsFor(f(),now())[0].id;assert.deepEqual(lesson(c,f().id,first,1),{went:'well'});assert.deepEqual(lesson(c,f().id,first,1),{no:'taught'},'One new thing a week');round()

// --- Years pass, and the field costs hay ---------------------------------------------------------
const keepBefore=c.state!.sums.keep??0,wk=c.state!.week;K.endWeek(c);const alone=-(c.state!.sums.keep??0)+(c.state!.week>wk?keepBefore:0);assert.ok(alone>=prices.young-1||c.state!.week<wk,'A youngster in the field costs hay '+alone)
// Hay for the field is a line of its own. The bills for the horses in the barn stand beside it, each under its name.
const bills=K.billsOf(y,wk).reduce((n,b)=>n+b.sum,0),named=new Set(K.billsOf(y,wk).map(b=>b.what)),paidFor=-(y.paid??[]).filter(p=>named.has(p.what)).reduce((n,p)=>n+p.sum,0);assert.ok(bills>0&&paidFor>=bills-1,`The barn is paid as well: ${paidFor} of ${bills}`)
const offers=pasture(c);assert.ok(offers.length>=2&&offers.every(o=>sound(o.life)&&o.price>0&&o.price<60000));assert.deepEqual(pasture(c).map(o=>o.price),offers.map(o=>o.price))
c.cash=60000;const id0=y.nextHorse;assert.equal(spent(()=>assert.equal(buyYoung(c,offers.length-1),'')),offers.at(-1)!.price);assert.equal(s().young.at(-1)!.id,id0);assert.ok(s().young.at(-1)!.life.diary.some(e=>e[1]==='bought'))
assert.equal(pasture(c).length,offers.length-1);assert.equal(mayMove(c,f().id),'early')
{const v=valueOf(y,s().young.at(-1)!.life,c.season,now());let got=-spent(()=>assert.equal(sellYoung(c,id0),''));assert.ok(got>0&&got<v,'A dealer has to live too');assert.equal(s().young.length,1);assert.ok(board().some(t=>t.includes('has been sold')))}
until(()=>ageOf(f().life,now())>=4,300);const l4=f().life;say('At four, brought up by the groom:',JSON.stringify(l4.diary.filter(e=>['learned','backed','balked'].includes(e[1])).map(e=>e[2]??'backed')));assert.ok(l4.diary.some(e=>e[1]==='backed'),'The groom has backed it by now');assert.ok(board().some(t=>t.includes('is four'))&&board().some(t=>t.includes('turned an ear')))
assert.ok(sound(l4)&&l4.trust>30&&l4.sour<15)

// --- Into a box ---------------------------------------------------------------------------------------
y.works.boxes=0;assert.equal(moveIn(c,f().id),'boxes');y.works.boxes=4;const was=structuredClone(f().life),id=f().id;assert.equal(moveIn(c,id),'')
// In its box it has the coat it was born with and parents with names. The wardrobe does not offer to paint it.
{const all=stalls(c),mine=all.list.find(q=>q.horse.id===id)!,others=all.list.filter(q=>q.horse.id===mare),own=bornWith(mine.horse,all.at)!,line=slateOf(mine.horse,lifeIn(mine,all.at),all.at,papersIn(mine,all.at)).blood
 assert.ok(own&&own.name===mine.horse.name);assert.deepEqual([dressed(mine.horse).coat,dressed(mine.horse).face],[own.coat,own.face]);assert.equal(bornWith(others[0].horse,all.at),undefined,'A horse that was bought grown up is dressed as before')
 assert.ok(line.includes('Paperboat')||line.includes('Harbour Bell'),'The dam stood here and has a name: '+line)}
const h=c.state!.horses.find(q=>q.id===id)!;assert.equal(kept(c.state!,h,c.season),'young');assert.ok(h.name==='Small Hours'&&h.age===4&&h.grade>=100&&h.grade<=h.scope&&h.scope===heightOf(was.cap)&&!s().young.length)
const lived=lifeOf(y,h,now());assert.deepEqual([lived.genes,lived.cap,lived.nature,lived.sire,lived.dam],[was.genes,was.cap,was.nature,was.sire,was.dam]);assert.ok(lived.diary.length>=was.diary.length&&h.record!.looks!.coat);const back=round();assert.ok(sound(back.state!.horses.find(q=>q.id===id)!.record!.life));say('Moved in:',h.name,h.record!.looks!.coat,'grade',h.grade,'scope',h.scope)

// --- The field for good ------------------------------------------------------------------------------------
assert.equal(retire(c,stud),'');assert.ok(s().old.some(o=>o.id===stud)&&!y.horses.some(q=>q.id===stud)&&y.gone.some(g=>g.name==='Old Rope'));assert.ok(suitors(c).some(q=>q.own===stud),'He can still be a father')
const senior=y.horses.find(q=>q.id===second)!;senior.age=19;until(()=>!y.horses.includes(senior),60);assert.ok(s().old.some(o=>o.id===second),'At twenty the career sends her to the field, and there she is');assert.equal(find(y,second,now())!.where,'field')
assert.equal(new Set(everybody(y,now()).map(q=>q.id)).size,everybody(y,now()).length);for(const o of s().old)assert.ok(sound(o.life)&&o.life.field===2);round()

// --- A mare that is sold in foal, a mare that dies out of the save, and the most there can be ---------------
until(()=>!mayCover(c,mare),80);c.cash=90000;assert.equal(coverMare(c,mare,dear.key),'');y.horses=y.horses.filter(q=>q.id!==mare);K.endWeek(c);assert.equal(dueOf(y,mare),undefined,'The foal is somebody else’s')
c.cash=9e5;let n2=0;while(pasture(c).length&&buyYoung(c,0)==='')n2++;until(()=>pasture(c).length>0,20);for(let i=0;i<20&&s().young.length<most.young;i++){while(pasture(c).length&&buyYoung(c,0)==='');if(s().young.length<most.young)for(let w=0;w<13;w++)K.endWeek(c)}
assert.equal(s().young.length,most.young);until(()=>pasture(c).length>0,20);assert.equal(buyYoung(c,0),'room')

// --- A broken save costs the broken part -------------------------------------------------------------------------
{
 const good=JSON.parse(JSON.stringify(s())) as ReturnType<typeof empty>;assert.deepEqual(checkedShelf(good),good)
 for(const bad of [undefined,null,7,'x',[],{},{v:1,young:{},due:4,old:null,lab:[],names:'',news:{},owe:-5}])assert.deepEqual(checkedShelf(bad),empty())
 const q=structuredClone(good) as any;q.young[0].life.genes=7;q.young[1].name='<i>';q.old[0]=null;q.names['own1']=[1,2];q.lab.own77='x';q.news.push(['a']);q.due=[{mare:1}];q.owe=NaN
 const k=checkedShelf(q);assert.equal(k.young.length,good.young.length-2);assert.equal(k.old.length,good.old.length-1);assert.equal(k.news.length,good.news.length);assert.equal(k.due.length,0);assert.equal(k.owe,0);assert.equal(k.lab.own77,undefined)
 const whole=JSON.parse(JSON.stringify(c));whole.state.yard=q;assert.ok(checked({...fresh(),career:whole}).career!.state,'The career loads all the same')
 const none=JSON.parse(JSON.stringify(c)) as K.Career;delete none.state!.yard;const old=checked({...fresh(),career:none}).career!;K.endWeek(old);assert.ok(old.state!.horses.every(h=>sound(h.record?.life)),'A save from before the yard')
 say('Size of the shelf with',good.young.length,'youngsters and',good.old.length,'in the field:',JSON.stringify(good).length,'bytes. Whole save',JSON.stringify(c).length)
 assert.ok(JSON.stringify(good).length<60000)
}
say(board().slice(-24).join('\n'))
console.log('The shelf holds: in foal after '+tries+' tries, born, named, brought up, moved in, retired, saved and mended')

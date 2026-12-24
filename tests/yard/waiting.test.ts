// Waiting for a foal, the second spring in the stud book, a lesson that has to
// be read, and letters. Nothing that is missed costs anything, what was chosen
// has its consequence, and old saves load as they were.
import assert from 'node:assert/strict'
import * as K from '../../web/career.ts'
import {after,hand,heart,machine,morning,nights,scan,sex,waits,ways} from '../../content/yard/waiting'
import {grown,opens,people,sad,year} from '../../content/yard/letters'
import {last,manners,sortSays,sorts,wrong,type Manner3} from '../../content/yard/meadow'
import {lessons} from '../../content/yard/names'
import {prices} from '../../content/yard/breeding'
import {fresh} from '../../web/vault'
import {news} from '../../web/yard/board'
import {bookAt,birth,cover,parentOf,sireIn} from '../../web/yard/foal'
import {letters,unlucky,unread,written} from '../../web/yard/letters'
import {moment,type Life} from '../../web/yard/life'
import {folk,lastLesson,suits,teachIt} from '../../web/yard/meadow'
import {lifeFor} from '../../web/yard/origin'
import {keep,lifeOf} from '../../web/yard/record'
import {checkedShelf,coverMare,dueOf,find,lessonsFor,now,passShelf,proud,sellYoung,shelfOf,suitors,twoOf} from '../../web/yard/shelf'
import {leaves} from '../../web/yard/studbook'
import {ask,felt,filly,had,hours,hourOf,kicker,one,rings,saw,wait,waiting,watch,when,type Hour} from '../../web/yard/waiting'

const print=process.argv.includes('--print'),share=(v:boolean[])=>v.filter(Boolean).length/v.length
const found=(seed:number)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:seed%6,horse:'Paperboat',hard:1,seed},120000);c.state!.week=12;c.state!.horses[0].sex=0;return c}
// A mare in foal, `w` weeks on, with a seed that gives what is wanted.
function carrying(w:number,ok:(seed:number)=>boolean=()=>true,seed=5){
 const c=found(seed),y=c.state!,h=y.horses[0];assert.equal(coverMare(c,h.id,suitors(c)[1].key),'');const d=dueOf(y,h.id)!;let k=1;while(!ok(k))k++
 d.c.seed=k;d.c.at=now(c)-w;d.end=['foal',d.c.at+48,''];if(w>2)d.seen=1;return {c,y,h,d}
}
const end=(c:K.Career)=>{passShelf(c.state!,c.season);c.state!.week++}
// --- Every hour comes once, and only in its weeks -------------------------------------------------
{const {c,d}=carrying(2,s=>!twoOf({seed:s})),seen:string[]=[]
 assert.deepEqual(waiting(c).map(w=>w.hour),['scan']);assert.equal(rings(d),1);assert.ok(news(c).some(n=>n.key==='scan'))
 for(let w=2;w<=50;w++){d.c.at=now(c)-w;const h=hourOf(d,now(c));if(!h)continue;seen.push(h);assert.ok(w>=when[h][0]&&w<=when[h][1]);if(h==='scan'||h==='heart')saw(c,d,h);else if(h==='sex')ask(d,true);else if(h==='hand')felt(c,d);else assert.equal(watch(c,d,'you'),'');assert.ok(had(d,h));assert.equal(hourOf(d,now(c)),undefined,h+' comes once')}
 assert.deepEqual(seen,[...hours]);assert.equal(d.sex,1);assert.equal(d.by,'you');assert.ok(find(c.state!,d.mare,now(c))!.life.diary.some(e=>e[1]==='kick'))
 assert.ok(folk(c).some(f=>f.due===d))}
// --- Whoever misses everything has a foal all the same, and of two there is one ----------------------
{for(const two of [false,true])for(let n=0;n<3;n++){const {c,y,h,d}=carrying(2,s=>s>n*400&&twoOf({seed:s})===two,5+n);if(two)assert.equal(rings(d),2)
  for(let w=2;w<52&&dueOf(y,h.id);w++){d.c.at=now(c)-w;d.end=['foal',d.c.at+48,''];passShelf(y,c.season)}
  assert.equal(shelfOf(y).young.length,1,'One foal, whether anybody looked or not');assert.equal(shelfOf(y).young[0].miss,undefined)}}
// --- Two at once ----------------------------------------------------------------------------------------
{const many=Array.from({length:4000},(_,i)=>twoOf({seed:i*7919+1}));assert.ok(share(many)>.09&&share(many)<.13,'Two in '+share(many))
 const early:boolean[]=[],late:boolean[]=[],alone:boolean[]=[]
 const base=carrying(2,s=>twoOf({seed:s})),kept=JSON.stringify(base.c),again=(n:number)=>{const c=JSON.parse(kept) as K.Career,y=c.state!,h=y.horses[0],d=dueOf(y,h.id)!;let k=n*40+1;while(!twoOf({seed:k}))k++;d.c.seed=k;return {c,y,h,d}}
 for(let n=0;n<160;n++){
  const a=again(n);const left=one(a.c,a.d);early.push(left===1);assert.equal(!!dueOf(a.y,a.h.id),left===1);if(!left){assert.ok(shelfOf(a.y).news.some(v=>v[1]==='both'));assert.equal(coverMare(a.c,a.h.id,suitors(a.c)[1].key),'','She may go again')}
  const b=again(n);wait(b.c,b.d);b.d.c.at-=2;assert.equal(hourOf(b.d,now(b.c)),'heart');const still=rings(b.d)===2;alone.push(!still);if(still){late.push(one(b.c,b.d)===1)}else{saw(b.c,b.d,'heart');assert.equal(b.d.two,undefined)}
 }
 if(print)console.log('One goes: early',share(early),'late',share(late),'by itself',share(alone));assert.ok(share(early)>.88&&share(late)<.68&&share(late)>.3&&share(alone)>.35&&share(alone)<.65)}
// --- Who sat up -------------------------------------------------------------------------------------------
{const night=(by:'you'|'camera'|'alone'|undefined,cool:boolean,away=false,seed=5)=>{const {c,y,h,d}=carrying(47,s=>s>seed*50,seed),l=structuredClone(lifeOf(y,h,now(c)));l.nature[3]=cool?20:80;l.drift[3]=0;keep(y,h,l,now(c));assert.equal(proud(l),cool);const cash=c.cash,trust=l.trust;if(by)assert.equal(watch(c,d,by),'');if(away)(y as {visit?:unknown}).visit={horses:[]};d.end[1]=now(c);passShelf(y,c.season);const f=shelfOf(y).young[0];assert.ok(f);return {miss:f.miss??0,paid:cash-c.cash,trust:find(y,h.id,now(c))!.life.trust-trust}}
 assert.equal(night('you',false).miss,0);assert.ok(night('you',false).trust>3);assert.equal(night('you',false,true).miss,2);assert.equal(night('alone',false).miss,1);assert.ok(night('alone',true).trust>2&&night('alone',false).trust<0)
 assert.deepEqual([night('camera',true).miss,night('camera',true,true).miss,night('camera',true).paid],[0,0,prices.camera]);assert.equal(night(undefined,false).miss,0)
 const coffee=share(Array.from({length:24},(_,i)=>night('you',true,false,6+i).miss===3));assert.ok(coffee>.5&&coffee<.9,'A proud mare waits: '+coffee)
 const {c,d}=carrying(46);watch(c,d,'camera');const cash=c.cash;watch(c,d,'camera');assert.equal(c.cash,cash,'The camera is paid once')}
// --- The save ------------------------------------------------------------------------------------------------
{const {c,y,d}=carrying(46);ask(d,false);watch(c,d,'camera');const s=JSON.parse(JSON.stringify(shelfOf(y)));assert.deepEqual(checkedShelf(s),shelfOf(y));const old={v:1,young:[],due:[],old:[],lab:{},names:{},news:[],owe:0};assert.deepEqual(checkedShelf(old),old,'A save from before has nothing new in it')
 const broken={...s,post:'x',sold:[{id:0}],cam:'soon'};assert.deepEqual([checkedShelf(broken).sold,checkedShelf(broken).cam],[[],undefined]);const hurt=structuredClone(s);hurt.due[0].saw='all';hurt.due[0].by='nobody';y.yard=hurt;const e=shelfOf(y).due[0];assert.deepEqual([e.saw,e.by],[undefined,undefined],'What is broken costs only itself');void fresh}
// --- The second spring -----------------------------------------------------------------------------------------
{let moved=0,n=0;for(let seed=3;seed<11;seed++){
  const c=found(seed),y=c.state!,id=y.horses[0].id,before=leaves(c,id);assert.ok(before.every(l=>!l.why),'Nothing to say in the first year')
  coverMare(c,id,before[0].s.key);const d=dueOf(y,id)!;d.seen=1;d.c.at-=48;d.end=['foal',now(c),''];end(c);c.season++;y.week=14
  const after_=leaves(c,id),his=after_.find(l=>l.s.key===before[0].s.key)!;assert.ok(his.why,'The one she went to has a line');n++;if(after_[0].s.key!==before[0].s.key)moved++;if(print&&seed<7)console.log(before[0].s.name,'→',after_[0].s.name,'|',his.why,'|',after_[0].why)
  assert.ok(after_.every(l=>!l.why||!/undefined|NaN/.test(l.why)))
 }assert.ok(moved/n>=.75,'Another one stands first: '+moved+' of '+n)}
// --- Lessons ---------------------------------------------------------------------------------------------------
{for(const l of lessons)assert.ok(sorts[l.id],'What sort is '+l.id);const ms=Object.keys(manners) as Manner3[],foals=Array.from({length:160},(_,i)=>{const l=lifeFor({id:i,look:i%6,age:9,scope:140,grade:100,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']},9+i,moment(2,10)),b=bookAt(5,1).list;return birth(cover(sireIn(5,b[i%b.length]),moment(1,14),i*7919+3),parentOf(l,'own'+i)).life})
 const best=(l:Life,w:string)=>{const s=suits(l,w);return [...ms].sort((a,b)=>s[b]-s[a])[0]},right=(f:(l:Life,w:string)=>Manner3)=>share(foals.flatMap(l=>lessons.map(k=>suits(l,k.id)[f(l,k.id)]>=.9))),kinds=foals.map(l=>new Set(['hack','lorry','saddle'].map(w=>best(l,w))).size)
 const one_=Math.max(...ms.map(m=>right(()=>m))),same=right(l=>best(l,'halter'));if(print)console.log('Right: one way for all',one_.toFixed(2),'one way for each foal',same.toFixed(2),'foals with more than one way',share(kinds.map(k=>k>1)))
 assert.ok(one_<.62&&same<.8&&share(kinds.map(k=>k>1))>.7)
 // A timid one goes into the lorry behind somebody and wants to look at the sheet alone.
 const timid=structuredClone(foals[0]);timid.nature=[50,15,50,50,50];timid.drift=[0,0,0,0,0];assert.equal(best(timid,'lorry'),'friend');assert.equal(best(timid,'hack'),'look')
 for(const m of ms)for(const k of ['thing','way','skin'] as const){assert.ok(wrong[m][k]('Thalia').includes('Thalia')&&sortSays[k]());for(const g of ['well','so','badly'] as const)assert.ok(last[m][g]('First journey').includes('First journey'))}
 // The diary keeps which way it was.
 const {c,y,d}=carrying(48);d.end[1]=now(c);end(c);y.week+=2;const q=shelfOf(y).young[0],k=lessonsFor(q,now(c))[0],worst=[...ms].sort((a,b)=>suits(q.life,k.id)[a]-suits(q.life,k.id)[b])[0],trust=q.life.trust;const r=teachIt(c,q,k.id,worst);assert.ok('went' in r);assert.deepEqual(lastLesson(q.life),{what:k.id,way:worst,went:r.went});if(r.went==='badly')assert.ok(q.life.trust<trust);assert.deepEqual(checkedShelf(JSON.parse(JSON.stringify(shelfOf(y)))).young.length,1)}
// --- Letters -----------------------------------------------------------------------------------------------------
{const {c,y,d}=carrying(48);d.end[1]=now(c);end(c);y.week=40;const q=shelfOf(y).young[0];q.name='Kingfisher';assert.equal(sellYoung(c,q.id),'');assert.equal(letters(c).length,0);const got:number[]=[]
 for(let w=0;w<52*9;w++){const n=letters(c).length;y.week++;if(y.week>52){y.week=1;c.season++}passShelf(y,c.season);if(letters(c).length>n)got.push(w)}
 assert.equal(got.length,2,'One after a year and one when it is grown');assert.ok(got[0]>=45&&got[0]<=66&&got[1]>52*5);assert.ok(unread(c)&&news(c).some(n=>n.key==='letter'));for(const l of letters(c))l.letter[4]=1;assert.equal(unread(c),undefined)
 if(print)for(const l of letters(c))console.log(l.lines.join(' '),'—',l.who)
 const all=Array.from({length:900},(_,i)=>({id:1,name:'Kingfisher',sex:i%2*2,born:60,at:90,seed:i*7919,of:[100+i%14*5,20+i%7*10,50,50,50,50],sent:0}));for(const s of all)for(const k of ['year','grown']){const w=written(s,[200,k,s.name,1,0]);assert.ok(w.lines.join(' ').includes('Kingfisher')&&!/[{}]|undefined/.test(w.lines.join(' ')),w.lines.join(' '))}
 const bad=share(all.map(unlucky));assert.ok(bad>.04&&bad<.13,'Bad news '+bad);assert.ok(opens.length>4&&sad.length>1&&grown.length===4&&people.length>=8&&Object.keys(year).length===5)}
// --- Every sentence --------------------------------------------------------------------------------------------------
{const n='Thalia',all=[after(2),...(Object.keys(ways) as Hour[]).flatMap(h=>[ways[h](n),waits[h](n)]),...Object.values(scan).flatMap(f=>typeof f==='function'?[(f as (v:unknown)=>string)(n)]:Object.values(f).map(g=>g())),heart.begins(n),heart.there(),heart.gone(),heart.end(n),sex.known(true),sex.known(false),hand.begins(n),hand.end(n),hand.failed(n),nights.title(n),nights.signs(n),nights.proud(n),nights.dear(n),nights.cameraSays(''),nights.cameraSays('$420'),...[1,2,3].map(k=>morning.found[k as 1](n)),morning.named(n),machine.rate(150)]
 for(const s of all)assert.ok(s.length>3&&!/undefined|NaN|\{/.test(s),s);const k=kicker({c:{seed:7}} as never);assert.ok(k.first>4&&k.first<9&&k.hard<=1);assert.equal(typeof filly({c:{seed:7}} as never),'boolean')}
console.log('Eleven months with something in them, another stallion in the second spring, lessons that have to be read, and letters')

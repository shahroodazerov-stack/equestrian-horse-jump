// The evening at a show and the Monday after it, played by script through the
// rules of the career. Nobody has to come, the groom does what is sensible. Who
// does come does it better, and one thing is right for what the day has left.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {evening as words,habitLine} from '../../content/yard/evening'
import {first as firstWord,slate} from '../../content/yard/monday'
import {calendar,places} from '../../content/season-plan'
import {blank,type Memory} from '../../web/career/facts'
import {afterWeek,nightFalls} from '../../web/yard/calendar'
import {hooks} from '../../web/yard/hooks'
import {energyOf} from '../../web/yard/effect'
import {cared,cares,evenings,eveningDue,finds,findOf,habitOf,habits,met,minutes,nearness,needOf,nightOf,bestFor,sensible,takes,type Ahead,type Find} from '../../web/yard/evening'
import {moment,sound,type Life} from '../../web/yard/life'
import {agreed,fallen,firstThing,homeFrom,lineOf} from '../../web/yard/monday'
import {lifeFor} from '../../web/yard/origin'
import {keep,lifeOf} from '../../web/yard/record'
import {planFor} from '../../web/yard/training'
import {doneThis,judge} from '../../web/yard/care'

const print=process.argv.includes('--print'),horse=(i:number)=>({id:i+1,look:i%6,age:7+i%6,scope:150,grade:130,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']})
hooks.week=(y,season,away)=>afterWeek(y as K.State,season,away)
const at=moment(2,10),lives=Array.from({length:300},(_,i)=>lifeFor(horse(i),i,at))
// --- What the hand finds ---------------------------------------------------------------------
{const n=new Map<Find,number>(),legs=[0,0,0,0]
 for(const l of lives)for(const day of [2,3]){const [f,k]=findOf(l,at,day,{rounds:2,down:1,energy:energyOf(l,at)});n.set(f,(n.get(f)??0)+1);legs[k]++;assert.deepEqual(findOf(l,at,day,{rounds:2,down:1,energy:energyOf(l,at)}),[f,k],'The same evening twice is the same')}
 if(print)console.log('Found',Object.fromEntries(n),'legs',legs)
 for(const f of finds)assert.ok(n.get(f)!>45,'Every finding comes up: '+f+' '+n.get(f));assert.ok(legs[1]+legs[3]>legs[0]+legs[2],'Front legs more often')
 // Hard on its legs, and the legs show it.
 const warm=(b:number,rounds:number)=>lives.filter(l=>findOf({...l,body:{...l.body,legs:b}},at,2,{rounds,down:2,energy:50})[0]==='leg').length
 if(print)console.log('Warm leg, legs 55 and four rounds against legs 98 and one:',warm(55,4),warm(98,1));assert.ok(warm(55,4)>warm(98,1)*1.5)}
// --- One of three, and it matters which -------------------------------------------------------
for(const find of finds){
 // One that has no opinion of any of it, as far as these figures go.
 const l=lives[7],value=(care:(typeof cares)[number],you=true)=>{const q=cared(l,at,2,find,1,care,you,you);if(you)q.eve![5]=2;assert.ok(sound(cared(l,at,2,find,1,care,you)),'A sound life');assert.notEqual(q,l);const n=nightOf(q,at);return {n,sum:n.energy*.35+n.supple+.6*(q.body.legs-l.body.legs)+(q.trust-l.trust)}}
 const best=cares.map(c=>[c,value(c).sum] as const).sort((a,b)=>b[1]-a[1])
 if(print)console.log(find.padEnd(6),best.map(q=>q[0]+' '+q[1].toFixed(1)).join(', '),'groom',value(sensible(find),false).n)
 if(find!=='well'){assert.equal(best[0][0],sensible(find),find);assert.ok(best[0][1]>best[1][1]+3,'A real choice for '+find)}
 // Whoever is well can be left alone or walked out: strength against a loose back.
 else{assert.ok(value('peace').n.energy>value('walk').n.energy+8&&value('walk').n.supple>value('peace').n.supple+3)}
 const own=value(sensible(find)),his=value(sensible(find),false);assert.ok(his.n.supple<=own.n.supple&&his.n.energy<=own.n.energy&&his.sum<own.sum,'The groom is a little less exact')
 for(const c of cares){assert.ok(words.care[c]());assert.ok(words.minutes(minutes[c])||c==='peace')}assert.ok(words.found[find]())
}
// No one of the three is best in both figures: not for any find, not for any
// horse, not before and not after you know what it likes, with little oats or much.
{let seen=0;const kinds=new Set<string>()
 for(const find of finds)for(const l of lives.slice(0,120))for(const oats of [0,1,3,5])for(const guess of [true,false]){
  const was={...l,feed:[l.feed[0],oats,l.feed[2]] as Life['feed']},n=cares.map(c=>{const q=cared(was,at,2,find,1,c,true,guess),h=keep({seed:3},{...horse(3),name:'Any'} as Parameters<typeof keep>[1],q,at);return [energyOf(q,at),h.record!.training.suppleness]})
  if(n.some(q=>q.some(v=>v<=5||v>=95)))continue                      // the scale has an end, and there they are all alike
  for(const [i,a] of n.entries())assert.ok(!n.every((b,j)=>i===j||a[0]>=b[0]&&a[1]>=b[1]),`${cares[i]} is best in both for ${find}, ${habitOf(l)}: ${n.join(' / ')}`)
  seen++;kinds.add(find+habitOf(l))
 }
 assert.ok(seen>2000&&kinds.size===finds.length*habits.length,'All finds with all six kinds of horse: '+seen+' '+kinds.size)}
// Each has one that it likes and one that it minds, and once you have done it you know.
{for(const h of habits){const l=lives.find(q=>habitOf(q)===h)!,all=cares.map(c=>takes(l,c));assert.deepEqual([...all].sort(),['','likes','minds'],h)
  for(const c of cares){const q=cared(l,at,2,'well',1,c,true),any=nightOf(cared(l,at,2,'well',1,c,true,true),at),own=nightOf(q,at);assert.ok(!met(l,c)&&met(q,c)&&sound(q));assert.equal(own.energy<any.energy,takes(l,c)==='minds');assert.equal(own.supple>any.supple,takes(l,c)==='likes')
   assert.ok(!met(cared(l,at,2,'well',1,c,false),c),'What the groom does teaches you nothing')
   for(const w of ['likes','minds'] as const)assert.ok(words.took[w][c]())}}}
assert.equal(nightOf(cared(lives[3],at,2,'leg',1,'peace',true),at+1).supple,0,'Over with the week')
// --- What comes tomorrow ---------------------------------------------------------------------
// Two rounds ask for strength, a class at the height of what it can do for a loose
// back, and a day between for sleep. A warm leg comes before all of it.
{const ahead:Record<string,Ahead>={plain:{stages:1,tall:120,grade:130,days:1},strength:{stages:2,tall:120,grade:130,days:1},back:{stages:1,tall:130,grade:130,days:1},rest:{stages:2,tall:140,grade:130,days:2}}
 for(const [need,a] of Object.entries(ahead)){assert.equal(needOf(a),need);for(const l of lives.slice(0,60)){assert.equal(bestFor(l,'leg',a),'ice',need);assert.ok(cares.includes(bestFor(l,'well',a)))}}
 assert.equal(needOf(),'plain','A save from before knows no tomorrow')
 const share=(need:string,find:Find)=>cares.map(c=>lives.filter(l=>bestFor(l,find,ahead[need])===c).length/lives.length)
 if(print)for(const need of Object.keys(ahead))for(const f of finds)console.log(need.padEnd(9),f.padEnd(6),cares.map((c,i)=>c+' '+Math.round(100*share(need,f)[i])).join(', '))
 const at_=(c:(typeof cares)[number])=>cares.indexOf(c)
 assert.ok(share('back','well')[at_('walk')]>.6,'A loose back for a tall class');assert.ok(share('strength','well')[at_('peace')]>.6,'Strength for two rounds')
 assert.ok(share('rest','well')[at_('peace')]>.6&&share('rest','stiff')[at_('peace')]>share('back','stiff')[at_('peace')],'Sleep before a day off')
 // What it did tonight is mostly over after a day in between, and an old life has none of this in it.
 const l=lives[7],soon=nightOf(cared(l,at,2,'well',1,'peace',true,false,ahead.plain),at),late=nightOf(cared(l,at,2,'well',1,'peace',true,false,ahead.rest),at)
 assert.ok(late.energy<soon.energy);assert.ok(sound(cared(l,at,2,'well',1,'peace',true,false,ahead.rest)))
 for(const [k,n] of [['nations',2],['grandprix',2],['speed',1]] as const)assert.equal(words.class('Friday',{kind:k,tall:140,stages:n})[1].split(', ').length,n>1?3:2)}
// --- What only this one does --------------------------------------------------------------------
{const n=habits.map(h=>lives.filter(l=>habitOf(l)===h).length);if(print)console.log('Habits',habits.map((h,i)=>h+' '+n[i]).join(', '));assert.ok(n.every(q=>q>12),'All six: '+n);for(const h of habits)assert.ok(habitLine[h]())
 for(const l of lives.slice(0,20))assert.equal(habitOf(l),habitOf({...structuredClone(l),trust:90}),'It stays what it is')
 assert.deepEqual([30,55,80].map(trust=>nearness({...lives[0],trust})),[0,1,2])}

// --- Through a show ------------------------------------------------------------------------------
type Went={faults:number,seed?:number,fresh?:number}
function shown({faults,seed=4,fresh=90}:Went,upTo?:'evening'){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:seed%6,horse:'Paperboat',hard:1,seed},120000),y=c.state!,h=y.horses[0],show=calendar(1).find(q=>q.week>3&&!q.level&&!places[q.place].land)!
 y.week=show.week;h.grade=130;h.record=undefined;assert.equal(K.arrive(c,show.id,[h.id]),'');assert.equal(eveningDue(c),undefined,'Nothing on the day of arrival')
 for(let n=0;n<14&&y.visit&&K.visiting(c)&&y.visit.next<9;n++){
  if(K.enter(c,h.id)){if(!K.skip(c))break;continue}
  assert.equal(eveningDue(c),undefined,'Nothing while a class is on')
  while(y.visit!.live)K.ridden(c,{status:1,score:faults,time:64.2})
  if(upTo&&eveningDue(c))return {c,y,h,show}
 }
 return {c,y,h,show}
}
{const {c,y,h}=shown({faults:4},'evening'),e=eveningDue(c)!;assert.ok(e,'There is an evening');assert.equal(e.h,h);assert.ok(e.next>e.day&&e.rounds>0&&e.place);assert.equal(e.down,evenings(y)[0].down);assert.ok(e.down>=1)
 // The groom has been there. You may still go, and then yours counts.
 nightFalls(y);const his=lifeOf(y,h,e.at);assert.equal(his.eve?.[5],0);assert.equal(his.eve?.[4],cares.indexOf(sensible(finds[his.eve![2]])));assert.ok(eveningDue(c))
 nightFalls(y);assert.deepEqual(lifeOf(y,h,e.at),his,'He goes once')
 keep(y,h,cared(his,e.at,e.day,finds[his.eve![2]],his.eve![3],sensible(finds[his.eve![2]]),true),e.at);assert.equal(eveningDue(c),undefined,'Once in an evening')
 assert.ok(nightOf(lifeOf(y,h,e.at),e.at).supple>=nightOf(his,e.at).supple)
 // A save from before has no evening in it and loads.
 const old=structuredClone(his);delete old.eve;assert.ok(sound(old)&&sound(his));assert.ok(!sound({...his,eve:[at,1,9,1,1,1]}))}

// --- Monday ------------------------------------------------------------------------------------------
{const {c,y,h,show}=shown({faults:8}),leave=()=>{K.endWeek(c)};assert.equal(firstThing(c,h),undefined,'Not while it is away');leave()
 const l=():Life=>lifeOf(y,h,moment(c.season,y.week)),put=(q:Partial<Life>)=>keep(y,h,{...l(),...q},moment(c.season,y.week)),was=moment(1,show.week);assert.ok(homeFrom(c,h,l()),'It has just come home')
 const line=lineOf(c,h,l())!;assert.ok(line);assert.equal(line.town,places[show.place].city);const [town,text]=slate(line);assert.equal(town,line.town);assert.match(text,/^(\d+(st|nd|rd|th), )?\d+(\/\d+)*\.( Left oats\.)?$/);assert.doesNotMatch(text,/undefined/);if(print)console.log('Slate:',town,text)
 const round=(kind:'oxer'|'water',what:'rails'|'stops')=>({k:'round',at:was,place:show.place,level:0,cls:'speed',tall:120,stage:0,h:h.id,fresh:80,end:1,faults:8,time:70,limit:80,[what]:[{n:4,kind},{n:7,kind}]})
 const good={...l().body,legs:92},clean=()=>{h.fresh=95;delete l().eve;const q={...l(),body:good};delete q.eve;delete q.signs;delete q.did;keep(y,h,q,moment(c.season,y.week))}
 // Nothing went wrong that can be mended: nothing is offered.
 clean();y.memory=blank();assert.equal(firstThing(c,h),undefined)
 // Two rails at the oxers: a grid, once, and then it is in the week.
 h.plan=1;y.memory={...blank(),facts:[round('oxer','rails')]} as unknown as Memory;assert.deepEqual(fallen(y.memory,h.id,was),[['oxer',2,0]])
 let q=firstThing(c,h)!;assert.deepEqual(q,{do:'fence',kind:'oxer',rails:2,stops:0});if(print)console.log('Button:',firstWord(q));agreed(c,h,q);assert.equal(planFor(l(),h.plan)[1],4);assert.equal(firstThing(c,h),undefined,'Done is gone')
 y.memory={...blank(),facts:[round('water','stops')]} as unknown as Memory;q=firstThing(c,h)!;if(print)console.log('Button:',firstWord(q));agreed(c,h,q);assert.equal(planFor(l(),h.plan)[2],6);assert.equal(firstThing(c,h),undefined)
 // Tired comes before a fence, a leg before both.
 h.fresh=60;q=firstThing(c,h)!;assert.deepEqual(q,{do:'field',days:3});if(print)console.log('Button:',firstWord(q))
 put({signs:[['heat',l().last?.[0]??was,2]]});q=firstThing(c,h)!;assert.deepEqual(q,{do:'leg',leg:2});if(print)console.log('Button:',firstWord(q))
 const o=judge(l(),{did:'groom',clean:{legs:.4},lay:1,gentle:1,itched:false,feet:[true,false,false,false],felt:true,seconds:20},moment(c.season,y.week));assert.ok(o.said.some(s=>s[0]==='heat'&&s[1]==='off hind'),'The hand finds the leg that the button named');keep(y,h,o.life,moment(c.season,y.week));assert.ok(doneThis(l(),moment(c.season,y.week),'groom'));assert.equal(firstThing(c,h)!.do,'field','Then the next thing')
 agreed(c,h,firstThing(c,h)!);assert.deepEqual(planFor(l(),h.plan).slice(0,3),[0,0,0]);assert.equal(firstThing(c,h),undefined)
 // A week later the show is over.
 h.fresh=50;K.endWeek(c);assert.equal(lineOf(c,h,l()),undefined);assert.equal(firstThing(c,h),undefined)}
console.log('The evening and the Monday: found, done, gone')

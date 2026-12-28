// The ride and the yard: what a week leaves in a round, and what a round leaves
// in a horse. The rounds are ridden with the real simulation by the same hand,
// on the same courses. With --print it tells more.
import assert from 'node:assert/strict'
import {coursesAt,formerly} from '../../content/circuit'
import {raised} from '../../content/classes'
import {trails} from '../../content/country'
import {mountNames,mountOf,recordOf} from '../../content/horse'
import {inWeek} from '../../content/season-plan'
import {fenceNames} from '../../content/yard/diary'
import * as K from '../../web/career'
import {afterRide,afterWeek,mountOn} from '../../web/yard/calendar'
import {feeling,moment,sound,type Life} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {freshest,inHand,readiness} from '../../web/yard/training'
import {able,settled} from '../../web/yard/record'
import {fenceOf,fences,mountFor,reportOf,shyOn} from '../../web/yard/rounds'
import {pass,ridden} from '../../web/yard/week'
import {round} from '../../tools/yard/hand'

const print=process.argv.includes('--print'),say=(...t:unknown[])=>{if(print)console.log(...t)},mean=(v:readonly number[])=>v.reduce((n,q)=>n+q,0)/v.length
const at=moment(2,10),horse=(i:number)=>({id:i,look:i%6,age:7+i%6,scope:150,grade:130,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']})
const record=(l:Life)=>recordOf({id:1,name:'x',look:l.frame,sex:0,age:9},7),weeks=(l:Life,list:Parameters<typeof pass>[1][])=>list.reduce((q,w,i)=>pass(q,w,at+i),l),home=(plan:number)=>({away:false,rounds:0,tall:1,plan}),show=(rounds:number,tall=1)=>({away:true,rounds,tall,plan:1})

// The hand rides by the rules of the rated version, which only ever met the courses from before the real rings.
const rated=(site:number)=>formerly(site)[0]

// --- Every fence has a kind and a name -----------------------------------------------------
for(const c of [...[0,3,7].flatMap(i=>coursesAt(i)),...trails])for(const g of c.g)if(g.k&&c.mode!==1)assert.ok(fences.includes(fenceOf(c,g)!),c.id);for(const k of fences)assert.ok(fenceNames[k],k)

// --- The week is felt -----------------------------------------------------------------------------
{
 // A quiet show, a week of grass, a good week. And three shows in a row with too many rounds.
 const lives=Array.from({length:12},(_,i)=>lifeFor(horse(i),11+i,at)),good=lives.map(l=>weeks(l,[show(2),home(0),home(1),home(1)])),hard=lives.map(l=>weeks(l,[show(3),home(2),show(5,1.04),show(5,1.04)])),when=at+4
 const sum=(l:Life)=>{const m=mountOf(settled(record(l),l,when));return mean([m.strength,m.suppleness,m.rideability,m.technique,m.care,m.courage,m.stamina])},gap=good.map((l,i)=>sum(l)-sum(hard[i]))
 say('Mount, well prepared against over-trained:',mean(gap).toFixed(1),'points, from',Math.min(...gap).toFixed(1),'to',Math.max(...gap).toFixed(1))
 assert.ok(mean(gap)>5&&mean(gap)<12,'Five to ten points and no more than a little over: '+mean(gap))
 for(const [i,l] of good.entries()){assert.ok(['right','fair'].includes(readiness(l,when).state),readiness(l,when).state);assert.ok(['over','flat','sore'].includes(readiness(hard[i],when).state))}
 // Ordinary days on top of what it can do: a horse in balance is itself.
 assert.ok(mean(good.map(l=>{const a=mountOf(able(record(l),l,when)),b=mountOf(settled(record(l),l,when));return Math.abs(mean(mountNames.map(k=>b[k]-a[k])))}))<3)
 // Now the same rounds. Revision 21 knows a horse by its stride and by how tired it starts.
 const tired=(l:Life)=>K.fatigueOf({fresh:Math.min(96,freshest(l))} as K.Horse),ride=(list:Life[])=>list.map((l,i)=>round(raised(rated(i),130),i%3,tired(l),{seed:40+i,error:.5}))
 const a=ride(good),b=ride(hard),rails=(q:typeof a)=>mean(q.map(r=>r.events.filter(e=>e.type===6).length)),clear=(q:typeof a)=>q.filter(r=>r.result.status===1&&!r.result.score).length
 say('Twelve rounds at 1.30 m: prepared starts with',(mean(good.map(tired))*100).toFixed(0)+' % fatigue,',rails(a).toFixed(2),'rails,',clear(a),'clear. Over-trained',(mean(hard.map(tired))*100).toFixed(0)+' %,',rails(b).toFixed(2),'rails,',clear(b),'clear. In hand',mean(good.map(inHand)).toFixed(2),mean(hard.map(inHand)).toFixed(2))
 assert.ok(rails(b)>rails(a)+.4&&clear(a)>clear(b),'The same hand has more rails down with a tired horse '+[rails(a),rails(b),clear(a),clear(b)])
 assert.deepEqual(ride(good.slice(0,1))[0].result,a[0].result,'The same round twice is the same round')
}
// --- Afraid of one fence ------------------------------------------------------------------------------
{
 const c=raised(rated(1),130),w=c.g.findIndex(g=>g.k===2),l=lifeFor(horse(3),5,at),r=record(l),dry={...c,g:c.g.map(g=>g.k===2?{...g,k:1,h:1.1,l:0}:g)}
 l.fears=['bag','farrier','lorry'];l.likes=['apple','rain','roll'];l.memory=[]
 const stop=round(c,0,.04,{seed:4,error:.3,stops:i=>i===w}),q=reportOf(stop);assert.deepEqual(q.stops,['water']);assert.ok(q.over.includes('water')&&q.over.includes('line')&&q.done&&q.faults>=4)
 let m=ridden(l,q,at);assert.ok(m.trust<l.trust);assert.ok(feeling(m,'water',at)<=-15);assert.equal(m.diary.at(-1)![1],'stopped')
 m=ridden(m,q,at+1)
 // It thinks of the water on every course that has one, and of nothing else.
 const shy=shyOn(m,at+1,c);assert.deepEqual(shy.map(s=>s[0]),c.g.flatMap((g,i)=>g.k===2?[i]:[]));assert.ok(shy[0][1]>.2&&shy[0][1]<=1);assert.deepEqual(shyOn(m,at+1,dry),[])
 const before=mountFor(settled(r,l,at+1),l,at+1,c),after=mountFor(settled(r,m,at+1),m,at+1,c),other=mountFor(settled(r,m,at+1),m,at+1,dry);say('Courage before the stops',before.courage,'after two at the water',after.courage,'and on a course without water',other.courage)
 assert.ok(after.courage<=before.courage-4&&other.courage>after.courage+2)
 // Quiet rounds over water heal it, and it is written down when it is over.
 const well=reportOf(round(c,0,.04,{seed:4,error:.3}));assert.ok(!well.stops.length&&well.over.includes('water'))
 let n=0;while(shyOn(m,at+2+n,c).length&&n<12)m=ridden(m,well,at+2+n++);say('Quiet rounds until it was over:',n);assert.ok(n>=2&&n<8,'Healed after '+n);assert.ok(m.diary.some(e=>e[1]==='easy'&&e[2]==='water'));assert.ok(sound(m))
 // A fall is worse, and dressage frightens nobody.
 assert.ok(feeling(ridden(l,{...q,falls:1},at),'water',at)<feeling(ridden(l,q,at),'water',at)-10);assert.deepEqual(ridden(l,{done:true,faults:0,falls:0,stops:[],over:[],rubs:0,kind:1},at).memory,l.memory)
}
// --- In the career: once for each round, and the week counts the rounds that were ridden ------------------
{
 const c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard:1,seed:21}),y=c.state!;let rides=0
 const s=inWeek(1,y.week).find(s=>!s.level&&!s.legs.includes('ride')&&!s.legs.includes('combined'))!;assert.equal(K.arrive(c,s.id,[1]),'')
 for(const k of K.classes(s)){
  if(K.classOpen(c,s,k)||!K.eligible(y,k).length||rides>2||K.enter(c,1)){K.skip(c);continue}
  for(;;){
   const t=K.ticket(c)!,course=K.rideOf(c,t),r=round(course,K.buildOf(t.horse),t.fatigue,{seed:rides,error:.3}),h=afterRide(c,r)!;assert.equal(h.id,1);rides++
   assert.equal(afterRide(c,{...r,c:{...course,entry:{...course.entry!,horse:'Somebody'}}}),undefined,'Not the ride of another horse')
   assert.ok(mountOn(c,h,course).courage<=100)
   if(!K.ridden(c,{status:r.result.status,score:r.result.score,time:r.result.time,tired:.1})!.again)break
  }
 }
 const l=y.horses[0].record!.life as unknown as Life,told=l.diary.filter(e=>['clear','stopped','fell'].includes(e[1])).length;say(rides,'rounds in one show, diary:',JSON.stringify(l.diary.slice(-4)))
 assert.ok(rides>=2&&told<=rides&&l.trust!==50);assert.equal(afterRide(c,{c:coursesAt(0)[0],events:[],result:{status:1,score:0,time:60}}),undefined,'A single ride is none of the career')
 const fresh=y.horses[0].fresh;afterWeek(y,1,[1]);const days=(y.horses[0].record!.life as unknown as Life).form![3];assert.equal([...days].filter(d=>d==='a').length,Math.min(3,rides));assert.ok(y.horses[0].fresh<=fresh)
}
console.log('The week is felt in the ride, and the ride stays with the horse')

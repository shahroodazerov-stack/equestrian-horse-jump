// Somebody who has never sat on a horse learns to ride a course in nine
// lessons, on nothing but the words on the screen. And the rides that went back
// a few seconds are ordinary recordings, which play with the same result.
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {formerly,lessons,walkBefore} from '../../content/lessons'
import {following,learned} from '../../web/interface/lesson-book'
import {goals,lines} from '../../web/interface/lesson-words'
import {Run} from '../../web/run'
import {empty,hash} from '../../web/sim'
import {school,wasm} from './school'
// The thirty know nothing of each other, so three processes ride ten of them each.
const third=process.argv[2]===undefined?-1:+process.argv[2]
if(third>=0){process.send!(Array.from({length:10},(_,i)=>school(third+3*i+1)),()=>process.exit(0));await new Promise(()=>{})}
assert.equal(lessons.length,9);assert.equal(lines.length,9);assert.equal(goals.length,9)
assert.equal(new Set([...lessons,...formerly,walkBefore].map(c=>c.id)).size,14,'No lesson takes the name of an old one')
assert.deepEqual(formerly.map(c=>c.id+' '+hash(c)),['intro 6309419','lesson2 13390747','lesson3 6368315','school 9103089'],'The courses of old recordings stay as they are')
assert.equal(walkBefore.id+' '+hash(walkBefore),'walk 13660881')
assert.ok(lessons.flatMap(c=>c.g).every(g=>g.h<=1),'Nothing over one metre');assert.equal(Math.max(...lessons[8].g.map(g=>g.h)),1)
// Whoever finished the four has finished the nine. Whoever skips goes on.
const best=(...ids:string[])=>Object.fromEntries(ids.map(i=>[i+'-1-0',21]))
assert.equal(following({}),0);assert.equal(following(best('intro','lesson2','lesson3','school')),-1);assert.equal(following(best('intro')),1)
assert.equal(following(best('walkon','steer','spot')),5);assert.equal(following(best('walk')),1);assert.equal(following(best('walkon','rhythm','spot','strides','related','double','course')),1)
assert.ok(!learned({'walk-1-0':40021},0))
const thirds=await Promise.all([0,1,2].map(k=>new Promise<ReturnType<typeof school>[]>((done,fail)=>{
 const p=fork(fileURLToPath(import.meta.url),[String(k)],{serialization:'advanced'});p.on('message',m=>done(m as ReturnType<typeof school>[]));p.on('exit',code=>{if(code)fail(Error('One third of the beginners fell out'))})
})))
const all=Array.from({length:30},(_,i)=>thirds[i%3][i/3|0]),of=(k:string)=>all.map(d=>d.first[k]??Infinity).sort((a,b)=>a-b)
assert.deepEqual(school(3).first,all[2].first,'The same beginner rides the same ride')
const show=(t:number)=>Math.floor(Math.round(t)/60)+':'+String(Math.round(t)%60).padStart(2,'0')
// Nine lessons. The turn takes two minutes of them.
// The slowest of thirty are chance, as below: of 90 beginners six needed more than 1000 s for the
// course, with the way back to a missed fence as it was and as it is, and the middle one of sixty
// 724 s and 709 s. So the middle has a limit of its own, which a lesson that got harder breaks at
// once, and `slow` of the thirty may be unlucky, but not without end.
for(const [what,middle,limit,slow,most] of [['first canter',15,60,1,60],['first jump',25,40,1,60],['clear course',830,1000,4,1900]] as const){
 const v=of(what);console.log(what.padEnd(18)+'median '+show(v[15])+', slowest '+show(v[29]))
 assert.ok(v[15]<middle,what+', the middle one within '+middle+' s: '+v[15]);assert.ok(v[29-slow]<limit&&v[29]<most,what+' within '+limit+' s: '+v.slice(29-slow))
}
// Not everybody makes a mistake early. Whoever does hears why at once.
const why=all.map(d=>d.first['mistake explained']).filter(Boolean).sort((a,b)=>a-b);console.log('mistake explained median '+show(why[why.length>>1])+' for '+why.length+' of 30');assert.ok(why[why.length>>1]<300)
let back=0
for(const r of all.slice(0,8).flatMap(d=>d.kept)){
 const run=new Run(wasm,r.c,r.horse,r.help,r.fatigue,r.start,structuredClone(r)),events:unknown[]=[]
 while(!run.finished&&run.s[0]<r.ticks+9)run.step(empty(),e=>{if(e.type!==1)events.push([e.tick,e.type,e.index,e.value])})
 assert.deepEqual(events,r.events.filter(e=>e.type!==1&&e.type!==19).map(e=>[e.tick,e.type,e.index,e.value]),r.c.id);assert.equal(run.s[27],r.result.score);assert.equal(run.s[0],r.ticks)
}
for(const d of all)back+=d.back.reduce((a,b)=>a+b,0)
assert.ok(back>30,'Some of them went back');console.log(back+' times back a few seconds, and every recording plays as it was ridden')
// Nobody has to hear the same help forever.
// How often the unluckiest goes back is chance: with thirty other beginners two of sixty needed
// eight, before the keys were made finer too. So it is counted over all thirty.
const often=all.filter(d=>d.back.some(n=>n>7)).length,longest=Math.max(...all.flatMap(d=>d.back));console.log(often+' of 30 went back more than seven times in one lesson, the most was '+longest)
assert.ok(often<=3&&longest<=10,'Hardly anybody needs more than seven tries in one lesson')
// Going with the horse is all that the seventh lesson asks, so nobody should come back there for a
// turn he missed. In riding 26 a horse can change his lead twice right before a fence and swing
// away by himself: one of the thirty meets that. When the rider had to steer it was about sixty times.
const missed=all.reduce((a,d)=>a+(d.mistakes['7 past']??0)+(d.mistakes['7 lost']??0),0);console.log(missed+' times past a fence in the seventh lesson')
assert.ok(missed<=1,'In lesson 7 the horse finds the fences')

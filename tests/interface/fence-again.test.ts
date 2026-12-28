// One fence thirty times in a row: the same hands give the same jump every
// time, nothing grows, what is said is what happened, and the round it came
// from stays as it was.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {packAssists} from '../../content/ride-events'
import {FenceLoop,well} from '../../web/interface/fence-again'
import {round,type Judged} from '../../web/interface/verdict'
import {Run} from '../../web/run'
import {empty,hash,type Controls} from '../../web/sim'
import {approach} from '../../web/stride'
import type {Ride} from '../../web/vault'
import {Rider,skills,type Skill} from '../../tools/riding/players'
import {ride as old,wasm as wasm21} from './rider'
const core=new WebAssembly.Module(readFileSync('public/ride24.wasm'))
function ridden(c:Course,horse:number,skill:Skill,seed:number,early=0):Run{
 const run=new Run(core,c,horse%3,packAssists(skill.help),0,0,undefined,{version:24,mount:{...neutral,...traitsOf(horse)},ground:{grip:1,deep:.2,seed:hash(c)&0xffff}}),r=new Rider(c,skill,seed);run.follow=skill.line
 if(early)r.slip=i=>i%3===0?{eye:.45}:undefined
 while(!run.finished&&run.s[0]<c.limit*300)run.step(r.ride(run.s))
 return run
}
type Inside={contacts:unknown[],rails:{kept:number}}
const size=(run:Run)=>[run.snaps.length,run.rec.steps.length,run.rec.events.length,(run as unknown as Inside).contacts.length,(run as unknown as Inside).rails.kept].join(' ')
const gp=(site:number,track:number)=>visit(coursesAt(site)[track],site,site%6,false)
let tries=0,right=0,slowest=0,leads:number[]=[],alone=0,told=new Set<string>()
for(const [c,horse,skill,seed] of [[gp(3,0),1,skills.good,3],[gp(9,2),2,skills.near,5],[gp(12,1),4,skills.keyboard,1],[trails[1],0,skills.good,2]] as [Course,number,Skill,number][]){
 const run=ridden(c,horse,skill,seed,1),ride=run.finish(),before=JSON.stringify(ride),all=round(ride)
 for(const n of all.keys()){
  if(all.length>9&&n%3!==0&&!all[n].faults)continue
  // The wrong course: a fence out of its turn ends the round. One that lay behind him
  // is ridden again as it was when it counted, one he skipped ahead to is not his yet.
  if(ride.result.status===3&&n===all.length-1){
   const counted=all.findIndex(j=>j.index===all[n].index&&j.lift&&j.word!=='stop')
   if(counted<n)assert.equal(new FenceLoop(core,ride,n,'Orion').index,all[counted].index)
   continue
  }
  const loop=new FenceLoop(core,ride,n,'Orion'),r=loop.run,start=r.s[0],goal=all[n].lift?.tick??all[n].tick
  leads.push((goal-start)/120)
  assert.ok(goal-start>=3.9*120&&goal-start<=16*120||start===0,`${c.id} ${all[n].fence}: taken up ${(goal-start)/120} s before`)
  if(start)assert.ok(r.s[19]<0&&r.s[5]>=3,'in canter and on the ground')
  const base=size(r),state=Buffer.from(r.s.buffer,r.s.byteOffset,512).toString('hex')
  // The hands of the round itself bring the jump of the round itself.
  let first:Judged|undefined,said=''
  const hands=(tick:number):Controls=>{let k=ride.steps.length-1;while(k>=0&&ride.steps[k].tick>tick)k--;return [...(ride.steps[k]?.input??empty())] as Controls}
  for(let k=0;k<(n<4?30:3);k++){
   let guard=0;r.follow=false
   while(!loop.told&&guard++<120*32){const was=r.s[0];r.step(hands(r.s[0]+1),e=>loop.event(e));assert.equal(r.s[0],was+1);loop.frame()}
   assert.ok(loop.told,'It is said what it was')
   const j=loop.last!;tries++
   if(!first){first=j;told.add(loop.told.lines[0].replace(/[\d.]+/g,'0'));assert.equal(j.word,all[n].word);assert.equal(j.off,all[n].off);assert.equal(j.tick,all[n].tick,'the jump of the round');assert.match(loop.told.lines[1],/^In the round/)}
   else{assert.deepEqual([j.tick,j.off,j.fore,j.hind,j.word,j.why],[first.tick,first.off,first.fore,first.hind,first.word,first.why],'the same hands, another jump');assert.match(loop.told.lines[1],/^Last time|^Three in a row/)}
   for(const m of loop.told.lines.join(' ').matchAll(/(\d+)\u00a0cm/g))assert.ok(+m[1]<200&&[j.off,j.fore,j.hind,all[n].off,all[n].fore,all[n].hind].some(v=>v!==undefined&&Math.round(Math.abs(v)*100)===+m[1]),m[0]+' is nobody\'s number')
   assert.equal(loop.told.good,well(j));assert.equal(loop.row,well(j)?k+1:0)
   if(k<30&&loop.row===3)assert.match(loop.told.lines[1],/Three in a row/)
   if(loop.told.good)right++
   // He canters on while it is read. At the next fence, or after a while, he comes again.
   if(!said)for(let q=0;q<120*9&&!r.finished&&!loop.frame();q++){const m=empty();if(r.s[5]<3)m[5]=1;r.step(m,e=>loop.event(e));if(q===120*9-1)alone++}
   said=loop.told.lines[0]
   const t=performance.now();loop.again();slowest=Math.max(slowest,performance.now()-t)
   assert.equal(size(r),base,'It has grown');assert.equal(Buffer.from(r.s.buffer,r.s.byteOffset,512).toString('hex'),state,'He stands somewhere else')
  }
  assert.match(loop.sum,new RegExp(`Fence ${all[n].fence} again: \\d+ of \\d+ right`))
 }
 assert.equal(JSON.stringify(ride),before,'The round has changed')
}
// The old riding, which the career and every old recording use, goes back too.
{
 const ride=old(gp(5,0),1,{early:f=>f%2?.9:.2}),all=round(ride),n=all.findIndex(j=>j.faults),loop=new FenceLoop(wasm21,ride,Math.max(0,n),'Orion')
 for(let k=0;k<4;k++){let q=0;loop.run.follow=true;while(!loop.told&&q++<4000){loop.run.step(empty(),e=>loop.event(e));loop.frame()}assert.ok(loop.told);loop.again()}
}
// A round that is only held goes on as if nothing had been.
{
 const c=gp(3,0),mount={...neutral,...traitsOf(1)},make=()=>new Run(core,c,1,packAssists(skills.good.help),0,0,undefined,{version:24,mount})
 const ends=[false,true].map(stop=>{
  const run=make(),r=new Rider(c,skills.good,7)
  while(!run.finished){
   run.step(r.ride(run.s))
   if(stop&&run.s[0]===3600){const loop=new FenceLoop(core,run.rec as Ride,round(run.rec).length-1,'Orion',true);for(let k=0;k<3;k++){let q=0;while(!loop.told&&q++<4000){loop.run.step(empty(),e=>loop.event(e));loop.frame()}loop.again()}}
  }
  return JSON.stringify([run.finish().result,run.rec.events.length,run.rec.steps.length])
 })
 assert.equal(ends[0],ends[1])
}
// What it says to do about a distance helps: ridden from six strides out, for as
// many strides as it says. These rounds were not used to find the figures in
// `mend`. Over these 28 rounds, on the courses that are built today, it was 51 of 70. The limit is a floor for later.
{
 let n=0,nearer=0,was=0,is=0
 for(const [site,seed] of [[0,301],[3,302],[7,304],[9,305],[14,307],[16,308],[5,309],[6,310],[11,311],[13,312],[15,313],[18,314],[19,315],[20,316],[22,317],[25,318],[1,319],[2,320],[4,321],[8,322],[10,323],[12,324],[17,325],[21,326],[23,327],[24,328],[26,329],[27,330]]){
  const c=gp(site,0),ride=ridden(c,site%6,skills.good,seed,1).finish()
  for(const [k,j] of round(ride).entries()){
   if(j.off===undefined||Math.abs(j.off)<.12||c.g[j.index].part>1)continue
   const loop=new FenceLoop(core,ride,k,'Orion'),q=loop.run,s=q.s
   const go=(way:number,count:number)=>{
    let from=-1;q.follow=false
    for(let g=0;!loop.told&&g<4000;g++){
     let i=ride.steps.length-1;while(ride.steps[i].tick>s[0]+1)i--
     const m=[...ride.steps[i].input] as Controls
     if(way&&s[24]===j.index&&s[19]<0){
      if(from<0&&s[21]<23)from=s[0]
      if(from>=0&&(s[0]-from)/120<count*s[9]/s[4])m[2]=way
      const a=approach(c,s);m[5]&=~8;if(a?.ready&&a.last&&a.left<.3*s[4])m[5]|=8
     }
     q.step(m,e=>loop.event(e));loop.frame()
    }
    const said=loop.told!.lines[0],off=loop.last?.off;loop.again();return {said,off}
   }
   const say=/(Lengthen|Shorten) for (\d)/.exec(go(0,0).said);if(!say)continue
   const {off}=go(say[1]==='Lengthen'?1:-1,+say[2]);if(off===undefined)continue
   n++;was+=Math.abs(j.off);is+=Math.abs(off);if(Math.abs(off)<Math.abs(j.off))nearer++
  }
 }
 console.log(`Her advice about the distance: ${nearer} of ${n} came nearer, from ${(was/n*100).toFixed(0)} to ${(is/n*100).toFixed(0)} cm`)
 assert.ok(n>12&&nearer/n>.7&&is/was<.75)
}
leads.sort((a,b)=>a-b)
console.log(`${tries} tries at ${leads.length} fences, ${right} right, back in ${slowest.toFixed(1)} ms at most, ${leads[leads.length>>1].toFixed(1)} s before the fence (${leads[0].toFixed(1)} to ${leads.at(-1)!.toFixed(1)}), came again alone ${alone?'not always':'always'}`)
for(const q of told)console.log('  '+q)

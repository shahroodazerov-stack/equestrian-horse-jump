// The trainer's exercises: the courses can be ridden, what was right is the same live
// and from a save, whoever only steers fails, and a rider with aids does not.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {len} from '../../content/courses'
import {answers,askedOf,counted,helpAtHome,homeCourse,homeRide,needs,ownAid,skillOf,skills,tries,type Skill,type Told} from '../../content/exercises'
import {packAssists,presets,unpackAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Rider,skills as riders} from '../../tools/riding/players'
import {Run} from '../../web/run'
import {measured} from '../../web/career/riding'
import {coreFile,newest} from '../../web/riding-core'
import {ownBody} from '../../web/ride/core'
import {helpOn} from '../../web/interface/aids'
import {checked,fresh,type Ride} from '../../web/vault'
import {ask,sayTry,sum} from '../../web/training/words'
// The career's riding, and the one that a ride from the menu takes.
const versions=[...new Set([measured,newest(0)])],cores=new Map(versions.map(v=>[v,new WebAssembly.Module(readFileSync('public/'+coreFile(v)))]))
let done=0;const check=(name:string,f:()=>void)=>{f();done++;console.log('ok',name)}
check('every exercise fits the ring and asks five times',()=>{
 for(const skill of skills)for(const tall of [70,110,160])for(const body of [false,true]){
  const c=homeRide(skill,tall,body),jumps=c.g.filter(g=>g.k)
  assert.equal(skillOf(c),skill);assert.deepEqual(homeCourse(c.id),c,'A stored ride finds its ring again');assert.deepEqual([...new Set(jumps.map(g=>g.num))],[1,2,3,4,5])
  for(const g of c.g)assert.ok(Math.abs(g.p[0])<=31&&g.p[1]>=-48&&g.p[1]<=45,`${skill} ${g.p}`)
  for(const g of c.g)assert.ok(Math.min(...c.route.map(p=>len(p,g.p)))<.4,`${skill}: the line goes through ${g.p}`)
  for(const g of jumps)assert.ok(g.h<=1.6&&g.l<=4.2&&g.w>=1.8)
  assert.ok(needs[skill]<=tries&&needs[skill]>=3);for(let i=1;i<=tries;i++)assert.ok(ask(c,i))
 }
})
check('he rides the one aid himself, and only that one',()=>{
 for(const skill of skills){
  const {turn,...all}=presets.guided,own=helpAtHome(skill,all);assert.deepEqual(own,{...all,[ownAid[skill]]:false})
  // On a horse with two reins and two legs the turn is an aid of its own.
  assert.deepEqual(unpackAssists(helpOn(homeRide(skill),{help:0,cues:true} as any,26)),skill==='turn'?all:{...own,turn})
  assert.deepEqual(unpackAssists(helpOn(homeRide(skill),{help:0,cues:true} as any,25)),own)
 }
 assert.equal(helpOn({...homeRide('turn'),id:'school'},{help:0,cues:true} as any,25),packAssists(presets.guided))
})
// Five strides instead of six ask for less push on riding 30, whose horse keeps what he has.
function ride(skill:Skill,who:'pace'|'good'|'near',seed:number,v=measured):Ride{
 const c=homeRide(skill,110,v>=ownBody),as=riders[who],k={...as,help:helpAtHome(skill,unpackAssists(packAssists({...as.help,turn:true},v)))},run=new Run(cores.get(v)!,c,0,packAssists(k.help,v),0,0,undefined,{version:v,mount:neutral}),man=new Rider(c,k,seed)
 man.told=i=>c.g[i]?.part===2?askedOf(c,c.g[i].num):undefined
 while(!run.finished&&run.s[0]<120*150){const n=askedOf(c,c.g[run.s[24]]?.num??0);if(n)man.fast=who==='pace'?0:(6-n)*(n>6?.9:v<30?.5:.1);run.step(man.ride(run.s))}
 return run.finish(run.finished?0:6)
}
const right=(r:Ride)=>counted(skillOf(r.c)!,r.c,r.events as Told[])
check('who only steers fails, who rides gets there',()=>{
 for(const v of versions)for(const skill of ['turn','double','water','distance',...v>=ownBody?['late','calm'] as const:[]] as const){
  const list=(who:'pace'|'near')=>[1,2,3].map(n=>right(ride(skill,who,n,v))),pace=list('pace'),near=list('near')
  assert.ok(pace.every(n=>n<needs[skill]),`${skill}: only steering ${pace}`)
  assert.ok(near.filter(n=>n>=needs[skill]).length>=2,`${skill}: a rider ${near}`)
  console.log('  ',v,skill,'only steering',pace.join(' '),'a rider',near.join(' '))
 }
})
check('a saved ride says the same, and every try has its sentence',()=>{
 const r=ride('distance','good',2),now=answers(r.c,r.events as Told[]);assert.ok(now.length>=4)
 const kept=checked(JSON.parse(JSON.stringify({...fresh(),rides:[r]}))).rides[0];assert.deepEqual(answers(kept.c,kept.events as Told[]),now)
 for(const a of now)assert.ok(sayTry(r.c,a).length>8);assert.match(sum(r.c,now).title,/^\d of 5$/)
 assert.equal(counted('turn',r.c,r.events as Told[]),0,'and it is counted for its own skill only')
})
console.log(done+' checks')

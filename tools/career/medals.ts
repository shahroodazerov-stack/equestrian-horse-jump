// How hard it is to win where there is no jump-off: the championship, the Nations
// Trophy and the finals of a career, and the championships of the main menu. The
// scripted riders of tools/riding/players.ts ride every round of them, and their
// rounds are put among the others.
//
//   npx tsx tools/career/medals.ts ride [part/of] [career|menu]   rides and keeps the rounds in KEEP, or /tmp/medals
//   npx tsx tools/career/medals.ts [50,80,100]      reads the career: clear, wins, medals
//   npx tsx tools/career/medals.ts menu             reads the menu, on the riding of today
//
// Four minutes of one core when nobody else works on it. See tools/career/balance.ts.
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {packAssists} from '../../content/ride-events'
import {mountOf,neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {dice,pickOf} from '../../content/people'
import {calendar,places,type Show} from '../../content/season-plan'
import {classes,courseOf,settle,sheets,standings,teams,through,type Class,type Row} from '../../web/contest'
import * as K from '../../web/career'
import {advance,create,order,placeOf,programs,type Result} from '../../web/competition'
import {measured,rated,strain} from '../../web/career/riding'
import {lineups,people,ranking,stamp,type Sheet} from '../../web/rivals'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import {skills} from '../riding/players'
import {aboard,sheeted} from '../../web/career/watch/aboard'
import {hurry,practised,whos,type Who} from './balance'
import {coreAt,ridden} from './saddle'

// Rides of each kind for the menu. SEEDS=3 is a table in a third of the time, ten points either way.
// The riding of the menu. RIDING=26 tries the next one.
const menuOn=+(process.env.RIDING??rated)
const menuSeeds=+(process.env.SEEDS??8)
const dir=process.env.KEEP??'/tmp/medals',skill=(w:Who)=>w==='practised'?practised:skills[w]
const sheetOf=(r:Result):Sheet=>[r.score,Math.round(r.time*100)/100,r.status===1?0:r.status===6?2:1]
export type Entry={id:string,key:string,show:Show,i:number,cls:Class}
// Every championship, team class and final of a year.
export const entries=():Entry[]=>calendar(1).filter(s=>!places[s.place].land).flatMap(show=>classes(show).flatMap((cls,i)=>['championship','nations','final'].includes(cls.kind)?[{id:show.id+'/'+i,key:cls.name+(cls.kind==='nations'?` ${show.level}*`:''),show,i,cls}]:[]))
// `r[stage][speed]`, and of the menu one round of one course.
type Kept={id:string,who:Who,seed:number,r:Sheet[][]}
type Menu={course:string,who:Who,horse:number,tired:number,fast:number,sheet:Sheet,end:number}
function career(e:Entry,who:Who,seed:number):Kept{
 const {show,cls}=e,at=moment(1,show.week),h=K.newHorse(show.week*7+seed,(seed+show.week)%6,1,{grade:cls.need,scope:Math.min(165,cls.need+5),age:10}),from={seed:seed*31+show.week,week:show.week,horses:[]},day={version:measured,mount:mountOf(keep(from,h,lifeOf(from,h,at),at).record!)}
 return {id:e.id,who,seed,r:Array.from({length:cls.stages},(_,stage)=>(who==='pace'?[0]:hurry).map(fast=>sheetOf(ridden(courseOf(show,1,cls,stage),{...day,fatigue:strain(.1+.12*stage)},skill(who),{seed:seed*10+stage,fast}).result)))}
}
const jumping=programs.filter(p=>p.stages.every(c=>!c.mode)),courses=[...new Set(jumping.flatMap(p=>p.stages))]
function round(course:string,who:Who,horse:number,seed:number,tired:number,fast:number):Menu{
 const c=courses.find(c=>c.id===course)!,run=new Run(coreAt(menuOn),c,horse,packAssists(skill(who).help,menuOn),strain(tired),0,undefined,{version:menuOn,mount:{...neutral,...traitsOf(horse)},ground:groundOf(c,menuOn)}),rider=aboard(c,skill(who),seed,fast)
 while(!run.finished&&run.s[0]<240*c.limit)run.step(rider.ride(run.s))
 return {course,who,horse,tired,fast,sheet:sheetOf(sheeted(run,run.finished?0:6).result),end:run.s[12]}
}
const read=<T>(name:string)=>readdirSync(dir).filter(f=>f.startsWith(name)).flatMap(f=>JSON.parse(readFileSync(dir+'/'+f,'utf8')) as T[])
const pct=(n:number,of:number,w=5)=>(100*n/of).toFixed(0).padStart(w),clean=(s:Sheet)=>!s[0]&&!s[2]
// Hurrying costs rails, so each class is hurried where the clock counts.
const plan=(k:Class,f:number,n:number)=>Array.from({length:n},(_,s)=>k.kind==='championship'?s===0?f:0:k.kind==='final'?s===1?f:0:f)

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [what='50,80,100',share='1/1',only]=process.argv.slice(2),t=performance.now(),list=entries()
 if(what==='ride'){
  const [part,of]=share.split('/').map(Number),mine=(_:unknown,i:number)=>i%of===part-1;mkdirSync(dir,{recursive:true})
  // A ride that can't be read is said and left out.
  const jobs=only==='menu'?[]:list.flatMap(e=>whos.flatMap(who=>Array.from({length:e.cls.kind==='nations'&&e.show.level<5?4:20},(_,seed)=>({e,who,seed})))).filter(mine);if(only!=='menu')writeFileSync(`${dir}/career${part}.json`,JSON.stringify(jobs.flatMap(j=>{try{return [career(j.e,j.who,j.seed+1)]}catch(e){console.log(j.e.id,j.who,j.seed+1,String(e));return []}})))
  const rounds=only==='career'?[]:courses.flatMap((c,k)=>whos.flatMap(who=>[0,1,2].flatMap(horse=>Array.from({length:who==='pace'?2:menuSeeds},(_,seed)=>seed).flatMap(seed=>(who==='pace'||k%5<1?[0]:hurry).map(fast=>[c.id,who,horse,seed,k?.13:0,fast] as const))))).filter(mine)
  if(only!=='career')writeFileSync(`${dir}/menu${part}.json`,JSON.stringify(rounds.map(q=>round(...q))));console.log(jobs.length,'classes and',rounds.length,'rounds')
 }else if(what==='menu'){
  const rounds=read<Menu>('menu'),of=(course:string,who:Who,fast:number)=>rounds.filter(r=>r.course===course&&r.who===who&&(r.fast===fast||who==='pace'||course===courses[0].id))
  console.log('Clear in %, faults and seconds at each speed'.padEnd(46)+jumping.map(p=>p.id.padStart(8)).join(''))
  for(const who of whos)for(const fast of who==='pace'?[0]:hurry){
   const n=400,won=jumping.map(p=>{let gold=0,three=0;for(let k=0;k<n;k++){const r=dice('menu',p.id,who,k),s=create(p.id,k%3,1000+k*77);for(const [i,c] of p.stages.entries()){if(s.ended)break;const q=pickOf(r,of(c.id,who,i===p.stages.length-1?fast:0)).sheet;advance(s,{score:q[0],time:q[1],status:q[2]?2:1},.33)}
     const rows=order(s),me=rows.find(q=>q.player)!,place=p.id==='team'?s.teams.findIndex(q=>q.team===me.team)+1:s.ended&&s.reason==='Championship complete'?placeOf(s,rows,me):0;gold+=+(place===1);three+=+(place>0&&place<4)}return `${pct(gold,n)}${pct(three,n,3)}`})
   console.log(who.padEnd(10)+fast.toFixed(2)+courses.map(c=>{const q=of(c.id,who,fast).map(q=>q.sheet);return `${pct(q.filter(clean).length,q.length,4)} ${(q.reduce((a,b)=>a+b[0],0)/q.length).toFixed(1).padStart(4)} ${(q.reduce((a,b)=>a+b[1],0)/q.length).toFixed(1)}`}).join(' |')+won.join(''))
  }
 }else{
  const rounds=read<Kept>('career'),levels=what.split(',').map(Number)
  console.log(''.padEnd(40)+'clear'+levels.map(n=>`wins, first 3, team wins at ${n}`.padStart(34)).join(''))
  for(const key of new Set(list.map(e=>e.key)))for(const who of whos){
   let clear=0,all=0;const cells=levels.map(level=>{
    const tries=hurry.map(()=>({n:0,win:0,three:0,team:0}))
    for(const seed of [3,11,29,41]){const w=people(seed);for(const e of list.filter(e=>e.key===key)){
     const week=e.show.week,line=lineups(w,seed,1,week,ranking(w,stamp(1,week)),'BEL')[e.show.id],by=new Map(w.riders.map(q=>[q.id,q.t])),mates=line.riders.filter(q=>by.get(q)==='BEL');if(mates.length>3&&e.cls.kind!=='final')line.riders=line.riders.filter(q=>q!==mates[3])
     // Those who qualified for a final: the best of the list that may go there.
     const best=ranking(w,stamp(1,week)).map(q=>q.id),from=e.cls.tall>155?0:e.cls.tall>145?40:120,quota=e.cls.final?best.slice(from,from+18):undefined
     const {rows}=sheets(w,e.show,1,e.cls,e.i,line,seed,0,level,quota)
     for(const r of rounds.filter(r=>r.id===e.id&&r.who===who))for(const [f,c] of tries.entries()){
      const mine=plan(e.cls,f,e.cls.stages).map((k,s)=>r.r[s][k]??r.r[s][0]),out=mine.findIndex(q=>q[2]),row:Row={id:0,h:'',r:out<0?mine:mine.slice(0,out+1)},board=standings(e.cls,settle(e.cls,[...rows,row])),place=board.find(q=>!q.row.id)!.place
      if(!f&&level===levels[0]&&seed===3){all++;clear+=+mine.every(clean)}
      c.n++;c.win+=+(place===1);c.three+=+(place>0&&place<4);if(e.cls.kind!=='final')c.team+=+(teams(e.cls,[...rows,row],id=>id?by.get(id)!:'BEL')[0]?.team==='BEL')
     }
    }}
    return tries.reduce((a,b)=>b.win>a.win?b:a)
   })
   console.log((who==='pace'?key:'').padEnd(28)+who.padEnd(12)+pct(clear,all)+cells.map(c=>(pct(c.win,c.n)+pct(c.three,c.n)+pct(c.team,c.n)).padStart(34)).join(''))
  }
 }
 console.log(Math.round((performance.now()-t)/1000)+' s')
}

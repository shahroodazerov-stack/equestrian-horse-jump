// How hard it is to win. The scripted riders of tools/riding/players.ts ride the
// Grands Prix of the calendar and the national classes of the first month on the
// riding of the career, each on a horse that is ready for the class, and their
// rounds are put among the others of the same class at every strength.
//
//   npx tsx tools/career/balance.ts ride [part/of] [rider]   rides and keeps the rounds in /tmp/balance
//   npx tsx tools/career/balance.ts [50,80,100]      reads them: wins, places, money
//   npx tsx tools/career/balance.ts pace             how fast they and the others are
//
// Riding takes about four minutes of one core, so give it three: 1/3, 2/3, 3/3 side
// by side. It has to be done again only when the simulation, the courses or the
// horses change. Whoever changes content/strength.ts or `rough` in web/rivals.ts
// only reads.
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {calendar,places,type Show} from '../../content/season-plan'
import {mountOf} from '../../content/horse'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import * as K from '../../web/career'
import {classes,courseOf,prizeOf,sheets,standings,type Class} from '../../web/contest'
import {measured,strain} from '../../web/career/riding'
import {lineups,people,ranking,stamp,type Sheet} from '../../web/rivals'
import {ridden} from './saddle'
import {skills,type Skill} from '../riding/players'

// VERSION=30 rides a riding that the career does not have yet, to see what has to be set.
const version=+(process.env.VERSION??measured)

// `practised` is ours: halfway between good and nearly perfect, somebody who has
// ridden for a hundred hours. Five stars are for this one.
// `prompted` came with 30: every help is on, he steers, and gives a leg when the page asks for one.
export type Who='pace'|'beginner'|'prompted'|'good'|'practised'|'near'
export const whos:Who[]=['pace','beginner','prompted','good','practised','near']
const half=(k:'react'|'half'|'see'|'clock'|'wander'|'feel'|'forget'|'think')=>(skills.good[k]+skills.near[k])/2
export const practised:Skill={...skills.good,name:'practised',react:half('react'),half:half('half'),see:half('see'),clock:half('clock'),wander:half('wander'),feel:half('feel'),forget:half('forget'),think:half('think'),body:{beat:(skills.good.body!.beat+skills.near.body!.beat)/2,fold:(skills.good.body!.fold+skills.near.body!.fold)/2}}
// Metres a second more than in a quiet round. Everybody rides the clock at four
// speeds, and the table takes the one that wins most often: a player finds it too.
export const hurry=[0,.25,.5,.75]
// What is ridden: up to `n` Grands Prix of each level, and the first month.
export type Entry={key:string,show:Show,i:number,cls:Class,grade:number,scope:number}
export function entries(n=20):Entry[]{
 const out:Entry[]=[],all=calendar(1).filter(s=>!places[s.place].land)
 for(let level=0;level<6;level++){
  const list=all.filter(s=>s.level===level&&classes(s).some(k=>k.kind==='grandprix')),step=Math.max(1,list.length/n)
  for(let q=0;q<list.length;q+=step){const show=list[Math.floor(q)],i=classes(show).findIndex(k=>k.kind==='grandprix'),cls=classes(show)[i];out.push({key:level?level+'* Grand Prix':'national Grand Prix',show,i,cls,grade:cls.tall,scope:Math.min(165,Math.max(150,cls.tall+5))})}
 }
 // The horse of the first day: ready for 1.20 m, able to learn 1.50 m.
 for(const show of all.filter(s=>!s.level&&s.week<8))for(const [i,cls] of classes(show).entries())if(cls.need<=120&&!cls.tour)out.push({key:'first month, '+(cls.kind==='speed'||cls.kind==='clock'?'against the clock':'with a jump-off'),show,i,cls,grade:120,scope:150})
 return out
}
export type Kept={id:string,who:Who,seed:number,first:Sheet[],off:Sheet[]}
const sheetOf=(r:ReturnType<typeof ridden>):Sheet=>[r.result.score,Math.round(r.result.time*100)/100,r.result.status===1?0:r.result.status===6?2:1]
const idOf=(e:Entry)=>e.show.id+'/'+e.i
const raceful=(k:Class)=>k.kind==='speed'||k.kind==='clock'
export function ride(e:Entry,who:Who,seed:number):Kept{
 // From the yard, like every horse of the game: ready for the class, and four
 // points short of rested.
 const at=moment(1,e.show.week),h=K.newHorse(e.show.week*7+seed,(seed+e.show.week)%6,1,{grade:e.grade,scope:e.scope,age:10}),from={seed:seed*31+e.show.week,week:e.show.week,horses:[]},day={version,mount:mountOf(keep(from,h,lifeOf(from,h,at),at).record!)}
 const go=(stage:number,fast:number,fatigue:number)=>ridden(courseOf(e.show,1,e.cls,stage),{...day,fatigue:strain(fatigue)},who==='practised'?practised:who,{seed:seed*10+stage,fast})
 // Who only holds a leg holds more of it: all of it at the end.
 const speeds=hurry
 if(raceful(e.cls))return {id:idOf(e),who,seed,first:speeds.map(f=>sheetOf(go(0,f,.1))),off:[]}
 // A jump-off is ridden by everybody, clear or not: there are few of them.
 return {id:idOf(e),who,seed,first:[sheetOf(go(0,0,.1))],off:speeds.map(f=>sheetOf(go(1,f,.25)))}
}
const dir=process.env.KEEP??'/tmp/balance'
export const kept=():Kept[]=>readdirSync(dir).filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync(dir+'/'+f,'utf8')) as Kept[])

export type Cell={n:number,clear:number,wins:number,three:number,twelve:number,money:number,fast:number}
// Every kept round among the fields of some worlds.
export function table(level:number,worlds:readonly number[],list:readonly Entry[],rounds:readonly Kept[]):Map<string,Cell>{
 const out=new Map<string,Cell[]>(),by=new Map<string,Kept[]>();for(const r of rounds)by.set(r.id,[...by.get(r.id)??[],r])
 for(const seed of worlds){
  const w=people(seed),lines=new Map<number,ReturnType<typeof lineups>>()
  for(const e of list){
   const week=e.show.week;if(!lines.has(week))lines.set(week,lineups(w,seed,1,week,ranking(w,stamp(1,week))))
   const {rows}=sheets(w,e.show,1,e.cls,e.i,lines.get(week)![e.show.id],seed,0,level)
   for(const r of by.get(idOf(e))??[]){
    const cells=out.get(e.key+'|'+r.who)??hurry.map((_,fast):Cell=>({n:0,clear:0,wins:0,three:0,twelve:0,money:0,fast}));out.set(e.key+'|'+r.who,cells)
    for(const [f,c] of cells.entries()){
     const first=r.first[f]??r.first[0],mine:Sheet[]=!first[0]&&!first[2]&&r.off.length?[first,r.off[f]??r.off[0]]:[first],board=standings(e.cls,[...rows,{id:0,h:'',r:mine}]),place=board.find(q=>!q.row.id)!.place
     c.n++;c.clear+=+(!first[0]&&!first[2]);c.wins+=+(place===1);c.three+=+(place>0&&place<4);c.twelve+=+(place>0&&place<13);c.money+=prizeOf(e.cls,board,place)
    }
   }
  }
 }
 return new Map([...out].map(([k,c])=>[k,c.reduce((a,b)=>b.wins>a.wins?b:a)]))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [what='50,80,100',share='1/1',only]=process.argv.slice(2),t=performance.now(),list=entries()
 if(what==='ride'){
  // Spread over the year and kept as they come, so that half of it is a table as well.
  const [part,of]=share.split('/').map(Number),spread=list.map((_,i)=>list[i*37%list.length]),jobs=[1,2].flatMap(seed=>spread.flatMap(e=>whos.filter(w=>!only||w===only).map(who=>({e,who,seed})))).filter((_,i)=>i%of===part-1),out:Kept[]=[]
  mkdirSync(dir,{recursive:true});for(const [n,j] of jobs.entries()){out.push(ride(j.e,j.who,j.seed));if(n%20===19||n===jobs.length-1)writeFileSync(`${dir}/${only??''}${part}.json`,JSON.stringify(out))}
  console.log(jobs.length,'entries')
 }else if(what==='pace'){
  const rounds=kept(),at=new Map(list.map(e=>[idOf(e),e])),mean=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,two=(n:number)=>(Number.isFinite(n)?n.toFixed(2):'').padStart(6)
  console.log('metres a second, clear rounds in %, by how much they hurry\n'+''.padEnd(34)+'first round'.padEnd(30)+'jump-off')
  for(const key of new Set(list.map(e=>e.key)))for(const who of whos){
   const mine=rounds.filter(r=>r.who===who&&at.get(r.id)?.key===key),cell=(stage:0|1)=>hurry.map((_,f)=>{const q=mine.map(r=>({r,s:(stage?r.off:r.first)[f]??(who==='pace'?(stage?r.off:r.first)[0]:undefined)!})).filter(q=>q.s);if(!q.length)return ''.padStart(10);return two(mean(q.filter(q=>!q.s[2]).map(q=>courseOf(at.get(q.r.id)!.show,1,at.get(q.r.id)!.cls,stage).len/q.s[1])))+String(Math.round(100*mean(q.map(q=>+(!q.s[0]&&!q.s[2]))))).padStart(4)}).join('')
   console.log((who==='pace'?key:'').padEnd(24)+who.padEnd(10)+cell(0)+'  '+cell(1))
  }
  // The others of the same classes, at 100: those who are clear, and the winners.
  for(const key of new Set(list.map(e=>e.key))){
   const v:Record<string,number[]>={first:[],off:[],won:[]};let clear=0,n=0,of=0,shows=0
   for(const seed of [3,11]){const w=people(seed);for(const e of list.filter(e=>e.key===key)){const {rows}=sheets(w,e.show,1,e.cls,e.i,lineups(w,seed,1,e.show.week,ranking(w,stamp(1,e.show.week)))[e.show.id],seed,0,100),len=[0,1].map(s=>s<e.cls.stages?courseOf(e.show,1,e.cls,s).len:0);shows++
    for(const q of rows){n++;if(q.r[0][0]||q.r[0][2])continue;clear++;v.first.push(len[0]/q.r[0][1]);if(q.r[1]){of++;if(!q.r[1][2])v.off.push(len[1]/q.r[1][1])}}
    const best=standings(e.cls,rows)[0].row.r;v.won.push(len[best.length-1]/best.at(-1)![1])}}
   console.log(key.padEnd(34)+`${two(mean(v.first))} ${Math.round(100*clear/n)} %, in the jump-off ${two(mean(v.off))} (${(of/shows).toFixed(1)} of ${(n/shows).toFixed(0)} riders), the winner ${two(mean(v.won))}`)
  }
 }else{
  const levels=what.split(',').map(Number),rounds=kept(),all=levels.map(n=>table(n,[3,11,29,41],list,rounds)),pct=(n:number,w=4)=>(100*n).toFixed(0).padStart(w)
  console.log('Wins, first three, first twelve in %, and prize money a start\n'+''.padEnd(40)+'clear'+levels.map(n=>('at '+n).padStart(24)).join(''))
  for(const key of new Set(list.map(e=>e.key)))for(const who of whos){const c=all.map(m=>m.get(key+'|'+who)!);if(c[0])console.log((who==='pace'?key:'').padEnd(30)+who.padEnd(10)+pct(c[0].clear/c[0].n)+' '+c.map(q=>`${pct(q.wins/q.n,8)}${pct(q.three/q.n)}${pct(q.twelve/q.n)}${Math.round(q.money/q.n).toLocaleString('en-GB').padStart(8)}`).join(''))}
 }
 console.log(Math.round((performance.now()-t)/1000)+' s')
}

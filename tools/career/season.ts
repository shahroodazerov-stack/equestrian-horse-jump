// What a season is for the player: how many hours it takes, and how often the
// three rivals are met, with what results.
//
//   npx tsx tools/career/season.ts [seasons] [seeds]
//
// Hours. The number of shows, starts and rounds, the seconds of each round and
// the metres of each course come from the rides of play.ts. The words on each
// page are counted on the real pages by words.ts, the reading speed is that of
// Brysbaert 2019 (238 words a minute). What a player skips, and how long
// somebody warms up, can only be decided. There are two players for it: one
// who wants to ride, and one who wants to know everything.
import {pathToFileURL} from 'node:url'
import {riders,type Rider} from '../../web/career/facts'
import * as K from '../../web/career'
import {lineups} from '../../web/rivals'
import {play,type Level} from './play'
import {planText} from './calendar'
import {pages} from './words'

// Minutes, or the share of the words on a page that is read.
type Player={name:string,page:number,walk:number,overview:number,warm:number,watch:number,replay:number,load:number,around:number,stable:number,talk:number,skip:number}
export const players:Player[]=[
 // `walk` metres a second on foot along the line, 0 for none. `overview` minutes with the plan instead.
 {name:'rides',page:.35,walk:0,overview:.35,warm:.7,watch:0,replay:.1,load:.2,around:.35,stable:.8,talk:1,skip:.25},
 {name:'lingers',page:.9,walk:1.6,overview:.6,warm:2.5,watch:1.4,replay:.6,load:.2,around:.6,stable:2.5,talk:1,skip:0}]
const scene=60/183   // a scene of about sixty words, spoken at 183 words a minute (Brysbaert, reading aloud)
export type Count={shows:number,classes:number,rounds:number,seconds:number,first:number,metres:number,plan:number}
// Hours of one season for one kind of player.
export function hours(q:Count,p:Player,words:Record<string,number>){
 const read=(n:string)=>(words[n]??0)/238*p.page,starts=q.classes*(1-p.skip),share=1-p.skip
 const ride=q.seconds/60*share+q.rounds*share*(p.around+p.load)
 // The line is walked once for the big class of a show, the others are looked at.
 const course=p.walk?q.shows*q.metres/Math.max(1,q.first)/p.walk/60+(starts-q.shows)*p.overview:starts*p.overview
 const before=starts*p.warm,pages=q.shows*read('show')*2+starts*(read('start list')+read('result')),watch=q.shows*p.watch+starts*p.replay
 const home=(q.shows+6)*(read('week')+p.stable)+5*(q.plan/238*p.page+1)+8*(read('horses')+.5)+4*.7,talk=(q.shows*2+8)*scene*p.talk
 const list={ride,course,before,pages,watch,home,talk};return {list,hours:Object.values(list).reduce((a,b)=>a+b,0)/60}
}
export type Met={shows:number,same:number,ahead:number,behind:number,wins:number,starts:number}
export function year(level:Level,seed:number,seasons:number,money:'old'|'new'='new'){
 const met:Record<Rider,Met>[]=[],count:Count[]=[],others:Map<number,number>[]=[],places:string[][]=[],where:Partial<Record<Rider,number>>[]=[]
 const at=(n:number)=>{while(met.length<n){met.push(Object.fromEntries(riders.map(w=>[w,{shows:0,same:0,ahead:0,behind:0,wins:0,starts:0}])) as Record<Rider,Met>);others.push(new Map());places.push([]);where.push({})}return n-1}
 let plan=''
 const r=play({level,seed,seasons,money,on:{
  plan(p,a){if(a.career.state!.week<12||!plan)plan=planText(a.career,a.memory,p,'en')},
  arrive(a,s){const i=at(a.career.season),line=a.career.state!.visit!.line.riders;places[i].push(s.id)
   for(const w of riders)if(line.includes(a.memory.ids[w]!)){met[i][w].shows++}
   for(const id of line)others[i].set(id,(others[i].get(id)??0)+1)},
  result(f){const i=met.length-1;for(const q of f.cast??[]){const m=met[i][q.who];m.same++;if(q.pos&&(!f.pos||q.pos<f.pos))m.ahead++;else if(f.pos&&(!q.pos||f.pos<q.pos))m.behind++}},
  week(_,a){const c=a.career,y=c.state!,i=at(c.season),all=lineups(y.world,y.seed,c.season,y.week,K.ranks(c));for(const w of riders)if(Object.values(all).some(l=>l.riders.includes(a.memory.ids[w]!)))where[i][w]=(where[i][w]??0)+1},
 }})
 for(let s=1;s<=seasons;s++){const rides=r.rides.filter(q=>q.season===s),d=r.done.find(q=>q.season===s)!;count.push({shows:d.shows,classes:d.classes,rounds:d.rounds,seconds:rides.reduce((n,q)=>n+q.seconds,0),first:rides.filter(q=>!q.stage).length,metres:rides.filter(q=>!q.stage).reduce((n,q)=>n+q.metres,0),plan:plan.split(/\s+/).length})}
 return {met:met.slice(0,seasons),count,others:others.slice(0,seasons),where:where.slice(0,seasons),ids:r.memory.ids}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [seasons='3',seeds='1,2,3,4']=process.argv.slice(2),list=seeds.split(',').map(Number),n=+seasons,t=performance.now(),words=Object.fromEntries((await pages()).map(q=>[q.name,q.words]))
 const mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length,out=(x:number,w=7,d=1)=>x.toFixed(d).padStart(w)
 for(const level of ['weak','fair','strong'] as const){
  const all=list.map(s=>year(level,s,n))
  console.log(`\n${level}, ${list.length} careers`)
  for(let s=0;s<n;s++){
   const c=all.map(a=>a.count[s]),avg=Object.fromEntries((Object.keys(c[0]) as (keyof Count)[]).map(k=>[k,mean(c.map(q=>q[k]))])) as Count,h=players.map(p=>hours(avg,p,words))
   console.log(` season ${s+1}: ${avg.shows.toFixed(1)} shows, ${avg.classes.toFixed(0)} classes, ${avg.rounds.toFixed(0)} rounds of ${(avg.seconds/avg.rounds).toFixed(0)} s. `+players.map((p,i)=>`${p.name} ${h[i].hours.toFixed(1)} h (${Object.entries(h[i].list).map(([k,v])=>k+' '+v.toFixed(0)).join(', ')} min)`).join('; '))
   for(const w of riders){const m=all.map(a=>a.met[s][w]),sum=(k:keyof Met)=>m.reduce((x,q)=>x+q[k],0),most=mean(all.map(a=>Math.max(0,...[...a.others[s]].filter(([id])=>!Object.values(a.ids).includes(id)).map(([,v])=>v))))
    console.log(`   ${w.padEnd(9)} at${out(mean(m.map(q=>q.shows)),5)} of your shows (${Math.round(100*sum('shows')/c.reduce((x,q)=>x+q.shows,0))}%), rode${out(mean(all.map(a=>a.where[s][w]??0)),5)} in all; same class${out(mean(m.map(q=>q.same)),5)}, ahead of you${out(mean(m.map(q=>q.ahead)),5)}, behind${out(mean(m.map(q=>q.behind)),5)}${w==='luana'?`   (most met other rider ${most.toFixed(1)})`:''}`)}
  }
 }
 console.log(`\n${Math.round(performance.now()-t)} ms`)
}

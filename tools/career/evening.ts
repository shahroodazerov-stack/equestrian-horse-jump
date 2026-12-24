// How long a show takes, and how many evenings a season, with each of the three
// answers to "how much of it": only the Grand Prix, the main classes, everything.
//
//   npx tsx tools/career/evening.ts [seasons] [seeds]
//
// Shows, classes, rounds and their seconds come from the rides of play.ts, the
// warm-ups from showday.ts, one before the first class of a day for each horse, ridden
// once at the pace of a quiet round. Words are counted on the real pages. What was
// decided and not measured: a player reads a third of a page, needs 12 seconds to
// load, 20 between salute and report, 15 to look at a course, and an evening has two
// hours.
import {pathToFileURL} from 'node:url'
import * as K from '../../web/career'
import * as S from '../../web/career/showday'
import {muches,type Much} from '../../web/career/weekend'
import {muchName} from '../../content/season-weekend'
import {play,type Level} from './play'
import {pages} from './words'

const load=.2,around:number=.35,look=.25,read=.35/238,evening=120,quiet=5.6
type Sum={shows:number,classes:number,rounds:number,ride:number,warm:number,warms:number,other:number,weeks:number,cash:number,wins:number,rank:number}
function measure(level:Level,seed:number,seasons:number,much:Much,words:Record<string,number>):Sum[]{
 const years=Array.from({length:seasons},():Sum=>({shows:0,classes:0,rounds:0,ride:0,warm:0,warms:0,other:0,weeks:0,cash:0,wins:0,rank:0})),of=(c:K.Career)=>years[c.season-1]
 const r=play({level,seed,seasons,much,on:{
  arrive(a){const y=of(a.career);y.shows++;y.other+=words.show*2*read+load},
  // The page of the show once more before each class, the start list, the course.
  enter(a,_,h){const y=of(a.career),w=S.warmUp(a.career,h.id,a.memory);if(w){y.warms++;y.warm+=w.course.len/quiet/60+load+around;K.visiting(a.career)}y.other+=(words['start list']+words.result)*read+look},
  round(f,a){const y=of(a.career);y.rounds++;y.ride+=f.time/60+load+around},
  result(_,a){of(a.career).classes++},
  // Weeks without a show pass together, so only what stands on the page is read.
  week(_,a){const y=years[Math.min(seasons,a.career.season)-1];y.weeks++},
 }})
 for(const [i,b] of r.career.state!.books.filter(b=>b.s>0).entries())Object.assign(years[i]??{},{cash:b.cash,wins:b.wins,rank:b.rank})
 // At home: the week before each show and six more, the plan five times, the horses.
 for(const y of years)y.other+=(y.shows+6)*(words.week*read+.8)+5*1.5+8*(words.horses*read+.5)
 return years
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [n='3',seeds='4,7']=process.argv.slice(2),seasons=+n,list=seeds.split(',').map(Number),words=Object.fromEntries((await pages()).map(q=>[q.name,q.words])),out=(x:number,w=7,d=0)=>x.toFixed(d).padStart(w)
 console.log('words on a page',JSON.stringify(words));console.log(''.padEnd(34)+'  shows classes rounds warm-ups  min/show  of it riding, warm-up   hours evenings     cash  wins  rank')
 for(const level of ['fair','strong'] as const)for(const much of muches){
  const all=list.map(s=>measure(level,s,seasons,much,words))
  for(let i=0;i<seasons;i++){
   const m=Object.fromEntries((Object.keys(all[0][i]) as (keyof Sum)[]).map(k=>[k,all.reduce((t,y)=>t+y[i][k],0)/all.length])) as Sum,home=(m.shows+6)*(words.week*read+.8)+5*1.5+8*(words.horses*read+.5),min=m.ride+m.warm+m.other
   console.log(`${level.padEnd(7)}${muchName[much].en.padEnd(21)}year ${i+1}${out(m.shows)}${out(m.classes)}${out(m.rounds)}${out(m.warms,9)}${out((min-home)/m.shows,10,1)}${out(m.ride/m.shows,10,1)}${out(m.warm/m.shows,10,1)}${out(min/60,12,1)}${out(min/evening,9,1)}${out(m.cash,9)}${out(m.wins,6)}${out(m.rank,6)}`)
  }
 }
}

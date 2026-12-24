// The weeks at home, played through: what comes in them, how close the jump-offs against
// a guest are, and how long each ride takes. The careers are those of play.ts. The guest
// rides by the rules of the career and the player's side is ridden in the real simulation,
// by the scripted rider of each level on the horse as it stands in the box.
//   npx tsx tools/career/weeks.ts [careers=6] [seasons=2] [level] [strength of the others=50] [rider]
// A new career begins at 50. The weak one of play.ts lies between `beginner` and `pace`.
import * as K from '../../web/career'
import {dueled,span,duelOf,lineOf,asked,weeksOf} from '../../web/career/home/weeks'
import {propose} from '../../web/career/plan'
import {measured} from '../../web/career/riding'
import {session} from '../../web/career/training'
import {find} from '../../web/career/watch/find'
import {mountOf} from '../../web/career/watch/pair'
import {stamp} from '../../web/rivals'
import {remember} from '../../web/career/notice'
import {coreAt,ridden} from './saddle'
import {hurry,type Who} from './balance'
import {play,type Level} from './play'

const [careers=6,seasons=2]=process.argv.slice(2,4).map(Number),only=process.argv[4] as Level|undefined,field=+(process.argv[5]??50),rides=process.argv[6] as Who|undefined
const who:Record<Level,Who>={weak:rides??'beginner',fair:rides??'good',strong:rides??'near'},mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),pct=(n:number)=>Math.round(100*n)+' %'
for(const level of (only?[only]:['weak','fair','strong'] as Level[])){
 const n={gaps:0,drill:0,guest:0,line:0,one:0,two:0,three:0},won:number[]=[],gaps:number[]=[],rails:[number,number]=[0,0],long:Record<string,number[]>={guest:[],line:[]},names=new Map<string,number>(),lines=new Set<string>(),found:number[]=[],speeds=hurry.map(()=>[0,0] as [number,number]);const shift:Record<string,[number[],number[]]>={};let same=0,lone=0
 for(let seed=1;seed<=careers;seed++){
  let last=-1,before=0
  // Each Monday after a show, before the week is ridden.
  play({seed,level,seasons,field,on:{week(_f,at){
   const c=at.career,m=at.memory,y=c.state!;if(y.review||y.past?.season!==c.season)return
   const p=y.plan?.season===c.season?y.plan:y.plan=propose(c,m),s=span(c,p);if(!s||s.from===last||s.stop.week<=y.week)return
   last=s.from;n.gaps++
   const a=asked(c,m,p);if(a){remember(m,c,[a]);if(a.who===before)same++;before=a.who!}
   const drill=y.horses.some(h=>session(c,m,h.id)),q=weeksOf(c,m,p,drill),ks=q?.list.map(e=>e.k)??[]
   for(const k of ['drill','guest','line'] as const)n[k]+=+ks.includes(k)
   const all=ks.length-1;if(all===1)n.one++;if(all===2)n.two++;if(all===3)n.three++
   const day=(h:K.Horse,fatigue:number)=>({version:measured,mount:K.bodyOf(y,h),fatigue})
   if(ks.includes('guest')){
    const d=duelOf(c,m,p)!,f=find(d.course,{...d.want,status:0},mountOf(d.mount),undefined,d.seed,16,{core:coreAt(measured),version:measured,near:.08}),his=f?{faults:f.ride.result.score,time:f.ride.result.time}:d.want
    found.push(+!!f);names.set(d.who.cast??'neighbour',(names.get(d.who.cast??'neighbour')??0)+1)
    // He rides at one of the two higher speeds of balance.ts, by turns. All four are looked at.
    const ways=hurry.map((fast,k)=>ridden(d.course,day(d.h,d.fatigue),who[level],{seed:seed*100+last+k,fast})),pick=(seed+last)%2?2:3
    ways.forEach((r,k)=>{const w=r.result.status===1&&(r.result.score<his.faults||r.result.score===his.faults&&r.result.time<his.time);speeds[k][0]+=+w;speeds[k][1]++})
    const r=ways[pick],mine=r.result;long.guest.push(r.ticks/120);rails[0]+=mine.score/4;rails[1]+=his.faults/4
    const by=his.time-mine.time;{const {fact}=dueled(c,m,d,his,r.result);remember(m,c,[fact])}for(const k of [2,3])if(ways[k].result.status===1)(shift[d.course.id.split('-')[1].replace('x','')]??=[[],[]])[k-2].push(his.time/ways[k].result.time)
    ;won.push(+(mine.status===1&&(mine.score<his.faults||mine.score===his.faults&&by>0)));if(mine.status===1&&mine.score===his.faults)gaps.push(Math.abs(by))
   }
   if(ks.includes('line')&&seed<3){const w=lineOf(c,p)!;lines.add(w.id);long.line.push(ridden(w.course,day(w.h,w.fatigue),who[level],{seed:last}).ticks/120)}
   else if(ks.includes('line'))lines.add(lineOf(c,p)!.id)
   if(!all)lone++
  }}})
 }
 const g=n.gaps
 console.log(`${level}: ${g} times at home between two shows, trainer ${pct(n.drill/g)}, guest ${pct(n.guest/g)}, line ${pct(n.line/g)}. One ride ${pct(n.one/g)}, two ${pct(n.two/g)}, three ${pct(n.three/g)}, none ${pct(1-(n.one+n.two+n.three)/g)}`)
 console.log(`  guests ${[...names].map(q=>q.join(' ')).join(', ')}, the same one twice running ${same}. Shown in the ring ${pct(mean(found))}. ${lines.size} different lines`)
 console.log(`  player wins ${pct(mean(won))} (at the four speeds ${speeds.map(q=>pct(q[0]/q[1])).join(', ')}), of ${won.length}. Decided by time in ${pct(gaps.length/won.length)}, by less than 1.5 s in ${pct(gaps.filter(q=>q<1.5).length/won.length)}, by less than .5 s in ${pct(gaps.filter(q=>q<.5).length/won.length)}. Rails ${(rails[0]/won.length).toFixed(2)} to ${(rails[1]/won.length).toFixed(2)}`)
 console.log('  time of the guest over that of the player, by course, at .5 and .75: '+Object.entries(shift).sort().map(([k,v])=>k+': '+v.map(a=>mean(a).toFixed(3)).join(' ')).join(', '))
 console.log(`  seconds with the way in: guest ${Math.min(...long.guest).toFixed(0)} to ${Math.max(...long.guest).toFixed(0)}, line ${Math.min(...long.line).toFixed(0)} to ${Math.max(...long.line).toFixed(0)}`)
}

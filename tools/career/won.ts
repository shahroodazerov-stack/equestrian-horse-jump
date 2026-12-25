// How much of what is ridden is won, over simulated careers: by all classes, by the first
// three, against the rival, and whether somebody new has won something after five weeks.
// The riders are those of play.ts, which are set beside the real rounds of balance.ts.
//
//   npx tsx tools/career/won.ts [strength of the others=50] [careers=8] [seasons=3] [weak,fair,strong]
import {opening} from '../../content/season-plan'
import {play,type Level} from './play'

const [field=50,careers=8,seasons=3]=process.argv.slice(2,5).map(Number),only=(process.argv[5]??'weak,fair,strong').split(',') as Level[],pct=(n:number)=>(100*n).toFixed(0).padStart(4)+' %'
console.log(`At ${field}, ${careers} careers of ${seasons} years`)
for(const level of only){
 const by=Array.from({length:seasons},()=>({n:0,won:0,three:0}));let met=0,beat=0,soon=0,clear=0,rounds=0
 for(let seed=1;seed<=careers;seed++){
  let last='',first=0
  play({level,seed,seasons,field,on:{
   round(f){rounds++;clear+=+(!f.faults&&f.end===1)},
   result(f,at){
    const y=at.career.state!,q=by[at.career.season-1];if(q){q.n++;q.won+=+(f.pos===1);q.three+=+(f.pos>0&&f.pos<4)}
    if(at.career.season===1&&y.week<opening+5&&f.pos===1)first=1
    const foe=y.foe,b=foe?.last,key=JSON.stringify(b);if(b&&key!==last&&foe!.lot.length){met++;beat+=+!!b.won}last=key
   }}})
  soon+=first
 }
 const n=by.reduce((a,q)=>a+q.n,0),sum=(k:'won'|'three')=>by.reduce((a,q)=>a+q[k],0)/n
 console.log(level.padEnd(8)+`classes ${String(n).padStart(5)}, won${pct(sum('won'))} (by year${by.map(q=>pct(q.won/q.n)).join('')}), first three${pct(sum('three'))}, rounds clear${pct(clear/rounds)}, rival beaten${pct(beat/Math.max(1,met))} of ${met}, won something in five weeks${pct(soon/careers)}`)
}

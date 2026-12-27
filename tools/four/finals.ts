// How often a scripted rider wins the final on four horses against rivals of one strength.
//   node_modules/.bin/tsx tools/four/finals.ts [finals 60] [height 130] [help expert] [rider good] [from 0]
// 100 finals each when it was balanced, at 1.30 m: a good rider won 38 at true strength, 54 at 80 and
// 72 at 50, a near-perfect one 67, 74 and 89. About two finals in five went to a jump-off.
import {presets,type Assists} from '../../content/ride-events'
import {finalOf,fresh} from '../../web/four/final'
import {countOf,next,rides,standings,you} from '../../web/four/rules'
import {skills} from '../riding/players'
import {round} from '../riding/round'
const [n=60,tall=130,help='expert',who='good',from=0]=process.argv.slice(2),levels=[110,100,80,50]
const places=levels.map(()=>[0,0,0,0]),sites=[5,9,16,20];let mine=0,theirs=0,own=0,offs=0
for(let k=+from;k<+from+ +n;k++){
 const q={...fresh(k*31+7,k%6),tall:+tall,site:sites[k%4]},f=finalOf(q),me=you(f)
 for(let at=next(f);at;at=next(f)){
  const r=round(f.course,skills[who as 'good'],{seed:900+k*7+at.round,traits:f.four[at.horse].horse.mount,help:presets[help as 'club'] as Assists});f.mine.push({faults:r.faults,time:r.time,status:r.status})
  if(at.round===rides)offs++;else mine+=countOf(f.mine.at(-1)!)
 }
 levels.forEach((level,i)=>places[i][standings({...f,level}).find(t=>t.k===me)!.place-1]++)
 for(const t of standings(f))if(t.k!==me)t.rounds.forEach((r,i)=>{theirs+=countOf(r);if(!i)own+=countOf(r)})
}
console.log(`${who}, ${help}, ${tall} cm, ${n} finals, ${offs} jump-offs. Faults a round: ${(mine/ +n/4).toFixed(2)}, the others ${(theirs/ +n/12).toFixed(2)}, on their own horses ${(own/ +n/3).toFixed(2)}`)
levels.forEach((l,i)=>console.log(`others ${l}: places 1 to 4: ${places[i].join(' ')}`))

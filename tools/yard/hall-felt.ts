// What the walk through the hall leaves in the Grand Prix of the next day: the same
// horses, afraid of one kind of fence, on the course of Paris by the same hands, once as
// they are, once after they have seen it on a slack rope, and once after pulling.
//   npx tsx tools/yard/hall-felt.ts [n=48] [tall=140] [who=good] [kind=water]
import {fileURLToPath} from 'node:url'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {recordOf} from '../../content/horse'
import {strain} from '../../web/career/riding'
import {fatigueOf,type Horse} from '../../web/career'
import {saw} from '../../web/yard/hall/rules'
import type {Life} from '../../web/yard/life'
import {settled} from '../../web/yard/record'
import {fenceOf,mountFor} from '../../web/yard/rounds'
import {freshest} from '../../web/yard/training'
import {skills} from '../riding/players'
import {at,plain} from './felt'
process.env.RIDE22??=fileURLToPath(new URL('../../public/ride23.wasm',import.meta.url))
const {round}=await import('../riding/round')
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),n=Number(o.n??48),kind=(o.kind??'water') as 'water',c=raised(coursesAt(5)[0],Number(o.tall??140)),who=skills[(o.who??'good') as 'good']
const afraid=(l:Life):Life=>({...l,fears:[kind as never,'bag','lorry'] as never,likes:['apple','carrot','roll'] as never,memory:[]})
const ways:Record<string,(l:Life)=>Life>={'as it is':l=>l,'seen, slack rope':l=>saw(l,{kind},0,at),'seen, pulled 5 s':l=>saw(l,{kind},5,at),'no fear at all':l=>({...l,fears:['farrier','bag','lorry'] as never})}
console.log(`${n} rounds, ${c.name}, ${o.tall??140} cm, rider ${o.who??'good'}, afraid of ${kind}\n| | courage | temper | clear % | faults | stops at it % | stops | looks at it | height to spare over it, cm |\n|---|---|---|---|---|---|---|---|---|`)
for(const [name,f] of Object.entries(ways)){
 let courage=0,temper=0,clear=0,faults=0,there=0,stops=0,look=0,spare=0,jumps=0
 for(let i=0;i<n;i++){
  const l=f(afraid(plain(i%12))),r=settled(recordOf({id:1,name:'x',look:l.frame,sex:0,age:9},7),l,at),m=mountFor(r,l,at,c),q=round(c,who,{traits:m,seed:40+i,fatigue:strain(fatigueOf({fresh:Math.min(96,freshest(l))} as Horse))})
  const mine=q.fences.filter(g=>fenceOf(c,g.g)===kind);courage+=m.courage;temper+=m.temper;clear+=Number(q.status===1&&!q.faults);faults+=q.faults;stops+=q.stops;there+=Number(mine.some(g=>g.stop));look+=Math.max(...mine.map(g=>g.look))
  for(const g of mine)if(g.jump){spare+=100*g.jump.hind;jumps++}
 }
 console.log(`| ${name} | ${(courage/n).toFixed(1)} | ${(temper/n).toFixed(1)} | ${(100*clear/n).toFixed(0)} | ${(faults/n).toFixed(2)} | ${(100*there/n).toFixed(0)} | ${(stops/n).toFixed(2)} | ${(look/n).toFixed(3)} | ${(spare/Math.max(1,jumps)).toFixed(1)} |`)
}

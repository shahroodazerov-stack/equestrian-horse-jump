// What a tired horse costs in the ring, measured with the riding of the career
// (revision 21) and the same hand: rails a round at 1.30 m, by how tired the
// horse starts. content/yard/gains.ts holds the result.
//   npx tsx tools/yard/rails.ts
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {round} from './hand'
const n=Number(process.env.N??36)
for(const tired of [0,.05,.1,.15,.2,.3,.4]){let rails=0,clear=0,rounds=0;for(let i=0;i<n;i++){const r=round(raised(coursesAt(i%8)[0],130),i%3,tired,{seed:40+i,error:.5});rails+=r.events.filter(e=>e.type===6).length;clear+=Number(r.result.status===1&&!r.result.score);rounds++}
 console.log(`tired ${tired.toFixed(2)}: ${(rails/rounds).toFixed(2)} rails a round, ${clear} of ${rounds} clear`)}

// A ride on the flat on the riding of today, as it comes in a Grand Prix: halt, walk, trot, canter, a
// tight turn to the right, across and a change of lead, a tight turn to the left, on at a pace, back
// to the trot, the walk and the halt. No fence. The helps ride it, so that the gaits can be asked for.
//   npx tsx tools/shoot/clay.ts OUT.png canter follow '{"play":"/home/.../tools/gait/flat.ts","rider":"flat","list":1}'
import {sampleGround} from '../riding/sample'
import {readFileSync} from 'node:fs'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {place} from '../shoot/school'
// From second, bend, buttons once: 1 a gait up, 2 one down, 4 halt. name is for whoever reads the numbers.
export const parts=[
 {name:'halt',at:0,bend:0,ask:0},{name:'walk',at:1,bend:0,ask:1},{name:'trot',at:5,bend:0,ask:1},{name:'canter',at:9,bend:0,ask:1},
 {name:'right',at:12,bend:.8,ask:0},{name:'across',at:16,bend:0,ask:0},{name:'left',at:17.5,bend:-.8,ask:0},{name:'straight',at:21.5,bend:0,ask:0},
 {name:'to trot',at:24,bend:0,ask:2},{name:'to walk',at:27,bend:0,ask:2},{name:'to halt',at:30,bend:0,ask:4},{name:'stands',at:32.5,bend:0,ask:0},{name:'end',at:35,bend:0,ask:0}
] as const
// The same without any time to get ready: into the canter out of the walk, and to a halt out of it.
export const sharp=[
 {name:'halt',at:0,bend:0,ask:0},{name:'walk',at:1,bend:0,ask:1},{name:'canter',at:4,bend:0,ask:1},{name:'on',at:4.1,bend:0,ask:1},
 {name:'to halt',at:10,bend:0,ask:4},{name:'stands',at:12.5,bend:0,ask:0},{name:'off',at:15,bend:0,ask:1},{name:'up',at:15.1,bend:0,ask:1},{name:'and up',at:15.2,bend:0,ask:1},{name:'end',at:22,bend:0,ask:0}
] as const
// The canter for ten seconds straight ahead, to see how he goes when nothing is asked of him.
export const straight=[{name:'halt',at:0,bend:0,ask:0},{name:'walk',at:.5,bend:0,ask:1},{name:'trot',at:1.5,bend:0,ask:1},{name:'canter',at:3,bend:0,ask:1},{name:'end',at:14,bend:0,ask:0}] as const
// Walk and trot for as long as it takes to see how he goes when he has settled into them.
export const slow=[{name:'halt',at:0,bend:0,ask:0},{name:'walk',at:.5,bend:0,ask:1},{name:'trot',at:16,bend:0,ask:1},{name:'end',at:28,bend:0,ask:0}] as const
const plans={parts,sharp,straight,slow}
export function ridden({version=newest(0),horse=0,to=35,plan='parts'}:{version?:number,horse?:number,to?:number,plan?:keyof typeof plans}={}){
 const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),c=place(),help=packAssists(presets.guided,version)
 const r=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(horse)},ground:sampleGround(c)})
 for(let i=0;i<120*to&&!r.finished;i++){
  const t=i/120,q=plans[plan].findLast(p=>p.at<=t)!,m=empty();m[0]=q.bend;m[5]=Math.abs(t-q.at)<.004?q.ask:0;m[6]=help;r.step(m)
 }
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c;return new Run(wasm,c,0,d.help,0,0,d)
}

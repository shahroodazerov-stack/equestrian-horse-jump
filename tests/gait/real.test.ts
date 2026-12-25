// Four of the six horses in a round that is ridden, each on his own way of going, beside what is measured on real horses
// (docs/gaits.md). His own way is laid on top of the stride, and so are the signs of how he is ridden, and nobody had measured
// the sum for anybody but Thalia: Selene's trunk tilted by 14 degrees in every stride, Orion's croup moved by 7 cm, and the necks of
// Sienna and Vesper stood still. The range here is that of the studies and a quarter more to either side, because those are means.
import assert from 'node:assert/strict'
import {horses} from '../../content/horses'
import {newest} from '../../web/riding-core'
import {middle,strides} from '../../tools/gait/round'
import {ridden as onTheFlat} from '../../tools/gait/flat'
import {ridden} from '../../tools/shoot/scripted'

const real={trunk:[7,9],withers:[.13,.23],croup:[.16,.24],neck:[5,11],face:[6,14],head:[.18,.28]} as const
const said:string[]=[]
for(const horse of [1,2,3,5]){
 const run=ridden({rider:'good',seed:4,site:5,tall:140,horse,style:horse} as never),q=middle((await strides(run,3,{style:horse,to:2500,slow:5.2,fast:6.6})).map(x=>x.r))
 for(const [k,[from,to]] of Object.entries(real)){const x=q[k as keyof typeof real];assert(x>=.75*from&&x<=1.25*to,`${horses[horse].name}, ${k} at the canter: ${x.toFixed(2)}, real ones have ${from} to ${to}`)}
 said.push(`${horses[horse].name} ${q.trunk.toFixed(1)}°, ${(100*q.croup).toFixed(0)} cm`)
}
// At the trot a horse nobody has gathered yet had a croup that went up and down by 3 cm.
const trot=middle((await strides(onTheFlat({version:newest(0),plan:'slow'}),2,{slow:2.4,to:2900})).map(x=>x.r))
assert(trot.croup>.06&&trot.croup<.12&&trot.neck<7.5,`the trot: croup ${(100*trot.croup).toFixed(1)} cm, neck ${trot.neck.toFixed(1)} degrees`)
console.log(`Trunk and croup in a canter stride of a round: ${said.join(', ')}; the croup at the trot ${(100*trot.croup).toFixed(0)} cm`)

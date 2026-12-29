import {outer,rise,marks,at,seated} from '../../web/arena/rome-ground'
import {walk} from '../../web/arena/real/terrace'
import {floors} from '../../content/small'
const f:any=(floors as any)[4];const rail=walk(f.outline,true)
console.log('rail',rail.length,rail.near(0,0),rail.near(60,0),'rail0',rail.at(0),rail.at(4))
console.log('outer',outer.length,outer.near(0,-20),outer.near(60,-20),outer.near(-60,-20),marks)
for(const x of [-60,-52,-47,-40,-20,0,20,40,46,50,60])console.log(x,rise(x,-20).toFixed(2),rise(x,50).toFixed(2))
for(const z of [58,62,70,80,90,-100,-107,-112,-116,-120,-125])console.log(z,rise(-3,z).toFixed(2))

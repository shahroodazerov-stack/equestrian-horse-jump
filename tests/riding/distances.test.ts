// The big courses can be ridden: between two fences on a line a whole number of
// strides fits. What cannot be is a line that falls halfway between two.
import assert from 'node:assert/strict'
import {coursesAt,stops} from '../../content/circuit'
import {off,rideable} from '../../content/distances'
import {len} from '../../content/courses'
import {walk} from '../../tools/riding/walk'

let lines=0,bad=0
for(const site of stops.keys())for(const c of coursesAt(site).slice(0,4)){
 // The drawn courses give an upright one stride behind an oxer 7.95 m on purpose, which is .15
 // over. That is allowed for, and beyond it next to nothing is.
 // Only straight lines: a turn between two fences can be ridden long or short.
 for(const {i,g,bend} of walk(c).stops.slice(2,-1)){
  const before=c.g[i-1],gap=len(before.p,g.p)-before.l
  if(bend<10&&gap<29.6){lines++;if(off(gap)>.16)bad++}
 }
}
assert.ok(lines>500,lines+' lines');assert.ok(bad/lines<.01,`${bad} of ${lines} lines fall between two strides`)
// A fence moves as little as possible, the first one never nearer to the turn.
assert.deepEqual(rideable([],[],[]),[])
const [a,b,d]=rideable([13,25,44],[0,0,0],[false,true,false])
assert.ok(b-a>10.6&&b-a<11.3&&off(d-b)<.02&&Math.abs(a-13)<1.5&&Math.abs(d-44)<1.5,[a,b,d].join(' '))
// Where the way comes by again nothing is put.
assert.ok(rideable([13,25,44],[0,0,0],[false,true,false],x=>x<43.5||x>45.5).every(x=>x<43.5||x===44||x>45.5))
console.log(`ok distances, ${bad} of ${lines} left over`)

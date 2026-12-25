// The courses of the first season are laid while the player looks at the horse, one by one, and
// the career that begins is the same as without that.
import assert from 'node:assert/strict'
import {found} from '../../web/career'
import {laying} from '../../web/career/ahead'
const setup={name:'Elena Vardis',team:'GRE',rider:0,look:0,horse:'Tinker',hard:1,seed:77} as Parameters<typeof found>[0]
// All but the minute at which it was begun.
const begin=()=>JSON.stringify(found(setup),(k,v)=>k==='started'?undefined:v)
let t=performance.now();const cold=begin(),first=performance.now()-t
let n=0,longest=0;t=performance.now()
for(const _ of laying()){const now=performance.now();longest=Math.max(longest,now-t);t=now;n++}
t=performance.now();const warm=begin(),second=performance.now()-t
assert.ok(warm===cold,'Another career');assert.ok(n>500)
console.log(`${n} courses, the longest in ${longest.toFixed(0)} ms. A new career took ${first.toFixed(0)} ms and takes ${second.toFixed(0)} ms`)

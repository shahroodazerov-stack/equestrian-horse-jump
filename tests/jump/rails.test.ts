// The drawn legs and the word of the core agree: a rail that he has cleared is never cut by a leg, and one that he
// has touched is reached by it (tools/jump/rails.ts). Over 1.50 m in Paris.
import assert from 'node:assert/strict'
import {brushes} from '../../tools/jump/rails'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
// Rounds until there are enough of both: a good day has two touches only.
const all:ReturnType<typeof brushes>=[]
for(const seed of [5,8,3]){const run=ridden({rider:'near',seed,site:5,tall:150,most:14000});all.push(...brushes(run,await skeleton(run)));if(all.filter(b=>b.said).length>2)break}
const clean=all.filter(b=>!b.said),hit=all.filter(b=>b.said)
console.log(`${clean.length} jumps without a touch, the nearest leg ${(100*Math.min(...clean.map(b=>b.gap))).toFixed(1)} cm from the rail. ${hit.length} with one, the lightest ${(100*Math.max(...hit.map(b=>b.gap))).toFixed(1)} cm into it`)
assert(clean.length>5&&hit.length>2)
for(const b of clean)assert(b.gap>-.045,`fence ${b.fence} is clear, but the ${b.where} is cut`)
for(const b of hit)assert(b.gap<0,`fence ${b.fence} was touched, but no leg reaches it`)

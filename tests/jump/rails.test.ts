// The drawn legs and the word of the core agree: a rail that he has cleared is never cut by a leg, and one that he
// has touched is reached by it (tools/jump/rails.ts). A whole round over 1.50 m in Paris.
import assert from 'node:assert/strict'
import {brushes} from '../../tools/jump/rails'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
const run=ridden({rider:'near',seed:1,site:5,tall:150,most:14000}),all=brushes(run,await skeleton(run))
const clean=all.filter(b=>!b.said),hit=all.filter(b=>b.said)
console.log(`${clean.length} jumps without a touch, the nearest leg ${(100*Math.min(...clean.map(b=>b.gap))).toFixed(1)} cm from the rail. ${hit.length} with one, the lightest ${(100*Math.max(...hit.map(b=>b.gap))).toFixed(1)} cm into it`)
assert(clean.length>5&&hit.length>2)
for(const b of clean)assert(b.gap>-.065,`fence ${b.fence} is clear, but the ${b.where} is cut`)
for(const b of hit)assert(b.gap<0,`fence ${b.fence} was touched, but no leg reaches it`)

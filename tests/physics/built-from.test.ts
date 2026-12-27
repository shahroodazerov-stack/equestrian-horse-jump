// Each engine in public/ was compiled from the sources that lie beside it, also after a merge.
import assert from 'node:assert/strict'
import {sourcesOf,stale} from '../../tools/built.mjs'
assert.deepEqual(stale(),[])
// What the engines include is found all the way down.
for(const file of ['sim/tuning.h','sim/world/horse.h','sim/world/fence.h'])assert.ok(sourcesOf('sim/ride34.cpp').has(file),file)
console.log('Every engine is built from the sources beside it')

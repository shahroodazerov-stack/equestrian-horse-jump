// Each engine in public/ was compiled from the sources that lie beside it, also after a merge.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {doors,sourcesOf,stale} from '../../tools/built.mjs'
assert.deepEqual(stale(),[])
// What the engines include is found all the way down.
for(const file of ['sim/tuning.h','sim/world/horse.h','sim/world/fence.h'])assert.ok(sourcesOf('sim/ride36.cpp').has(file),file)
// The engine that is linked into the riding counts too, every file of it.
const script=readFileSync('tools/compile-doors.sh','utf8'),linked=[...script.matchAll(/\$from\/(core\/src\/\w+\.cpp)/g)].map(m=>'engine/'+m[1]).concat(script.match(/for f in ([\w ]+);do/)![1].split(' ').map(f=>`engine/physics/src/${f}.cpp`))
assert.deepEqual([...doors].sort(),['sim/world/doors.cpp',...linked].sort())
assert.ok(sourcesOf('sim/world/doors.cpp').has('engine/physics/fence/course.h'))
console.log('Every engine is built from the sources beside it')

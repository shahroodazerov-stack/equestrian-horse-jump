// The houses and the carver share one shader and tell their materials apart by a number. When the great house took 20 for
// its limestone and 21 for its windows, every carved fox, stag and squirrel in the country was laid in courses of stone.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../../web/country-fence'
import {L} from '../../web/wild-houses'
import {crafted,H} from '../../web/nature/crafted'
import * as T from 'three'

const mine=new Map(Object.entries(H).map(([n,v])=>[v as number,n])),houses=Object.entries(L)
for(const [n,v] of houses)assert.ok(!mine.has(v),`${n} of the houses has the number of the carver's ${mine.get(v)}: ${v}`)
assert.equal(new Set(houses.map(([,v])=>v)).size,houses.length,'two materials of the houses share a number')
// And no branch of the shader takes one of them before the carver is asked.
for(const [,n] of readFileSync('web/wild-houses.ts','utf8').matchAll(/\bl==(\d+)\b/g))assert.ok(!mine.has(+n),`web/wild-houses.ts answers for ${n}, which is ${mine.get(+n)} in web/nature/crafted.ts`)
const [,stone,glass]=readFileSync('web/great-house.ts','utf8').match(/const ashlar=(\d+),leaded=(\d+)/)!;assert.deepEqual([+stone,+glass],[L.ashlar,L.leaded],'web/great-house.ts builds with other numbers than the houses')
// The marks of the gouge hang on two lines of the shader of the houses. When those lines are not there nothing complains, and
// from the first day on every figure stood there as smooth as soap.
const m=crafted(.25),shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};m.onBeforeCompile(shader as never,undefined as never)
assert.deepEqual(m.userData.missing??[],[],'lines of the shader that the carver builds on and that are gone');assert.ok(shader.fragmentShader.includes('cutAt(solid_+dFdx(solid_))'),'the relief of the gouge is in the shader')
console.log(`carved wood: ${houses.length} materials of the houses and ${mine.size} of the carver, none of them twice`)

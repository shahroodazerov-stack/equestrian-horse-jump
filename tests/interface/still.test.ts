// The page tests run without the 3D picture, and tests/still-view.ts stands in for it. What the game asks
// of the picture has to be there as well, or every page of the test stops with "is not a function".
import {strict as assert} from 'node:assert'
import {readdirSync,readFileSync} from 'node:fs'
const own=readFileSync('tests/still-view.ts','utf8'),asked=new Map<string,string>()
for(const f of readdirSync('web',{recursive:true}).map(String).filter(f=>f.endsWith('.ts')))for(const [,name] of readFileSync('web/'+f,'utf8').matchAll(/\bapp\.view\.(\w+)/g))asked.set(name,f)
const missing=[...asked].filter(([name])=>!new RegExp(`[ ,{]${name}(?:[:,(]|$)`,'m').test(own))
assert.ok(asked.size>15);assert.deepEqual(missing,[],'tests/still-view.ts does not know '+missing.map(([a,f])=>`${a} (web/${f})`).join(', '))
console.log(`The stand-in for the picture knows all ${asked.size} things that the game asks of it`)

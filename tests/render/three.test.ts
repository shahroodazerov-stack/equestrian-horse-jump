// The lines of three.js that tools/three/patch.ts replaces are all there, and nothing else is touched.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {faster} from '../../tools/three/patch'
const text=readFileSync('node_modules/three/build/three.module.js','utf8'),out=faster(text)
const before=text.split('\n'),after=new Set(out.split('\n')),lost=before.filter(l=>l.trim()&&!after.has(l))
assert(lost.length<25,`${lost.length} lines of three.js are gone`)
assert.throws(()=>faster(out),/three\.js has changed/,'a second time it is another text')
assert.throws(()=>faster(text.replace('let rangeFactor = 1;','let rangeFactor = 2;')),/rangeFactor|let index/)
// It still is a module that starts, with everything that it gave before.
const at=mkdtempSync(join(tmpdir(),'three-'))
try{
 writeFileSync(join(at,'package.json'),'{"type":"module"}');writeFileSync(join(at,'three.core.js'),readFileSync('node_modules/three/build/three.core.js'));writeFileSync(join(at,'three.module.js'),out)
 const mine=await import(pathToFileURL(join(at,'three.module.js')).href),own=await import('three')
 assert.deepEqual(Object.keys(mine).sort(),Object.keys(own).sort())
}finally{rmSync(at,{recursive:true})}
console.log(`three.js: ${before.length} lines, ${lost.length} replaced`)

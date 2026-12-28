// A material that borrows the shader of another has to take it as the workshop made it. Asked for only while it compiles, the other
// may carry the shade of the place by then (web/daylight.ts, for computers without a card), and the borrower would get it twice:
// a shader that does not compile, and with it everything drawn after it.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
let found=0
for(const f of readdirSync('web',{recursive:true}) as string[]){
 if(!f.endsWith('.ts'))continue
 for(const line of readFileSync('web/'+f,'utf8').split('\n'))if(/onBeforeCompile=\([^)]*\)=>\{\w+\.onBeforeCompile\(/.test(line)){found++;console.error(f+': takes the shader of another only while it compiles')}
}
assert.equal(found,0)

// The yard changes the shader of the coat and of the hair for its own scenes, by looking for a line of it: a foal that grows up,
// a wet coat where he lay. replace() says nothing when the line has changed, and then the horse of that scene is not drawn at all.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=(f:string)=>readFileSync(f,'utf8'),coat=read('web/hide.ts')+read('web/hair.ts')+read('web/horse/face-skin.ts')
let count=0
for(const file of ['web/yard/barn/ages.ts','web/yard/homecoming/lying-coat.ts'])for(const [,line] of read(file).matchAll(/\.replace\('([^'\n]{12,})'/g)){
 if(/^(#include|void main|vec3 total)/.test(line))continue
 assert(coat.includes(line),`${file} looks for a line that the coat no longer has: ${line}`);count++
}
assert(count>=4,'the lines are written in another way now, and this test finds none');console.log(`${count} lines of the coat that the yard asks for are there`)

// Half of the horses are mares. A line of the stable that is the same for every horse
// does not say he. Whoever is in foal is a she. A sire is always a he, so the stud book may say so.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
const at=new URL('../../content/yard/',import.meta.url),found:string[]=[];let lines=0
for(const file of readdirSync(at).filter(f=>f.endsWith('.ts')&&!['studbook.ts','board.ts'].includes(f)))
 for(const [,text] of readFileSync(new URL(file,at),'utf8').matchAll(/tr`([^`]*)`/g)){lines++;if(/\b(he|him|his)\b/i.test(text))found.push(file+': '+text)}
assert.ok(lines>100);assert.deepEqual(found,[])
console.log(`${lines} lines of the stable fit a mare as well`)

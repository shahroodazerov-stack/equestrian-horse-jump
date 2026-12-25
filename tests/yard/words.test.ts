// The coat of a horse is one long shader that eight files write on. When a function of one has the name of
// a variable of another, the graphics card refuses the whole of it and the horse is gone, twice so far:
// under the clippers and in the first snow. tools/yard/scenes.mjs sees that, but it needs minutes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

const own=['web/horse/short-hair.ts','web/hide.ts'],more=['barn/shear','barn/coat','barn/contact','barn/leader','barn/seasons','homecoming/lying-coat','pages/flank'].map(f=>`web/yard/${f}.ts`)
const bare=(f:string)=>readFileSync(f,'utf8').replace(/^\s*\/\/.*$/gm,'').replace(/\s\/\/ .*$/gm,'')
const made=(s:string)=>new Set([...s.matchAll(/\b(?:float|void|bool|int|vec[234]|mat[234]) (\w+)\((?=(?:(?:in|out|inout|const) )?(?:float|bool|int|vec[234]|mat[234]|sampler2D)\b|\)\s*\{)/g)].map(m=>m[1]))
// What a file declares for the whole shader: the texts with a uniform in them, without what stands in braces.
const global=(s:string)=>[...s.matchAll(/[`'"]([^`]*?\b(?:uniform|varying) [^`]*?)[`']/g)].map(m=>{let t=m[1].replace(/\$\{[^}]*\}/g,''),was='';while(t!==was){was=t;t=t.replace(/\{[^{}]*\}/g,' ')}return t}).join('\n')
test('No word that the yard declares is the name of a function in the coat',()=>{
 const names=own.flatMap(f=>[...made(bare(f))]);assert.ok(names.length>12,`only ${names.length} functions found`)
 let words=0
 for(const f of more){const s=global(bare(f));words+=s.length;for(const n of names)assert.ok(!new RegExp(`\\b${n}\\b(?!\\()`).test(s),`${f} declares ${n}, and that is a function of the coat`)}
 assert.ok(words>1500,`only ${words} letters read`)
})

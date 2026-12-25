// The coat of a horse is one long shader that eight files write on. When a function of one has the name of
// a variable of another, the graphics card refuses the whole of it and the horse is gone, twice so far:
// under the clippers and in the first snow. tools/yard/scenes.mjs sees that, but it needs minutes.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from 'three'

const own=['web/horse/short-hair.ts','web/hide.ts'],more=['barn/shear','barn/coat','barn/contact','barn/seasons','homecoming/lying-coat','homecoming/moonlit','pages/flank'].map(f=>`web/yard/${f}.ts`)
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
// A piece that is exchanged has to be there, or what was to come in its place is missing. So the horse was gone
// on the page of his years, after somebody had put one more word into the line that was looked for.
test('Every piece of the coat that the yard exchanges is in it',()=>{
 const coat=[...own,'web/horse/coat-fur.ts','web/horse/hair.ts','web/hair.ts','web/mane.ts','web/yard/loose.ts'].filter(f=>existsSync(f)).map(f=>readFileSync(f,'utf8')).join('\n')+JSON.stringify(T.ShaderChunk).replaceAll('\\n','\n').replaceAll('\\t','\t')+T.ShaderLib.physical.vertexShader+T.ShaderLib.physical.fragmentShader
 let pieces=0
 for(const f of [...more,'web/yard/barn/ages.ts'])for(const [,piece] of bare(f).matchAll(/\.replace\('((?:[^'\\]|\\.)+)',/g)){pieces++;assert.ok(coat.includes(piece),`${f} looks for "${piece}"`)}
 assert.ok(pieces>12,`only ${pieces} pieces found`)
})
// The ring at home borrows the wood behind the field and writes more on it. A name that both use for
// something of their own is a sky without a wood, on the first page of the game.
test('The yard at home and the field do not name two things alike on the wood',()=>{
 const said=(s:string)=>new Set([...s.matchAll(/\b(?:float|vec[234]) (\w+)=/g)].map(m=>m[1]))
 const home=bare('web/home/land.ts'),from=home.indexOf('behind.fragmentShader.replace('),added=home.slice(from,home.indexOf('`)',from)),field=said(bare('web/yard/barn/meadow-set.ts')),both=[...said(added)].filter(n=>field.has(n))
 assert.ok(from>0&&said(added).size>1,'nothing is added any more');assert.deepEqual(both,[])
})

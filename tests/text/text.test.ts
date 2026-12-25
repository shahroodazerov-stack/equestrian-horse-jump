// The texts of the game and the tables of other languages.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {counted,language,languages,say,tr} from '../../content/text'
import {keysOf} from '../../tools/text.mjs'
assert.equal(language,'en')
const n=3,all='<b>4</b>'
assert.equal(tr`Round ${n} of ${all}`,'Round 3 of <b>4</b>');assert.equal(tr`Back`,'Back');assert.equal(say('Dark bay'),'Dark bay')
assert.equal(tr`${1}${2}`,'12');assert.equal(tr`${'{1}'} and ${'b'}`,'{1} and b')
assert.deepEqual([counted(1,'round'),counted(2,'round'),counted(0,'box','boxes'),counted(2,'round',undefined,'Two')],['1 round','2 rounds','0 boxes','Two rounds'])
// What the reader of the code finds. A table may not name a hole that the sentence has not.
assert.deepEqual([...keysOf("const a=tr`One ${b?tr`or two`:''} left`;counted(n,'horse');say('Bay')").keys()].sort(),['Bay','One {0} left','or two','{0} horse','{0} horses'].sort())
const holes=(s:string)=>[...new Set(s.match(/\{\w+\}/g)??[])].sort().join()
for(const file of readdirSync('content/text').filter(f=>f!=='index.ts'&&f.endsWith('.ts'))){
 const table=(await import('../../content/text/'+file)).default as Record<string,string>
 assert(languages.some(l=>l.code===file.slice(0,-3)),file+' is not in the list of languages')
 // An English sentence of the dressage names the first key of an aid. Another language names the aid.
 const named=/\b(?:Hold|with|press) (?:V|Z|E|X|Space|Shift)\b/,aids=/\{(?:latR|latL|long|lead|jump|collect)\}/g
 for(const [key,own] of Object.entries(table))assert.equal(holes(named.test(key)?own.replace(aids,''):own),holes(key),file+': '+key)
}
// Sentences are whole. A key of one letter or a lost bracket is a slip.
let count=0
for(const file of readdirSync('web',{recursive:true}).map(f=>'web/'+f).filter(f=>f.endsWith('.ts')))for(const key of keysOf(readFileSync(file,'utf8'),file).keys()){
 count++;assert(!/<\w+[^>]*$|^[^<]*>\s/.test(key)&&key.trim()===key,file+': '+JSON.stringify(key))
}
assert(count>1000)
console.log('Texts:',count,'in the code of the interface, languages',languages.map(l=>l.name).join(', '))

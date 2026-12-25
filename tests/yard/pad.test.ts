// The big button of a controller leads the horse in the scenes of the yard and leaves none of them.
// A page takes it by the name that the controls give it. For a while seven pages asked for a name
// that nobody gave, and whoever pressed the button was sent back to the page before.
// The stable itself (yard.ts) names what it lets through while one works, and this is not among it.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const said=readFileSync('web/controls.ts','utf8'),big=said.match(/new Map<number,string>\(\[\[0,'([^']+)'\]/)?.[1]
assert(big,'The name of the big button is not where it was in web/controls.ts')
const dir='web/yard/pages/',pages=readdirSync(dir).filter(f=>f.endsWith('.ts')).map(f=>[f,readFileSync(dir+f,'utf8')] as const),takes=pages.filter(([f,s])=>/input\.action=a=>/.test(s)&&/handOf\(canvas/.test(s)&&f!=='yard.ts')
assert(takes.length>=5,`Only ${takes.length} scenes take the button`)
for(const [f,s] of takes)assert(s.includes(`a==='${big}'`),`${f} lets the big button of a pad go through to the way back`)
console.log(`${takes.length} scenes keep the big button: ${takes.map(q=>q[0]).join(', ')}`)

// The texts that a language needs, for a translator.
//   node tools/text.mjs              all of them, as a table to fill in
//   node tools/text.mjs de           those that content/text/de.ts lacks
// It reads tr``, counted() and say('…') from the code. Names and descriptions
// that come from content/ are listed from the fields of `data`.
import ts from 'typescript'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function keysOf(source,file='a.ts'){
 const keys=new Map(),add=k=>{if(k&&/\p{L}/u.test(k))keys.set(k,file)}
 const read=n=>{
  if(ts.isTaggedTemplateExpression(n)&&n.tag.getText()==='tr'){const t=n.template;add(ts.isTemplateExpression(t)?t.head.text+t.templateSpans.map((s,i)=>`{${i}}`+s.literal.text).join(''):t.text)}
  if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)){
   const [a,b,c]=n.arguments,name=n.expression.text
   if(name==='say'&&a&&ts.isStringLiteralLike(a))add(a.text)
   // many and count of the career stand on counted.
   if(['counted','many','count'].includes(name)&&b&&ts.isStringLiteralLike(b)){add('{0} '+b.text);add('{0} '+(c&&ts.isStringLiteralLike(c)?c.text:b.text+'s'))}
  }
  ts.forEachChild(n,read)
 }
 read(ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true));return keys
}
const all=(dir)=>readdirSync(dir,{recursive:true}).map(f=>dir+'/'+f).filter(f=>f.endsWith('.ts')&&!f.startsWith('content/text/'))
// Fields of the data in content/ that a page shows with say().
const data=/^(question|description|about|label|cue|group|country|title|desc|note|name|reason|why|does|line)$/
function dataOf(source,file){
 const keys=new Map(),add=n=>{if(ts.isStringLiteralLike(n)&&/\p{L}{2}/u.test(n.text))keys.set(n.text,file);else if(ts.isArrayLiteralExpression(n))n.elements.forEach(add)}
 const read=n=>{if(ts.isPropertyAssignment(n)&&data.test(n.name.getText()))add(n.initializer);ts.forEachChild(n,read)}
 read(ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true));return keys
}
// Files that are sentences from one end to the other: the figures of the dressage tests, the kinds
// of classes, the championships. Names of one word are names.
const whole=['content/courses.ts','content/tests.ts','content/horses.ts','content/circuit.ts','content/yard/work.ts','web/competition.ts','web/contest.ts','web/interface/verdict.ts']
function sentences(source,file){
 const keys=new Map(),read=n=>{if(ts.isImportDeclaration(n))return;if(ts.isStringLiteralLike(n)&&/^\p{Lu}.*\p{L}{2}.* /u.test(n.text)&&!/https?:|, 20\d\d|summary only|^Invalid | class here$| $/.test(n.text))keys.set(n.text,file);ts.forEachChild(n,read)}
 read(ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true));return keys
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const code=process.argv[2],file=`content/text/${code}.ts`,has=code&&existsSync(file)?readFileSync(file,'utf8'):''
 const keys=new Map([...all('content')].flatMap(f=>[...dataOf(readFileSync(f,'utf8'),f)]))
 for(const f of whole)for(const [k] of sentences(readFileSync(f,'utf8'),f))keys.set(k,f)
 for(const f of [...all('content'),...all('web')])for(const [k] of keysOf(readFileSync(f,'utf8'),f))keys.set(k,f)
 const left=[...keys].filter(([k])=>!has.includes(JSON.stringify(k)+':'))
 let from=''
 for(const [k,f] of left.sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0)){if(f!==from)console.log(' // '+(from=f));console.log(' '+JSON.stringify(k)+': "",')}
 console.error(left.length+' texts')
}

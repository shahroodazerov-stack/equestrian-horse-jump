// What must not come back. The rules stand in interface/look.md: a dark page with
// the arena behind it, straight plates, a white cursor, one typeface in two widths,
// and the words of a show office. This file reads every style sheet and every text of the game and
// fails on what a machine likes to add: glow, glass, corners, capitals, and
// sentences that want to be quoted.
//   npx tsx tests/interface/look.test.ts          the test
//   LIST=1 npx tsx tests/interface/look.test.ts   with every text that waits
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import ts from 'typescript'
import {keysOf} from '../../tools/text.mjs'
const files=(dir:string,end:string)=>(readdirSync(dir,{recursive:true}) as string[]).map(f=>dir+'/'+f).filter(f=>f.endsWith(end)).sort()
const wrong:string[]=[]

// --- The picture. Every rule of a sheet, without its comments. ---
const rules:[name:string,bad:RegExp][]=[
 ['a gradient',/gradient\(/],
 ['a shadow',/(?:text|box)-shadow:(?!none)|drop-shadow/],
 ['a blur',/blur\(|backdrop-filter/],
 ['a round corner',/border(?:-[a-z]+)*-radius:(?!0\b)/],
 ['a turned surface',/(?<!hue-)rotate[XYZ3d]*\(|(?<!-)\brotate:|skew|perspective:(?!none)/],
 ['capitals by style',/text-transform:(?!none)|font-variant(?:-caps)?:[^;]*small-caps/],
 ['italics',/font-style:italic|font:italic/],
 ['letters pulled apart',/letter-spacing:(?!0\b|normal|-)/],
 ['a picture under the page',/background(?:-image)?:[^;]*url\((?!"?data:)/]
]
// The few that have a reason. `sheet`, a piece of the rule, and why.
const allowed:[sheet:string,piece:string,why:string][]=[
 ['web/yard/pages/field.css','url(/stable/field.webp)','The photograph of the field, on which the horses stand'],
 ['web/yard/pages/years.css','url(/stable/field.webp)','The same photograph, on which one horse grows up'],
 ['web/interface/barn-front.css','url(/','The barn as a still, until the living one is drawn'],
 ['web/style.css','url(/home-','The same still on the first page'],
 ['web/interface/stage.css','linear-gradient(','The one shade between picture and letters. It is made here for all pages and nowhere else'],
 ['web/interface/stage.css','text-transform:uppercase','The name of a page and what one can choose stand in wide capitals'],
 ['web/interface/leaf.css','mask:linear-gradient(','A list that goes on below its window fades there instead of being cut through a word. It colours nothing'],
 ['web/interface/before.css','linear-gradient(','Before a ride the letters stand on the living arena, on its upper and lower edge: the shade of the stage comes from the side'],
 ['web/interface/front.css','text-transform:uppercase','The choices of the main menu'],
 ['web/interface/before.css','text-transform:uppercase','The place, and the choice that begins the ride'],
 ['web/interface/after.css','text-transform:uppercase','The place, and the names of the two blocks of a result'],
 ['web/interface/place.css','text-transform:uppercase','The names of the places and the classes are what one chooses here'],
 ['web/interface/season.css','text-transform:uppercase','The pages of the career, its places and its classes are what one chooses there'],
 ['web/interface/setup.css','text-transform:uppercase','The groups of the settings are chosen like the lines of a menu'],
 ['web/interface/aids-page.css','text-transform:uppercase','The switches and the sets of the assists are chosen here'],
 ['web/interface/duel-page.css','text-transform:uppercase','Two riders: their names as on the scoreboard, their horses and helps are chosen here'],
 ['web/interface/strap.css','text-transform:uppercase','The word for reins and seat, a title like the kind of the next fence'],
 ['web/interface/next-up.css','text-transform:uppercase','What the next fence is: the title of its plate'],
 ['web/interface/at-fence.css','text-transform:uppercase','The title of the standings at a fence'],
 ['web/interface/card.css','text-transform:uppercase','The name of a lesson on its card'],
 ['web/interface/look.css','text-transform:uppercase','The mark, which the loading page and the main menu share'],
 ['web/show/replay/replay.css','skewX(','The two bars that close over the picture before a replay and a prize-giving'],
 ['web/interface/look.css','border-radius:.3em','The caps of the keys, as they lie on the desk'],
 ['web/style.css','url(/film/','The first picture of the film: the game opens on it']
]
// What a sheet still has wrong, while somebody is at work on it. It may only fall.
const open:Record<string,number>={}
// Colours: the dark of the page, white and grey, red for a fault or the slower time, green
// for clear or the faster one, the colour of the rider, and what the sport has: the line
// that was ridden, slow and fast.
const table=new Set(['0a0c12','090b12','8b92a0','ffffff','000000','b9bdc2','54595f','d61f2c','0a874a','2f6bff','2f7fb8','1f6396','d96a14','b04f05'])
const own:Record<string,[colours:string[],why:string]>={
 'web/speed/speed.css':[['0b1118'],'The plate of the measuring tool, not part of the game'],
 'web/yard/pages/field.css':[['57683c'],'The grass behind the photograph of the field, until it is there'],
 'web/yard/pages/years.css':[['57683c'],'The same grass behind the same photograph'],
 'web/interface/report.css':[['2b6d9c'],'Water on the course plan']
}
const full=(c:string)=>{const h=c.slice(1).toLowerCase();return (h.length<5?[...h].map(q=>q+q).join(''):h).slice(0,6)}
const faces=/Saira|Arial|sans-serif|inherit|Barlow/
for(const f of files('web','.css')){
 const css=readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')),line=(at:number)=>css.slice(0,at).split('\n').length
 for(const m of css.matchAll(/[^{};]+/g)){
  const rule=m[0].trim();if(!rule)continue
  for(const [name,bad] of rules)if(bad.test(rule)&&!allowed.some(([sheet,piece])=>sheet===f&&rule.includes(piece)))wrong.push(`${f}:${line(m.index)} ${name}: ${rule.slice(0,90)}`)
  if(/^font(-family)?:/.test(rule)&&/['"]|serif|mono/.test(rule)&&!faces.test(rule)||/Georgia|Times|Besley|(?<!sans-)serif|--serif|monospace/.test(rule))wrong.push(`${f}:${line(m.index)} another typeface: ${rule.slice(0,90)}`)
 }
 // Also those written into a small drawing, %23 for #.
 for(const m of css.matchAll(/:[^{}]*?(?:#|%23)[0-9a-fA-F]{3,8}\b/g))for(const c of m[0].replace(/%23/g,'#').match(/#[0-9a-fA-F]{3,8}\b/g)!)
  if(!table.has(full(c))&&!own[f]?.[0].includes(full(c)))wrong.push(`${f}:${line(m.index)} a colour that is not in the table: ${c}`)
}
for(const [f,[colours]] of Object.entries(own)){const css=readFileSync(f,'utf8');for(const c of colours)assert.ok([...css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].some(m=>full(m[0])===c),`${f} no longer needs ${c}: take it out of the table`)}

// --- The words. ---
const data=/^(question|description|about|label|cue|group|country|title|desc|note|name|reason|why|does|says)$/
function textsOf(f:string):string[]{
 const source=readFileSync(f,'utf8'),all=new Set<string>(keysOf(source,f).keys())
 if(f.startsWith('content/')){
  const add=(n:ts.Node)=>{if(ts.isStringLiteralLike(n)&&/\p{L}{2}/u.test(n.text))all.add(n.text);else if(ts.isArrayLiteralExpression(n))n.elements.forEach(add)}
  const read=(n:ts.Node)=>{if(ts.isPropertyAssignment(n)&&data.test(n.name.getText()))add(n.initializer);ts.forEachChild(n,read)}
  read(ts.createSourceFile(f,source,ts.ScriptTarget.Latest,true))
 }
 // Commentators, stories and the yard keep their sentences in plain lists.
 if(/^(?:web\/show\/lines|content\/(?:story|yard|show|season|strength|people)|web\/(?:sound|yard|career))/.test(f)){
  const plain=(n:ts.Node)=>{
   if(ts.isImportDeclaration(n)||ts.isTaggedTemplateExpression(n))return
   if(ts.isStringLiteralLike(n)&&/\p{Ll} \p{L}+ \p{L}/u.test(n.text)&&/[.?!]$/.test(n.text))all.add(n.text)
   ts.forEachChild(n,plain)
  }
  plain(ts.createSourceFile(f,source,ts.ScriptTarget.Latest,true))
 }
 return [...all]
}
export const habits:[name:string,bad:RegExp][]=[
 ['a dash inside a sentence',/\p{L}\s*[—–]\s*\p{L}|\s–\s/u],
 ['dots that wait',/…|\.\.\./],
 ['an exclamation',/!/],
 ['not this but that',/\bnot (?:just|only|merely|about)\b|\bnot \w+(?: \w+){0,4}, but\b|\bless (?:a|an) .* than\b/i],
 ['nothing else, all yours',/\bnothing (?:else|more)\b|\b(?:all|is) yours\b|\bup to you\b|\bin your hands\b/i],
 ['a word of the machine',/\b(?:simply|truly|whispers?|danc(?:e|es|ing)|stor(?:y|ies)|journey|magic|heartbeat|soul|timeless|elegan\w*|breathtaking|unforgettable|embrace|unleash|elevate|immers\w*|seamless\w*|master(?:y|piece)|legend(?:ary)?|destiny|dreams?|glory|awaits?|craft(?:ed)?|testament|tapestry|symphony)\b/i],
 ['every, as praise',/\bevery (?:stride|fence|jump|moment|detail|breath|step|single)\b/i],
 ['praise',/\b(?:well done|great|amazing|awesome|perfect(?:ly)?|excellent|wonderful|fantastic|brilliant|beautiful(?:ly)?|congratulations|good job|nice)\b/i],
 ['comfort',/\bdon[’']t worry\b|\bno rush\b|\btake your time\b|\bas often as you like\b|\bno second chance\b|\bas you like\b/i],
 ['a question to the player',/\b(?:are you ready|ready to|do you|can you|will you|want to|shall we)\b[^?]*\?/i],
 ['you will learn',/\byou(?:[’']ll| will)? (?:learn|discover|feel|sense|find out)\b/i],
 ['an achievement',/\bachievements?\b|\bunlock(?:ed|s)?\b|\bcongrat/i]
]
// What stands and may stay, each with its reason.
const spoken:[file:RegExp,text:string,why:string][]=[
 [/^content\/grounds/,'The Great Stables','The house in Chantilly has this name']
]
// The words of other departments are rewritten there. Here stands how many texts
// of theirs still have one of these habits. A number may fall, never rise: who
// repairs some writes the smaller number.
const waiting:Record<string,number>={
 'content/story':1,'web/career':0,'content/yard':0,'web/yard':0,'web/show':16,'content/show':0,'web/sound':0,'content':0,'web':0
}
const ours=(f:string)=>/^web\/(?:interface|app|light|ride)\//.test(f)||/^web\/show\/replay\//.test(f)||/^web\/(?:options|score|awards|tackroom|controls|coach|ui|photo|planner|glyph)\.ts$/.test(f)||/^content\/(?:lessons|circuit|cross\w*|horses|field|courses|country|grounds|masters|challenge|tour|world|classes|today)\.ts$/.test(f)
const placeOf=(f:string)=>/^web\/career/.test(f)?'web/career':/^content\/(?:season|people|strength)/.test(f)?'content/story':Object.keys(waiting).find(k=>k.includes('/')&&f.startsWith(k+'/'))??f.split('/')[0]
const found:Record<string,string[]>=Object.fromEntries(Object.keys(waiting).map(k=>[k,[]]));let count=0
for(const f of [...files('content','.ts'),...files('web','.ts')]){
 if(f.startsWith('content/text/'))continue
 for(const t of textsOf(f)){
  count++;const bad=habits.find(([,q])=>q.test(t.replace(/<[^>]+>/g,' ')));if(!bad)continue
  if(ours(f)){if(!spoken.some(([file,text])=>file.test(f)&&text===t))wrong.push(`${f} ${bad[0]}: ${t}`)}
  else found[placeOf(f)].push(`${f} ${bad[0]}: ${t}`)
 }
}
if(process.env.LIST)for(const [k,list] of Object.entries(found))console.log(`\n${k}: ${list.length}\n `+list.join('\n '))
for(const [f,n] of Object.entries(open)){
 const own=wrong.filter(q=>q.startsWith(f+':'));assert.ok(own.length<=n,`${f} may have ${n}:\n`+own.join('\n'))
 if(own.length<n)console.log(`${f}: ${own.length} now, write that instead of ${n}`)
 for(const q of own)wrong.splice(wrong.indexOf(q),1)
}
assert.deepEqual(wrong,[],'\n'+wrong.join('\n')+'\n')
for(const [k,list] of Object.entries(found)){
 assert.ok(list.length<=waiting[k],`${k} has ${list.length} texts with these habits, ${waiting[k]} are allowed:\n `+list.slice(-12).join('\n '))
 if(list.length<waiting[k])console.log(`${k}: ${list.length} now, write that instead of ${waiting[k]}`)
}
console.log(`${files('web','.css').length} sheets and ${count} texts. Waiting elsewhere: `+Object.entries(found).map(([k,l])=>k+' '+l.length).join(', '))

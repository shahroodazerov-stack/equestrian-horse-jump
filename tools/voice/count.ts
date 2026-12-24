// How many lines there are and what stands in their slots: a line without a slot
// is one recording, one with a number a handful, one with a name as many as
// there are names.   npx --no-install tsx tools/voice/count.ts [--slots]
import {en} from '../../web/show/lines/en'
const NAME=new Set(['horse','last','rider','leader','leaderF','leadHorse','prev','ahead','behind','country','lastCity','city','venue','cls','firstName','name','since','pair'])
const PRONOUN=new Set(['she','her','hers','herself','he','him','his','himself','s','es','is','was','has','does',"she's","she'd","she'll","she'has","he's","he'd","he'll","isn't","wasn't","doesn't","hasn't"])
const slots=new Map<string,number>(),sum={bare:[0,0],pronoun:[0,0],number:[0,0],name:[0,0]} as Record<string,number[]>,voice={caller:0,expert:0}
for(const l of en.lines){
 const names=new Set([...l.text.matchAll(/\{([^}:]+)(?::(\w+))?\}/g)].map(m=>m[1][0].toLowerCase()+m[1].slice(1)))
 for(const n of names)slots.set(n,(slots.get(n)??0)+1)
 const list=[...names],k=!list.length?'bare':list.some(n=>NAME.has(n))?'name':list.every(n=>PRONOUN.has(n))?'pronoun':'number'
 sum[k][0]++;sum[k][1]+=l.text.split(/\s+/).filter(w=>w!=='|').length;voice[l.voice]++
}
console.log(en.lines.length,'lines, begun by',voice)
for(const [k,[n,w]] of Object.entries(sum))console.log(k.padEnd(8),n,'lines',w,'words')
if(process.argv.includes('--slots'))console.log([...slots].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', '))

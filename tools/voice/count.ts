// How many lines there are and what stands in their slots: a line without a slot
// is one recording, one with a number a handful, one with a name as many as
// there are names.   npx --no-install tsx tools/voice/count.ts
import {en} from '../../web/show/lines/en'
const slots=new Map<string,number>(),kind={bare:0,number:0,name:0},parts={caller:0,expert:0};let words=0
const people=new Set(['rider','last','first','horse','name','leader','by','him','her','she','he','his','hers','herself','himself','s'])
for(const l of en.lines){
 const names=[...l.text.matchAll(/\{([^}:]+)(?::(\w+))?\}/g)].map(m=>m[1][0].toLowerCase()+m[1].slice(1))
 for(const n of new Set(names))slots.set(n,(slots.get(n)??0)+1)
 words+=l.text.split(/\s+/).length;parts[l.voice]++
}
console.log(en.lines.length,'lines,',parts,words,'words');console.log([...slots].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', '))

// Prints every sentence the yard can say, longest first, and marks what gives a
// machine away: comparisons, riddles, answers to itself, moods, people who are
// called nobody. A mark is a question to the reader and no verdict.
//   node tools/yard/words.mjs [part of a file name] [marked]
import {readFileSync,readdirSync} from 'node:fs'
const [which='',only='']=process.argv.slice(2),files=['content/yard','web/yard','web/yard/pages','web/yard/barn'].flatMap(d=>readdirSync(d).filter(f=>f.endsWith('.ts')).map(f=>d+'/'+f)).concat('web/tackroom.ts','web/app/pages/stable.ts').filter(f=>f.includes(which))
const marks=[/\bnobody|somebody|anybody|everybody\b/i,/\b(as if|like an?|as though)\b/i,/\bnot (an?|the|for|because)\b.*\bbut\b/i,/\.\s(And|But|Then|Now|Still|There|Never|Not)\b/,/^(And|But|There|Now)\b/,/\b(never|every|always|simply|truly|quite|perhaps)\b/i,/\b(heart|soul|love|dream|journey|story|moment|whisper|dance|forget|forgotten|remember|promise|secret|world)\w*\b/i,/\?$/,/[…—]/,/\b(that is all|that was all|is enough|good enough|goes on|by itself)\b/i,/\b(thinks|knows|wonders|decides|hopes|agrees|admits|understood|would like|would rather)\b/i]
let all=0,words=0,marked=0,long=0;const rows=[]
for(const f of files){const text=readFileSync(f,'utf8');for(const m of text.matchAll(/\b(?:tr|counted)(?:\([^`]{0,40})?`((?:[^`\\]|\\.)*)`|'([A-Z][^'\n]*(?: [^'\n]*){3,})'/g)){const t=m[1]??m[2];if(!t||/^(import|http)/.test(t))continue;const n=t.replace(/\$\{[^}]*\}/g,'X').split(/\s+/).length,k=marks.filter(r=>r.test(t)).length;all++;words+=n;if(k)marked++;if(n>12)long++;if(!only||k)rows.push([n,k,f.replace(/^(content|web)\/yard\//,'$1:'),t])}}
for(const [n,k,f,t] of rows.sort((a,b)=>b[1]-a[1]||b[0]-a[0]))console.log(String(n).padStart(3),'!'.repeat(k).padEnd(4),f+':',t)
console.log(`${all} texts, ${words} words, ${marked} marked, ${long} longer than 12 words`)

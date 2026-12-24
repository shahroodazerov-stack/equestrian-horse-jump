// Whether the people still talk like people. Every English word of the career is
// read, and what gives a machine away is counted: the wise ending, the pair that
// answers itself, the list of three, the horse that is a wit. A few of each are
// normal, everybody says "as if" now and then. So each has a ceiling. It may be
// lowered when texts get better and is never raised for a new text.
//   npx tsx tests/career/plain.test.ts -v     shows every line that was counted
import {strict as ok} from 'node:assert'
import {readdirSync} from 'node:fs'

type Text={at:string,text:string}
const files=readdirSync('content/story/en').filter(f=>f.endsWith('.ts')&&!['words.ts','index.ts'].includes(f)),all:Text[]=[]
function walk(x:unknown,at:string){
 if(typeof x==='string'){if(/\s/.test(x))all.push({at,text:x});return}
 if(x&&typeof x==='object')for(const [k,v] of Object.entries(x))walk(v,Array.isArray(x)?at+'/'+k:at+' '+k)
}
for(const f of files)walk({...await import('../../content/story/en/'+f)},f.replace('.ts',''))
ok.ok(all.length>600,'Not all texts were read: '+all.length)

const sentences=(t:string)=>t.split(/(?<=[.?])\s+/).filter(Boolean),words=(t:string)=>t.split(/\s+/).filter(Boolean).length
// The stable book and the cards are notes. There a short last word is the form and no effect.
const notes=/^(notebook|spine|year|day|between (score|last|close))/
const spoken=(q:Text)=>!notes.test(q.at)
const tells:Record<string,[most:number,(q:Text)=>boolean]>={
 'a pair that answers itself':[0,q=>/\b(isn’t|wasn’t|is not|was not|aren’t|don’t|doesn’t)\b[^.?]*\. (It|That|He|She|They|You|{He})(’s| is| was| are| do| does)\b/.test(q.text)],
 'not this but that':[0,q=>/\bnot\b[^.?]{2,50}\bbut\b|\bless\b[^.?]*\bmore\b/i.test(q.text)],
 'nobody does something':[0,q=>/(^|[.?,] )(nobody|no one|everybody)\b/i.test(q.text)],
 'on other days':[0,q=>/\b(on other (days|evenings)|as always|as usual|never has|always has|for once)\b/i.test(q.text)],
 'a short last word after a long sentence':[5,q=>{const s=sentences(q.text);return spoken(q)&&s.length>1&&words(s.at(-1)!)<5&&words(s.at(-2)!)>7&&!s.at(-1)!.endsWith('?')}],
 // The most common one: two short sentences, and the second lands. The desk counts the
 // same in all texts of the game. Nobody has it any more, and no note either, unless a
 // slot at the front holds a place.
 'two short sentences':[0,q=>(spoken(q)?/^[A-Z{][^.]{6,48}\. [A-Z{][^.]{3,32}\.$/:/^[A-Z][^.]{6,48}\. [A-Z][^.]{3,32}\.$/).test(q.text)],
 'three of something':[12,q=>/[\w’}]+, (?:[\w’{}]+ ){0,3}[\w’{}]+ and [\w’{]+/.test(q.text)],
 'a look or a silence':[4,q=>/\b(sa(y|ys|id) nothing|(doesn’t|didn’t|does not|did not) say|silen(t|ce)|nod(s|ded)?|shrug\w*|smile\w*|for a (moment|while)|look(s|ed)? (up|away|down|past))\b/i.test(q.text)],
 'the horse is a wit':[0,q=>/\{(he|horse|call|nick)\} (thinks?|knows?|says?|asks?|minds?|believes?|has decided|doesn’t (mind|know|care)|has opinions)\b/i.test(q.text)],
 'as if, like somebody who':[0,q=>/\b(as if|as though|like (somebody|someone|something) who)\b/i.test(q.text)],
 'more than ninety letters':[1,q=>q.text.length>90],
 'a dash or three dots':[0,q=>/[—…]|\.\.\.| – /.test(q.text)],
 'something seen and not said':[0,q=>/ see$/.test(q.at)],
 'a big word':[0,q=>/\b(journey|moment|silence|truth|soul|forever|somehow|the whole point|that’s the point|in the end)\b/i.test(q.text)]
}
const found=Object.entries(tells).map(([name,[most,is]])=>({name,most,hits:all.filter(is)}))
for(const {name,most,hits} of found){if(process.argv.includes('-v')){console.log(`\n${name}: ${hits.length} of ${most}`);for(const q of hits)console.log('   '+q.at+'  '+q.text)}}
for(const {name,most,hits} of found)if(!process.argv.includes('-v'))ok.ok(hits.length<=most,`${name}: ${hits.length}, and ${most} are allowed\n`+hits.map(q=>q.at+'  '+q.text).join('\n'))
// Nobody has more than two lines before it is your turn, and what you answer is short.
const total=all.reduce((n,q)=>n+words(q.text),0)
ok.ok(total<15000,total+' words')
console.log(`Plain: ${all.length} texts, ${total} words, ${found.map(q=>q.name+' '+q.hits.length).join(', ')}`)

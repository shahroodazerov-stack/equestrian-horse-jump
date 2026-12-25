// The two at the microphone in a dressage test: few words, true ones, and never a word into the
// next sentence. SAY=1 prints a whole test.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {court as version} from '../../web/ride/court'
import {coreFile} from '../../web/riding-core'
import {Judge,judgingOf} from '../../web/dressage'
import {dressage} from '../../content/courses'
import {empty} from '../../web/sim'
import {aids,asks} from '../../tools/riding/dressage'
import {pct,test as movements} from '../../content/tests'
import {Shelf} from '../../web/show/voice/shelf'
import {CourtTalk,figureOf,hands} from '../../web/show/court/talk'
import {court,percent,script,textOf,voiceOf} from '../../web/show/court/words'

const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
const all=new Set(script().map(textOf)),good=Object.values(court.good).flat().map(textOf),bad=Object.values(court.bad).flat().map(textOf)
const shares:number[]=[]
for(const [id,how,hand] of [['gp','aids',aids()],['special','loose',aids(1.2,3)],['event','helped',asks()],['music','aids',aids(.3,5)],['test','loose',aids(1.6,8)]] as const){
 const core=new Core(wasm,dressage(id,id),{start:2}),s=core.state,j=new Judge(id,judgingOf(version)),talk=new CourtTalk(j.moves,id+how,()=>undefined,id==='music')
 talk.enter()
 const heardAt=new Map<object,number>()
 while(!j.done&&!s[29]&&s[0]<120*800){
  const x=empty();hand(s,j,j.m,x,core);core.step(x,e=>{if(e.type===1)j.onStep(e.limb,e.tick,s[10]);if(e.type===13)j.onChange(e.value)})
  j.update(s,!!(x[5]&8));const n=talk.said.length;talk.step(j.marks,s[0]);for(const q of talk.said.slice(n)){assert.ok(q.at>=s[0]);heardAt.set(q,j.marks.length-1)}
 }
 const over=s[0];talk.end(j.marks,over,j.done)
 const {said}=talk;if(process.env.SAY)console.log(`\n== ${id}, ${how}: ${pct(j.marks).toFixed(1)} %, ${(over/120).toFixed(0)} s\n`+said.map(q=>`${(q.at/120).toFixed(0).padStart(4)} ${q.voice==='caller'?'F':'I'} ${q.text}`).join('\n'))
 for(const [i,q] of said.entries()){
  assert.ok(all.has(q.text),q.text);assert.ok(!i||q.at>=said[i-1].until,'one after the other')
  assert.ok(said.findIndex(o=>o.text===q.text)===i,`twice: ${q.text}`)
  const k=heardAt.get(q);if(k===undefined)continue
  const m=j.marks[k],f=figureOf(j.moves[k])
  if(good.includes(q.text))assert.ok(m.mark>=7.4&&court.good[f].map(textOf).includes(q.text),`${m.name} ${m.mark}: ${q.text}`)
  if(bad.includes(q.text))assert.ok(m.mark>0&&m.mark<5.6&&court.bad[f].map(textOf).includes(q.text),`${m.name} ${m.mark}: ${q.text}`)
 }
 const ride=said.filter(q=>q.at<over);shares.push(ride.reduce((n,q)=>n+q.until-q.at,0)/over)
 if(j.done)assert.ok(said.some(q=>q.at>over&&q.text===textOf(percent(pct(j.marks)))),'the mark at the end')
}
assert.ok(Math.max(...shares)<.4&&Math.min(...shares)>.05,shares.map(x=>x.toFixed(2)).join())
// Every movement of every test has a figure that has its words.
for(const id of ['test','event','gp','special','music'])for(const m of movements(id,4)){const f=figureOf(m);assert.ok(court.good[f].length&&court.bad[f].length&&court.best[f].length)}
for(const line of script()){assert.ok(!/[!—–…]|\.\./.test(line)&&/\.$/.test(line),line);assert.ok(['caller','expert'].includes(voiceOf(line)))}
// All of it has been recorded: the mark at the end was missing once, and nobody noticed.
const shelf=new Shelf();shelf.fill(JSON.parse(readFileSync(new URL('../../public/sound/voice/index.json',import.meta.url),'utf8')))
for(const q of script())assert.ok(shelf.spoken(voiceOf(q),[textOf(q)]),`not recorded: ${q}`)
const flat=(n:number)=>hands([{name:'',mark:n,coef:1} as never]);assert.deepEqual([flat(7),flat(6),flat(4)],[{clean:true,faults:0},{clean:false,faults:4},{clean:false,faults:8}])
console.log(`court ok, ${shares.length} tests, speech ${shares.map(x=>Math.round(100*x)+'%').join(' ')}, ${script().length} sentences`)

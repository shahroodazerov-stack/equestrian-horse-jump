// The album: which days of a year have a page, that a print lies on the day it was taken,
// that the drawer holds one of each show until the winter, and what the guest at home says.
// Run: npx tsx tests/career/album.test.ts
import assert from 'node:assert/strict'
import {comes,goes} from '../../content/story/en/guest'
import * as K from '../../web/career'
import {farewell,tally,yearLeaves,type Leaf} from '../../web/career/album/choose'
import {aloud,dayOf,wordsOf,type Book} from '../../web/career/album/words'
import {greeting,parting,voiceOf} from '../../web/career/home/voice'
import {all as drawer,aside,goes as thrown,most,put,type Print} from '../../web/career/photos/store'
import {offered,yearOver} from '../../web/career/photos/sale'
import {weekend} from '../../web/career/monday'
import {rival} from '../../web/career/rival'
import {clear,rounds,seasonOf,trades} from '../../web/career/memory'
import type {Memory} from '../../web/career/facts'
import {looksOf} from '../../web/show/honour/company'
import {riderOf} from '../../web/people/ride-rivals'
import {play,type Level} from '../../tools/career/play'

const pic=new Blob([new Uint8Array(1000)],{type:'image/jpeg'}),kinds=new Map<string,number>(),sizes:number[]=[];let books=0,parted=0,held=0,shows=0,empty=0
const bookOf=(c:K.Career,m:Memory,season:number):Book=>{const y=c.state!,r=rival(c);return {memory:m,name:y.name,season,nameOf:id=>K.nameOf(y,id),book:s=>y.books.find(b=>b.s===s),...(r?{rival:r}:{})}}
function read(l:Leaf,o:Book,of:string){
 const w=wordsOf(l,o),t=[w.when,w.where,w.big,w.unit,...w.lines,w.credit,...(w.rows??[]).flat()];kinds.set(l.key,(kinds.get(l.key)??0)+1)
 for(const s of t)assert.ok(!/undefined|NaN|null|of Retired|behind Retired|[{}!]/.test(s),of+' '+l.key+': '+JSON.stringify(t))
 // One or two facts: a page is no list.
 assert.ok(w.lines.length<4&&w.lines.every(s=>s.length<64)&&w.big.length<27,of+': '+t.join(' | '));if(l.k==='day')assert.ok(w.big&&w.where&&w.when,of+' '+l.key+': '+t.join(' | '))
 assert.ok(aloud(w).length<420)
}
const lives:[Level,number][]=[['weak',5],['fair',7],['strong',3],['fair',4],['strong',4]]
// Not every life parts with a horse in three years. If none of the five did, the next ones are
// read in the same way until one does, eight at the most.
for(let i=1;i<=8;i++)lives.push(['fair',i+7])
for(const [i,[level,seed]] of lives.entries())if(i<5||!parted)play({level,seed,seasons:3,on:{
 leave(at,show){
  // As in the game: a few pictures of each round, taken before the lorry drives home.
  const c=at.career,m=at.memory,w=c.season*52+show.week,rode=rounds(m,{from:w,to:w}).filter(r=>r.h>0);if(!rode.length)return;shows++
  rode.forEach((r,k)=>(['effort',r.rails?.length?'rail':'last'] as const).forEach((kind,i)=>put({id:[c.state!.seed,r.at,k,i].join('.'),of:c.state!.seed,h:r.h,horse:m.horses[r.h]?.name??'',at:r.at,season:c.season,week:r.at%52,place:r.place,level:r.level,cls:r.cls,name:'Class',tall:r.tall,day:r.day??3,stage:r.stage,nr:'PAR 1000',made:shows*10+i,shot:{tick:100+i,kind,gate:i,num:String(i+1),fence:'oxer',tall:r.tall/100,wide:1}},pic)))
 },
 week(_,at){
  // Nobody buys any, and on each Monday of the year the page is looked at.
  const c=at.career,m=at.memory,w=weekend(c);if(w===undefined||c.state!.review)return
  offered(c,m)
  // Of the shows before it there is one of each horse and no more.
  const before=drawer(c).filter(p=>p.at!==w);assert.equal(new Set(before.map(p=>p.at+'/'+p.h)).size,before.length,'More than one of a horse and a show');assert.ok(before.every(p=>p.held||p.kept));held=Math.max(held,before.length)
 },
 season(at,s){
  const c=at.career,m=at.memory,of=`${level} ${seed} year ${s}`,mine=drawer(c),o=bookOf(c,m,s),leaves=yearLeaves(m,s,mine),bare=yearLeaves(m,s,[]);books++;sizes.push(leaves.length)
  for(const l of [leaves,bare]){
   assert.ok(l.length>=6&&l.length<=9,`${of}: ${l.length} pages`);assert.equal(l[0].k,'cover');assert.equal(l.at(-1)!.k,'sum');assert.equal(l.at(-2)!.key,'last','The last fence of the year comes last')
   const days=l.slice(1,-1);days.forEach((d,i)=>{assert.ok(!i||d.at>=days[i-1].at,of+': not in order');assert.equal(seasonOf(d.at),s,of+': another year')});assert.equal(new Set(days.map(d=>d.at+'/'+d.h)).size,days.length,of+': one day twice')
   l.forEach(d=>read(d,o,of))
  }
  // Each print once, on its own day and with its own horse, and most of the days have one.
  const laid=leaves.filter(d=>d.print);assert.equal(new Set(laid.map(d=>d.print!.id)).size,laid.length,of+': a print twice');empty+=leaves.length-laid.length;assert.ok(laid.length>=leaves.length-3,`${of}: ${laid.length} prints on ${leaves.length} pages`)
  for(const d of laid){assert.equal(d.print!.season,s);if(d.h!==undefined)assert.equal(d.print!.h,d.h);if(d.k==='day'&&!d.trade&&!d.weeks)assert.equal(d.print!.at,d.at,of+': a picture of another show')}
  assert.deepEqual(yearLeaves(m,s,mine).map(d=>d.key),leaves.map(d=>d.key),'The same book when it is opened again')
  for(const d of leaves)if(d.key==='height'){const r=d.round??rounds(m,{h:d.h,from:d.at,to:d.at}).find(clear)!;assert.ok(!rounds(m,{h:d.h,stage:0}).some(q=>q.at<d.at&&clear(q)&&q.tall>=r.tall),of+': not the first time')}
  if(process.argv.includes('-v'))for(const d of leaves)console.log(of,d.key.padEnd(7),aloud(wordsOf(d,o)),d.print?'':'(place)')
  for(const t of trades(m).filter(t=>(t.what==='sold'||t.what==='retired')&&seasonOf(t.at)===s)){
   const f=farewell(m,t.h,mine);if(!f.length){assert.ok(rounds(m,{h:t.h}).length<6);continue}
   parted++;assert.equal(f.length,4,of+': four pages');assert.ok(f.every(d=>d.h===t.h));f.forEach(d=>read(d,{...o,horse:m.horses[t.h].name},of));assert.equal(new Set(f.filter(d=>d.print).map(d=>d.print!.id)).size,f.filter(d=>d.print).length)
   if(process.argv.includes('-v'))for(const d of f)console.log('  ',d.key.padEnd(7),aloud(wordsOf(d,o)))
  }
  // Those of the last show lie loose until its Monday and are not counted.
  yearOver(c,leaves.flatMap(d=>d.print?[d.print.id]:[]));for(const d of laid)assert.ok(drawer(c).some(p=>p.id===d.print!.id),'What lies in the book stays');assert.ok(drawer(c).length<=leaves.length+m.facts.length&&drawer(c).filter(p=>p.season===s&&(p.held||p.kept)).length<=leaves.length+Object.keys(m.horses).length)
 }}})
// A class on the Wednesday and one on the Sunday of the same week, and a show without a day is
// told by its Sunday. 7 January 2026 was a Wednesday.
assert.deepEqual([dayOf(52+2,0),dayOf(52+2,4),dayOf(52+2)],['7 January','11 January','11 January'])
assert.ok(parted>0,'No horse left');assert.ok(kinds.size>9,[...kinds.keys()].join())
// The drawer: those for the album have a limit of their own and push out nothing that was bought.
{
 const p=(id:number,more:Partial<Print>)=>({id:String(id),at:id,made:id,...more}) as Print,bought=Array.from({length:most},(_,i)=>p(i,{kept:30})),kept=Array.from({length:aside+3},(_,i)=>p(100+i,{held:1}))
 assert.deepEqual(thrown([...bought,...kept]).map(q=>q.id),['101','102','103'],'The very first one stays, the film of the way there begins with it')
 // Two careers side by side: the second one is in its first weeks and keeps everything, bought and laid aside.
 const young=[...bought.slice(0,5),...kept.slice(0,5)].map((q,i)=>({...q,id:'y'+i,of:2,at:i}));assert.deepEqual(thrown([...bought.map(q=>({...q,of:1,at:q.at+200})),...kept.map(q=>({...q,of:1,at:q.at+200})),...young]).map(q=>q.id),['101','102','103'])
 assert.deepEqual(thrown([...kept.slice(0,aside),p(105,{held:1,h:2,made:300})]).map(q=>q.id),['105'],'A show with two gives one up first')
}
// The guest. Twelve words at most, whatever is filled in, and each sentence can be said.
{
 const slots:Record<string,string>={horse:'Autumn Rambler',mine:'Paperboat',gap:'0.31\u00a0s',sum:'€240',place:'Saint-Tropez',you:'12',they:'9',sold:'Kestrel',f:'8'},words=(t:string)=>t.replace(/\{(\w+)\}/g,(_,k:string)=>{assert.ok(slots[k],k);return k==='horse'||k==='place'?'Name':slots[k]}).split(/\s+/).filter(Boolean).length
 for(const [when,book] of [['comes',comes],['goes',goes]] as const){const keys=Object.keys(book.luana).filter(k=>!k.startsWith('show'));for(const [v,q] of Object.entries(book))for(const k of [...keys,...Object.keys(q)]){assert.ok(q[k]?.length,`${v} ${when} says nothing for ${k}`);for(const t of q[k]){const n=words(t);assert.ok(n<=12,`${n} words, ${v} ${k}: ${t}`)}}}
 const every=[comes,goes].flatMap(b=>Object.values(b).flatMap(q=>Object.values(q).flat()));assert.equal(new Set(every).size,every.length,'Two of them say the same')
}
{
 const {desk}=await import('../../web/career/desk'),{propose}=await import('../../web/career/plan'),said=new Map<string,Set<string>>();let visits=0,empty=0
 for(const [level,seed] of [['fair',7],['strong',3],['weak',5],['fair',12]] as [Level,number][])play({level,seed,seasons:2,on:{week(_,at){
  const c=at.career,m=at.memory;if(c.state!.review||c.state!.visit)return
  const q=desk(c,m),p=propose(c,m);if(!q.weeks(p,false))return
  const d=q.duel(p);if(!d)return
  const t=greeting(c,m,d);visits++;if(!t){empty++;return}
  assert.ok(!/[{}]|undefined|NaN/.test(t),t);assert.equal(greeting(c,m,d),t,'It is said once');const v=voiceOf(m,d.who.id);(said.get(v)??said.set(v,new Set()).get(v)!).add(t)
  for(const [mine,theirs,won,out] of [[[0,31.2],[0,31.5],1,false],[[4,30],[0,33],0,false],[[0,33],[0,31],0,false],[[0,31],[4,30],1,false],[[0,30],[0,30],2,false],[[99,0],[0,31],0,true]] as [[number,number],[number,number],0|1|2,boolean][]){const g=parting(m,d,{won,mine,theirs,sum:0,again:false,out});assert.ok(g&&!/[{}]|undefined|NaN/.test(g),g)}
  if(process.argv.includes('-v'))console.log(v.padEnd(9),d.who.n+':',t,'//',parting(m,d,{won:1,mine:[0,31.2],theirs:[0,31.5],sum:0,again:false,out:false}))
 }}})
 assert.ok(visits>8&&!empty,`${empty} of ${visits} said nothing`);console.log(`Guests: ${visits} weeks, ${[...said].map(([v,s])=>v+' '+s.size).join(', ')} different greetings.`)
}
// Their jacket is another one than yours, whatever you wear, and so is the cloth under the saddle.
{
 const parts=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),apart=(a:string,b:string)=>Math.hypot(...parts(a).map((v,i)=>v-parts(b)[i]))
 for(const mine of ['#101f3d','#6e1019','#10382f','#151313','#f4f3ee','#8b9097'])for(let i=0;i<60;i++){const l=looksOf({place:1,name:'Guest '+i,team:'BEL',horse:'Horse '+i},['bright',mine]);assert.ok(apart(l.rider.jacket,mine)>70,mine+' '+l.rider.jacket);assert.ok(apart(l.horse.pad,mine)>70,mine+' '+l.horse.pad)}
 assert.equal(looksOf({place:1,name:'Luana Prates',team:'BRA',horse:'Koenji'},['bright','#101f3d']).rider.jacket,riderOf('Luana Prates')!.kit.jacket,'She wears her own')
}
assert.ok(empty/books<1.5,`${empty} pages without a print in ${books} books`)
console.log(`Album: ${books} years, ${Math.min(...sizes)} to ${Math.max(...sizes)} pages, ${parted} horses that left, up to ${held} prints in the drawer. ${[...kinds].map(([k,n])=>k+' '+n).join(', ')}.`)
void tally

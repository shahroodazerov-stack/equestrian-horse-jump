// The commentary of whole Grands Prix, checked against the rides themselves and
// not against the conditions of the lines. SAY=1 prints what every rule saw.
import {strict as assert} from 'node:assert'
import {en} from '../../web/show/lines/en'
import {Commentary,comment,fill,holds,seconds} from '../../web/show/commentary'
import {pronounOf} from '../../web/show/pronouns'
import {Reader,type Moment} from '../../web/show/moments'
import {again} from './rides'
import {grandPrix,rest,type Class,type Plan} from './gp'
import {upset} from './upset'
import {share} from './print-class'
import {empty} from '../../web/sim'
import {pages,shown} from '../../web/show/reading'
import {rules,type Ctx} from './rules'

// --- The table by itself -------------------------------------------------------
// The country has a table of its own and shares a few lines with the ring.
const every=[...new Set([...en.lines,...en.woods!])]
const ids=new Set<string>(),texts=new Set<string>()
for(const l of every){
 assert.ok(!ids.has(l.id),`Two lines are called ${l.id}`);ids.add(l.id)
 for(const p of l.text.split(' | ')){
  assert.ok(!/[!—–]|  |\bvery very\b/.test(p),`${l.id}: ${p}`)
  assert.ok(/^[{“A-Z0-9]/.test(p)&&/[.?]$/.test(p),`${l.id}: ${p}`)
  assert.ok(!/\b(amazing|incredible|unbelievable|stunning|fantastic|awesome|magical|breathtaking|epic|iconic|sensational|spectacular|phenomenal|masterclass|game.changer|testament)\b/i.test(p),`${l.id}: ${p}`)
  // Somebody who is they takes are, were and have.
  const plural=p.replace(/\{([^}:]+)\}/g,(m,k:string)=>en.rider.they[k[0].toLowerCase()+k.slice(1)]??m)
  assert.ok(!/\bthey (is|was|has|does|\w+[^s]s)\b/i.test(plural)||/they (always|perhaps)/i.test(plural),`They: ${l.id}: ${plural}`)
  assert.ok(!/\b(is|was|has|does) they\b/i.test(plural),`Asked of them: ${l.id}: ${plural}`)
  assert.ok(!/they(’|')re (got|gone|been|won|had|done|left|put|seen|taken|given|lost|made|jumped|come)\b/i.test(plural),`They have: ${l.id}: ${plural}`)
  assert.ok(!/\ban? \{(hage|age|rank|high|horse|rider|last|country)/i.test(p),`An article before a slot in ${l.id}`)
 }
 for(const p of l.text.split(' | ')){const t=p.toLowerCase().replace(/[^a-z0-9{} ]/g,'');assert.ok(!texts.has(t),`Twice the same: ${l.id} ${p}`);texts.add(t)}
}
assert.ok(en.lines.length>=600)
// Two short sentences of which the second turns the first round is how a slogan is
// built. People at a microphone go on talking. A name, a number or one word may follow.
{
 const parts=every.flatMap(l=>l.text.split(' | ').map(t=>[l.id,t.replace(/\{(?!he|she|him|her|hers|his|himself|need|s\})[^}]*\}/gi,'#').split(/(?<=[.?])\s+/)] as const))
 const turned=parts.filter(([,s])=>s.length===2&&!s.join().includes('#')&&s[0].split(' ').length<=7&&s[1].split(' ').length<=6&&s[1].split(' ').length>1)
 assert.ok(turned.length<=parts.length*.02,`${turned.length} of ${parts.length} lines are two short sentences: ${turned.map(([id])=>id).join(' ')}`)
}
const mine=en.lines.filter(l=>l.voice==='caller').length/en.lines.length;assert.ok(mine>.52&&mine<.68,`Caller has ${mine}`)
// A fact that is not known never lets a line through, and no slot stays open.
assert.ok(!holds({plane:1},{})&&!holds({clean:true},{})&&holds({rank:[1,3]},{rank:2})&&!holds({rank:[1,3]},{rank:4})&&holds({nshape:['oxer','water']},{nshape:'water'}))
assert.equal(fill('{Rank:th} for {last}',{rank:3},{},en),undefined);assert.equal(fill('{Rank:th} for {last}',{rank:23,last:'Vos'},{},en),'23rd for Vos');assert.equal(fill('{Ahead} seconds and {ahead} rails',{ahead:1},{},en),'One second and one rail')

// The rules read whole words: it’s is it is, or it has.
const whole=(t:string)=>t.replace(/’s (?=(?:been|got|gone|had|won|jumped|done|come|put|left|taken|slowed|settled|lost|made|given|ridden|touched|stayed|hit|never|already|just|saved|turned|helped)\b)/g,' has ').replace(/\b(that|it|he|she|there|who|what|where|nobody|everybody|time|canter|here)’s\b/gi,'$1 is').replace(/’re\b/g,' are').replace(/’ve\b/g,' have').replace(/’ll\b/g,' will').replace(/can’t\b/g,'cannot').replace(/won’t\b/g,'will not').replace(/n’t\b/g,' not').replace(/I’m\b/g,'I am').replace(/’d\b/g,' would')
// --- Every sentence of a class ------------------------------------------------------
const ran:Record<string,number>={},wrong:string[]=[]
// What does not hold is collected, so that one run shows all of it.
const sure=(ok:boolean,what:string)=>{if(!ok)wrong.push(what)}
function check(cls:Class){
 const falls:Record<string,Record<string,number>>={first:{},jumpoff:{}},said=new Map<string,number>(),words=new Map<string,number>(),shares:number[]=[]
 const every=[...cls.opening.said.map(s=>[s,undefined] as const),...cls.rounds.flatMap(r=>r.talk.said.map(s=>[s,r] as const))]
 // No line comes twice, except in a long class, after twenty rounds, where nobody
 // had anything new to say.
 let twice=0
 const early=(was:number|undefined,i:number)=>was!==undefined&&i-was<380
 for(const [i,[s]] of every.entries()){
  if(s.id.startsWith('end.cx'))continue // a name and a number
  sure(!early(said.get(s.id),i),`${s.id} is said twice: ${s.text}`);if(said.has(s.id)&&!s.id.includes('/'))twice++;said.set(s.id,i)
  const w=s.text.toLowerCase().replace(/[^a-z0-9 ]/g,'');if(w.split(' ').length>2)sure(!early(words.get(w),i),`The same words twice: ${s.text}`);words.set(w,i)
 }
 sure(twice<=.03*every.length,`${twice} of ${every.length} lines came again`)
 if(twice)console.log(` came again after twenty rounds: ${twice} of ${every.length}`)
 // A horse called Clear Harbour or Long Sparrow says nothing about the round.
 const names=[...new Set(cls.rounds.map(r=>r.sit.horse.name))].sort((a,b)=>b.length-a.length),bare=(t:string)=>whole(names.reduce((s,n)=>s.replaceAll(n,'Ash'),t))
 // The words before the first one comes in.
 for(const s of cls.opening.said){const r=cls.rounds[0],c:Ctx={r,s,t:bare(s.text),jumps:[],down:[],went:[],cls,falls:{}};if(!s.id.includes('/'))for(const q of rules){const x=q.when(c);if(x)sure(q.check(c,x as RegExpExecArray),`${cls.name}, the opening, rule "${q.name}": ${s.text} [${s.id}]`)}}
 for(const r of cls.rounds){
  const ms=r.reader.moments,end=ms.find(m=>m.kind==='finish'||m.kind==='out'),first=ms[0]?.tick??0,name=`${cls.name} ${r.sit.start.pos} ${r.sit.rider.name}`,stage=r.sit.class.stage
  // Whoever comes in is introduced, by name, before anything else is said.
  const hello=r.talk.said[0];sure(hello?.group==='who'&&hello.text.includes(r.sit.rider.name)&&hello.text.includes(r.sit.horse.name),`${name} is not introduced: ${hello?.text}`)
  let before=-Infinity
  for(const s of r.talk.said){
   // One voice at a time.
   sure(s.at>=before,`${name}: two at once at ${s.at}: ${s.text}`);before=s.until;sure(s.until>s.at,`${name}: no time for ${s.text}`)
   // Nobody talks over the last strides, the take-off or the landing.
   if(s.at>=first)for(const j of r.reader.jumps){const from=j.lift-.5*120,to=j.land||j.lift+90;sure(s.until<=from||s.at>=to,`${name}: over ${j.label} (${j.lift}–${j.land}), ${s.at}–${s.until}: ${s.text}`)}
   const jumps=r.reader.jumps.filter(j=>j.land&&j.land<=s.at),down=jumps.filter(j=>j.down),last=jumps.at(-1),over=!!end&&s.at>=end.tick
   const named=[...s.text.matchAll(/\b(\d+[A-C]?)\b/g)].map(q=>down.filter(j=>j.label===q[1]).at(-1)).find(Boolean),of=s.group==='later'||s.group==='recap'?named??down.at(-1):last
   const next=r.reader.jumps.find(j=>j.lift>s.at),m=ms.filter(q=>q.tick<=s.at).at(-1)
   // A stop in between, and the next jump is not the one that was meant.
   const c:Ctx={r,s,t:bare(s.text),jumps,last,next:next&&!ms.some(q=>q.kind==='stop'&&q.tick>s.at&&q.tick<next.lift)?next:undefined,of,down,m,went:s.on==='after'&&over?[...r.sit.went,{name:r.sit.rider.name,horse:r.sit.horse.name,nation:r.sit.rider.nation,faults:end!.faults,time:Math.round(end!.clock*100)/100,...(end!.kind==='out'?{out:true}:{})}]:r.sit.went,cls,...(over?{end}:{}),falls:falls[stage]}
   const half=s.id.includes('/')
   for(const q of rules){const x=q.when(c);if(!x)continue;if(half&&q.name!=='the slot is filled'&&s.group!=='later')continue;ran[q.name]=(ran[q.name]??0)+1;sure(q.check(c,x as RegExpExecArray),`${name}, ${(s.at/120).toFixed(1)} s, rule "${q.name}": ${s.text}  [${s.id}] ${of?JSON.stringify({label:of.label,plane:of.plane,leg:of.leg,strides:of.strides,walked:of.walked,balance:of.balance,aid:of.aid,radius:of.radius}):''}`)}
   // She, he and they belong to this rider and to this horse.
   const p=r.sit.rider.pronoun??pronounOf(r.sit.rider.name),h=r.sit.horse.sex==='mare'?'she':'he',words_=s.text.toLowerCase()
   if(!/ask a stallion|mares|of them|anybody/.test(words_))for(const [w,q] of [['she','she'],['her','she'],['he','he'],['his','he'],['him','he']] as const)if(new RegExp(`\\b${w}\\b`).test(words_))sure(q===p||q===h||r.sit.went.some(z=>s.text.includes(z.name)),`${name}: who is ${w}? ${s.text}`)
  }
  sure(!end||r.talk.said.some(s=>s.group==='end'||s.group==='out'),`${name} ends and nobody says the result`)
  // No subject twice in a round.
  const topics=r.talk.said.filter(s=>!s.id.includes('/')).flatMap(s=>en.lines.find(l=>l.id===s.id)!.topic?.split(' ')??[]);sure(new Set(topics).size===topics.length,`${name}: twice about ${topics.filter((t,i)=>topics.indexOf(t)!==i)}`)
  for(const j of r.reader.jumps)if(j.down||j.wet)falls[stage][j.gate]=(falls[stage][j.gate]??0)+1
  if(end?.kind==='finish')shares.push(share(r))
  // The same seed and the same moments, all at once and tick by tick.
  if(r.sit.start.pos%6===1&&!cls.made){
   const copy=comment(en,r.course,r.sit,r.seed,ms,structuredClone(r.before),14,rest(r.sit));assert.deepEqual(copy.said,r.talk.said)
   const run=again(r.ride),live=new Reader(r.course),talk=new Commentary(en,r.course,r.sit,r.seed,structuredClone(r.before));talk.enter(14)
   while(!run.finished&&run.s[0]<r.ride.ticks){run.step(empty(),e=>live.event(e,run.s));live.step(run.s);talk.hear(live.take(),run.s[0])}
   talk.hear([],(ms.at(-1)?.tick??0)+60);talk.after(rest(r.sit));assert.deepEqual(talk.said,r.talk.said)
  }
 }
 for(const stage of ['first','jumpoff'])if(cls.rounds.some(r=>r.sit.class.stage===stage))sure(!!cls.rounds.filter(r=>r.sit.class.stage===stage).at(-1)?.talk.said.some(s=>/^board\.cz/.test(s.id)),`Nobody closes the ${stage} of ${cls.name}`)
 const mean=shares.reduce((n,v)=>n+v,0)/shares.length;return {mean,shares,used:new Set(every.map(([s])=>s.id.split('/')[0])).size}
}
const plans:Plan[]=[{site:1,seed:11},{site:0,seed:12,tight:.93},{site:4,seed:13,light:'evening',weather:'dry'},{site:8,seed:21,tall:155},{site:14,seed:14,weather:'rain'}]
for(const p of process.env.FULL?plans:plans.slice(0,3)){
 const c=grandPrix(en,p),{mean,shares,used}=check(c),low=shares.filter(v=>v<.25).length
 console.log(`${c.name}: ${c.rounds.length} rounds, ${c.off.length} in the jump-off, ${used} lines, speech ${Math.round(mean*100)}% (${Math.round(Math.min(...shares)*100)} to ${Math.round(Math.max(...shares)*100)}), below a quarter ${low}`)
 sure(mean>.33&&mean<.5,`Share of speech ${mean}`);sure(low<=4,`${low} silent rounds`)
 // The same class with other things going wrong.
 const u=check(upset(en,c,p.seed));console.log(` upset: ${u.used} lines, speech ${Math.round(u.mean*100)}%`)
}
// A class in which hardly anything stays up. The voices do not count every rail
// to the bitter end: later ones fall without a word, and none sounds like the last.
{
 const p={site:3,seed:5,count:24},u=upset(en,grandPrix(en,p),p.seed,1.8),{mean}=check(u);let later=0,called=0,worst=0
 for(const r of u.rounds){
  const down=r.reader.jumps.filter(j=>j.down),from=down[3]?.land??Infinity,calls=r.talk.said.filter(s=>s.at>from&&(s.group==='rail'||s.group==='recap'))
  worst=Math.max(worst,down.length);later+=Math.max(0,down.length-4);called+=calls.length
  sure(new Set(calls.map(s=>s.text)).size===calls.length,`${r.sit.rider.name} hears the same twice`);sure(!r.talk.said.some(s=>s.group==='neat'&&s.at>from),`${r.sit.rider.name}: something neat after four rails`)
 }
 console.log(`A bad day: ${later} rails after the fourth, ${called} of them called, the worst round has ${worst}, speech ${Math.round(mean*100)}%`)
 sure(worst>=12&&later>40&&called<later*.55,'Every rail is called')
}
// How often every rule had something to look at.
if(process.env.SAY)console.log(Object.fromEntries(rules.map(q=>[q.name,ran[q.name]??0])))
assert.ok(!wrong.length,wrong.length+' lines do not hold:\n'+wrong.join('\n'))
// --- The kinds no ride sends yet -------------------------------------------------
{
 const c=grandPrix(en,{site:1,seed:5,count:1}),r=c.rounds[0],base=r.reader.moments,kinds=['look','spook','runout','stumble','slip','stirrup','found','unseated','fall','buck','empty'] as const
 let heardOf=0
 for(const [i,kind] of kinds.entries()){
  const k=base.findIndex((m,n)=>m.kind==='clear'&&(base.slice(n+1).find(q=>q.kind==='takeoff')?.tick??0)-m.tick>700),m={...base[k],kind,tick:base[k].tick+20,value:.8,side:-1} as Moment
  const list=[...base.slice(0,k+1),m,...base.slice(k+1)],talk=comment(en,r.course,r.sit,40+i,list)
  // A sentence that is under way ends first, unless this is worth the interruption.
  if(!['look','buck','found','empty'].includes(kind))assert.ok(talk.said.some(s=>s.group===kind),`Nobody says anything about ${kind}`)
  heardOf+=Number(talk.said.some(s=>s.group===kind));assert.ok(talk.said.every(s=>!/[{}]|undefined/.test(s.text)))
 }
 assert.ok(heardOf>=9,`Only ${heardOf} of the later kinds get a word`)
}
// --- On the screen -----------------------------------------------------------------
{
 assert.deepEqual(pages('Down.'),['Down.'])
 let slow=0,all=0
 for(const r of grandPrix(en,{site:0,seed:3,count:6}).rounds){
  const list=r.talk.said,seen=new Map<string,number>(),read=new Map<object,Set<string>>()
  for(let t=list[0].at;t<list.at(-1)!.until+400;t+=6){const s=shown(list,t);if(!s)continue;assert.ok(t>=s.said.at&&t<=s.to);const k=s.said.id+s.text;seen.set(k,(seen.get(k)??0)+6/120);read.set(s.said,(read.get(s.said)??new Set()).add(s.text))}
  for(const s of list){
   // Every word gets on the screen, in pages of two rows, unless the voice was cut.
   assert.ok(pages(s.text).every(p=>p.length<=84)&&pages(s.text).join(' ')===s.text,s.text);if(s.cut)continue
   assert.deepEqual([...read.get(s)??[]],pages(s.text),s.text)
   for(const p of pages(s.text)){all++;if(p.length/seen.get(s.id+p)!>20)slow++}
  }
 }
 assert.ok(slow/all<.05,`${slow} of ${all} captions are gone too soon`)
}
assert.ok(Math.abs(seconds('She saw that distance six strides out.')-2.9)<.4)
console.log('commentary ok,',en.lines.length,'lines')

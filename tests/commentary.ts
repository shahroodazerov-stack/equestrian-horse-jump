// The commentary of whole Grands Prix, checked against the rides themselves and
// not against the conditions of the lines. SAY=1 prints what every rule saw.
import {strict as assert} from 'node:assert'
import {en} from '../web/show/lines/en'
import {Commentary,comment,fill,holds,seconds,type Said} from '../web/show/commentary'
import {pronounOf} from '../web/show/pronouns'
import {Reader,type Jump,type Moment} from '../web/show/moments'
import {again} from './show/rides'
import {grandPrix,rest,type Class,type Plan,type Round} from './show/gp'
import {share} from './show/print-class'
import {empty} from '../web/sim'
import {pages,shown} from '../web/show/reading'

// --- The table by itself -------------------------------------------------------
const ids=new Set<string>(),texts=new Set<string>()
for(const l of en.lines){
 assert.ok(!ids.has(l.id),`Two lines are called ${l.id}`);ids.add(l.id)
 for(const p of l.text.split(' | ')){
  assert.ok(!/[!—–]|  |\bvery very\b/.test(p),`${l.id}: ${p}`)
  assert.ok(/^[{“A-Z0-9]/.test(p)&&/[.?]$/.test(p),`${l.id}: ${p}`)
  assert.ok(!/\b(amazing|incredible|unbelievable|stunning|fantastic|awesome|magical|breathtaking|epic|iconic|sensational|spectacular|phenomenal|masterclass|game.changer|testament)\b/i.test(p),`${l.id}: ${p}`)
  // Somebody who is they takes are, were and have.
  const plural=p.replace(/\{([^}:]+)\}/g,(m,k:string)=>en.rider.they[k[0].toLowerCase()+k.slice(1)]??m)
  assert.ok(!/\bthey (is|was|has|does|\w+[^s]s)\b/i.test(plural)||/they (always|perhaps)/i.test(plural),`They: ${l.id}: ${plural}`)
  assert.ok(!/\ban? \{(hage|age|rank|high|horse|rider|last|country)/i.test(p),`An article before a slot in ${l.id}`)
 }
 for(const p of l.text.split(' | ')){const t=p.toLowerCase().replace(/[^a-z0-9{} ]/g,'');assert.ok(!texts.has(t),`Twice the same: ${l.id} ${p}`);texts.add(t)}
}
assert.ok(en.lines.length>=600)
const mine=en.lines.filter(l=>l.voice==='caller').length/en.lines.length;assert.ok(mine>.52&&mine<.68,`Caller has ${mine}`)
// A fact that is not known never lets a line through, and no slot stays open.
assert.ok(!holds({plane:1},{})&&!holds({clean:true},{})&&holds({rank:[1,3]},{rank:2})&&!holds({rank:[1,3]},{rank:4})&&holds({nshape:['oxer','water']},{nshape:'water'}))
assert.equal(fill('{Rank:th} for {last}',{rank:3},{},en),undefined);assert.equal(fill('{Rank:th} for {last}',{rank:23,last:'Vos'},{},en),'23rd for Vos');assert.equal(fill('{Ahead} seconds and {ahead} rails',{ahead:1},{},en),'One second and one rail')

// --- The rules of truth -----------------------------------------------------------
const number:Record<string,number>=Object.fromEntries('no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ').map((w,i)=>[w,i]))
for(const [i,t] of ['twenty','thirty','forty','fifty','sixty','seventy'].entries())for(let k=0;k<10;k++)number[k?t+'-'+Object.keys(number)[k]:t]=20+i*10+k
const nths='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' ')
const num=(s:string)=>number[s.toLowerCase()]??(nths.indexOf(s.toLowerCase())+1||parseInt(s)),N='(\\d+|'+Object.keys(number).sort((a,b)=>b.length-a.length).join('|')+')',O='(\\d+(?:st|nd|rd|th)|'+nths.join('|')+')'
type Ctx={r:Round,s:Said,t:string,jumps:Jump[],last?:Jump,next?:Jump,of?:Jump,down:Jump[],m?:Moment,went:Round['sit']['went'],cls:Class,end?:Moment,falls:Record<string,number>}
const ran:Record<string,number>={},wrong:string[]=[]
// What does not hold is collected, so that one run shows all of it.
const sure=(ok:boolean,what:string)=>{if(!ok)wrong.push(what)}
const legs=(j?:Jump)=>j?.leg===0||j?.leg===2
const rule=(name:string,when:(c:Ctx)=>RegExpExecArray|boolean|null,check:(c:Ctx,x:RegExpExecArray)=>boolean)=>({name,when,check})
const at=(re:RegExp,...groups:string[])=>(c:Ctx)=>(!groups.length||groups.includes(c.s.group))&&re.exec(c.t)
const partsOf=(c:Ctx,gate:number)=>{const g=c.r.course.g[gate];return g?.part?c.r.course.g.filter(q=>q.num===g.num&&q.k&&!q.alt).length:1}
const riding=(c:Ctx)=>c.s.at>=0&&!c.end&&!['board','course','place','pair','task'].includes(c.s.group)
// The fence he comes from, the one he goes to, or the one he would not jump.
const efforts=(c:Ctx)=>c.r.course.g.flatMap((g,i)=>g.k&&!g.alt?[i]:[])
const near=(c:Ctx,test:(gate:number)=>boolean)=>[c.of?.gate,c.last?.gate,efforts(c)[efforts(c).indexOf(c.last?.gate??-1)+1]].some(g=>g!==undefined&&test(g))
const following=(c:Ctx)=>efforts(c)[efforts(c).indexOf(c.last?.gate??-1)+2]
const rules=[
 rule('back rail',at(/back (bar|rail)/i,'rail','rub','why','later'),c=>c.of?.kind==='oxer'&&c.of.plane===1),
 rule('back rail stays',at(/back bar/i,'jump','neat'),c=>c.last?.kind==='oxer'),
 rule('front rail',at(/front (bar|rail)/i,'rail'),c=>c.of?.kind==='oxer'&&c.of.plane===0),
 rule('hind leg',at(/\bhind (leg|foot|feet)|caught it behind|gone behind|rubbed it behind|back end was not/i,'rail','rub','why','later'),c=>legs(c.of)||/get the hind legs|not the/.test(c.t)),
 rule('which hind',at(/(near|off) hind/i),(c,x)=>c.of?.leg===(x[1].toLowerCase()==='near'?0:2)),
 rule('oxer fell',at(/\boxer\b/i,'rail','rub'),c=>c.of?.kind==='oxer'),
 rule('vertical fell',at(/\b(vertical|upright)\b/i,'rail','rub'),c=>c.of?.kind==='vertical'),
 rule('part of a combination',at(/first part|way in\b/i,'rail','recap'),c=>c.of?.part===1),
 rule('second part',at(/second part\b(?! up)/i,'rail'),c=>c.of?.part===2),
 rule('it was down',c=>['rail','later'].includes(c.s.group),c=>!!c.of?.down),
 rule('it was only a rub',c=>c.s.group==='rub',c=>!!c.of?.touched&&!c.of.down),
 rule('why it fell',c=>c.s.group==='why'&&!c.r.reader.moments.some(m=>m.kind==='stop'&&c.s.at-m.tick<1500&&m.tick<=c.s.at),c=>!!c.last?.touched),
 rule('lost in the turn',at(/\b(turn|corner|way round)\b/i,'later'),c=>!!c.of&&c.of.radius<13&&c.of.balance<.56||!/(went|lost|corner before|Off that|catching|short that|out of the turn|turn happened|In the corner|in the turn)/.test(c.t)),
 rule('asked too soon',at(/stride (too soon|early|before the fence)|too early|asked too soon|leg came/i,'why','later'),c=>!!c.of&&c.of.aid<.4),
 rule('a stride left out',at(/was there, and|one stride (out|fewer)|a stride out|leav(e|ing) one out|brave \w+\. it gets/i,'line'),c=>!!c.last?.related&&c.last.strides<c.last.walked),
 rule('a stride more',at(/extra (stride|one)|put the extra|had to add/i,'line'),c=>!!c.last?.related&&c.last.strides>c.last.walked),
 rule('strides',at(new RegExp(`\\b(?:the|in|did|do|counted|rode|line,|quiet) ${N}\\b(?! metres)`,'i'),'line'),(c,x)=>{const n=num(x[1]);return !!c.last&&(n===c.last.strides||n===c.last.walked)||c.went.some(q=>q.strides?.[c.last!.gate]===n)}),
 rule('left or right',at(/\b(?:to the|on the|round to the|off the|A sharp one to the) (left|right)\b|\b(left|right)(?: turn now|-handed)/i,'turn'),(c,x)=>!c.next||(c.next.turn<0?'left':'right')===(x[1]??x[2]).toLowerCase()),
 rule('the treble',c=>riding(c)&&/\btreble\b/i.test(c.t),c=>near(c,g=>partsOf(c,g)===3)),
 rule('the double',c=>riding(c)&&/\bdouble\b/i.test(c.t)&&!/double after|double clear/i.test(c.t),c=>near(c,g=>partsOf(c,g)===2)||/then .* double|strides on to the double|, \w+ strides, /i.test(c.t)&&partsOf(c,following(c))===2),
 rule('the water',c=>riding(c)&&/\bwater\b/i.test(c.t),c=>near(c,g=>c.r.course.g[g].k===2)),
 rule('the coming oxer',at(/\boxer\b/i,'next'),c=>!c.next||c.next.kind==='oxer'||/behind it|, \w+ strides, /i.test(c.t)),
 rule('the coming vertical',at(/\b(vertical|upright)\b/i,'next'),c=>!c.next||c.next.kind==='vertical'||/, \w+ strides, |strides later/i.test(c.t)),
 rule('still clear',c=>['run','neat','rub'].includes(c.s.group)&&/\b(still clear|clear so far|clear to here|clean so far|nothing down\.|has not touched|not a rail moved|no faults|clear, )/i.test(c.t),c=>c.down.length===0&&!c.jumps.some(j=>j.wet)&&!c.r.reader.moments.some(m=>m.kind==='stop'&&m.tick<=c.s.at)),
 rule('not touched',c=>/has not touched one|no touches|not a rail moved/i.test(c.t),c=>!c.jumps.some(j=>j.touched)),
 rule('clean since',at(new RegExp(`${N} in a row without`,'i')),(c,x)=>c.jumps.slice(-num(x[1])).every(j=>!j.touched&&!j.wet)&&c.jumps.length>=num(x[1])),
 rule('how many rails',at(new RegExp(`${N} (?:rails (?:so far|on the ground,)|down for)`,'i'),'run','rail'),(c,x)=>c.down.length===num(x[1])),
 rule('how many to jump',at(new RegExp(`${N} (?:to jump|left|still to come|jumps between|to go|more like|jumps left)\\b`,'i'),'run','rail','neat'),(c,x)=>{const all=c.r.course.g.filter(g=>g.k&&!g.alt).length;return all-new Set(c.jumps.map(j=>j.gate)).size===num(x[1])}),
 rule('faults',at(new RegExp(`\\b${N} faults`,'i'),'rail','run'),(c,x)=>{const f=c.m!.faults,n=num(x[1]);return n===f||n===f+4||/space of a few|cost|on four/.test(c.t)}),
 rule('faults at the end',at(new RegExp(`\\b${N} faults\\b`,'i'),'end'),(c,x)=>num(x[1])===c.end!.faults),
 rule('clear at the end',at(/\bclear\b/i,'end'),c=>c.end!.faults===0||/clear (over|round\b.*short|all the way)|still not clear|could have/i.test(c.t)),
 rule('a time',at(/\b\d+\.\d\d\b(?! m\b)/),(c,x)=>{const t=+x[0],own=c.end?[c.end.clock]:[],all=[...own,...c.went.map(q=>q.time),...(c.r.sit.first?[c.r.sit.first.time]:[])];return all.some(a=>Math.abs(a-t)<.006)||all.some(a=>all.some(b=>Math.abs(Math.abs(a-b)-t)<.011))}),
 rule('the world list',at(new RegExp(`${O} (?:in the world|on the world list|in the rankings|on the list)`,'i')),(c,x)=>num(x[1])===c.r.sit.rider.rank),
 rule('years old',at(/([a-z-]+|\d+)[- ]years?[- ]old/i),(c,x)=>{const w=x[1].toLowerCase(),v=[c.r.sit.horse.age,c.r.sit.rider.age].map(n=>fill('{age}',{age:n},{},en)!.toLowerCase());return v.includes(w)||w==='ten'&&c.r.sit.horse.age===10}),
 rule('how often it fell',at(new RegExp(`(?:the ${O} (?:time|of the day)|^${O} one there|${O} of the day)`,'i'),'rail'),(c,x)=>num(x[1]??x[2]??x[3])===(c.falls[c.of!.gate]??0)+c.down.filter(j=>j.gate===c.of!.gate).length),
 rule('how often this one fell',at(new RegExp(`^(\\d+[A-C]?) has (?:had|fallen) ${N}`),'board'),(c,x)=>{const g=c.r.course.g.findIndex(q=>q.k&&!q.alt&&`${q.num}${q.part?'ABC'[q.part-1]:''}`===x[1]);return num(x[2])===(c.falls[g]??0)+(c.s.on==='after'?c.down.filter(j=>j.gate===g).length:0)}),
 rule('nobody touched it',c=>/nobody has (touched|had it down)/i.test(c.t)&&riding(c),c=>{const g=(c.s.group==='jump'?c.last:c.next)?.gate;return g===undefined||partsOf(c,g)>1||!(c.falls[g]??0)}),
 rule('clears so far',at(new RegExp(`${N} (?:clear from|through so far|clear so far)`,'i')),(c,x)=>num(x[1])===c.went.filter(q=>!q.out&&!q.faults).length),
 rule('gone so far',at(new RegExp(`(?:clear from|clear after) ${N}|${N} gone,|${N} rounds, `,'i'),'board','task','course'),(c,x)=>num(x[1]??x[2]??x[3])===c.went.length),
 rule('first clear',at(/first clear|we have a clear round/i,'end','run'),c=>!c.r.sit.went.some(q=>!q.out&&!q.faults)),
 rule('into the lead',at(/into the lead|takes the lead|goes to the top|wins it|time to beat\.$/i,'end'),c=>c.r.sit.went.every(q=>q.out||q.faults>c.end!.faults||q.faults===c.end!.faults&&q.time>c.end!.clock)),
 rule('not in the lead',at(/slower\.|Not enough|Missed it|That is all it was/i,'end'),c=>c.r.sit.went.some(q=>!q.out&&(q.faults<c.end!.faults||q.faults===c.end!.faults&&q.time<c.end!.clock))),
 rule('last to go',at(/last to go|nobody after this|drew last|last of them\./i,'who','end','task'),c=>c.r.sit.start.pos===c.r.sit.start.of),
 rule('first to go',at(/^(first in,|we start|somebody has to go first|first to go)/i,'who','task'),c=>c.r.sit.start.pos===1),
 rule('home',at(/\b(home (side|crowd|rider)|riding at home|one of their own|locals)\b/i),c=>c.r.sit.rider.nation===c.r.sit.show.nation),
 rule('mare, gelding, stallion',at(/\b(the|a|that is a) (mare|gelding|stallion)\b(?!,? and| next)/i,'who','pair'),(c,x)=>c.r.sit.horse.sex===x[2].toLowerCase()||/ask a mare/i.test(c.t)),
 rule('ground',at(/\bon (grass|sand)\b/i,'place'),(c,x)=>(x[1].toLowerCase()==='sand')===c.r.sit.show.sand),
 rule('off the turn into balance',at(/lost some balance|on the forehand|jumping off the forehand/i,'jump','why','rail'),c=>!!(c.of??c.last)&&(c.of??c.last)!.balance<.85),
 rule('air',at(new RegExp(`${N} centimetres`,'i'),'jump'),(c,x)=>Math.round(c.last!.air*100)===num(x[1])),
 rule('nearly a foot',at(/nearly a foot/i),c=>c.last!.air>=.265&&c.last!.air<.335),
 rule('time in hand',at(new RegExp(`${N} (?:seconds (?:ahead|in hand|up)|to the good)`,'i'),'time'),(c,x)=>Math.abs(-c.m!.pace-num(x[1]))<=.51),
 rule('all of the turns',at(/tightest line|turned shorter/i),c=>c.went.every(q=>q.radius?.[c.last!.gate]===undefined||q.radius[c.last!.gate]>c.last!.radius)),
 rule('the slot is filled',()=>true,c=>!/[{}|]|undefined|NaN|Infinity|  /.test(c.t)&&!/\ba (?=[aeio]|8|11\b|18\b)(?!one\b)/i.test(c.t.replace(/\bA (?=and|element)/g,''))&&!/\ban (?![aeiouh8]|11|18|x)/i.test(c.t)&&!/\b(they|we|you) (is|was|has)\b/i.test(c.t.replace(/of them/g,'')))
]
function check(cls:Class){
 const falls:Record<string,Record<string,number>>={first:{},jumpoff:{}},said=new Set<string>(),words=new Set<string>(),shares:number[]=[]
 const every=[...cls.opening.said.map(s=>[s,undefined] as const),...cls.rounds.flatMap(r=>r.talk.said.map(s=>[s,r] as const))]
 for(const [s] of every){
  sure(!said.has(s.id),`${s.id} is said twice: ${s.text}`);said.add(s.id)
  const w=s.text.toLowerCase().replace(/[^a-z0-9 ]/g,'');if(w.split(' ').length>2)sure(!words.has(w),`The same words twice: ${s.text}`);words.add(w)
 }
 for(const r of cls.rounds){
  const ms=r.reader.moments,end=ms.find(m=>m.kind==='finish'||m.kind==='out'),first=ms[0]?.tick??0,name=`${cls.name} ${r.sit.start.pos} ${r.sit.rider.name}`,stage=r.sit.class.stage
  // Whoever comes in is introduced, by name, before anything else is said.
  const hello=r.talk.said[0];sure(hello?.group==='who'&&hello.text.includes(r.sit.rider.name)&&hello.text.includes(r.sit.horse.name),`${name} is not introduced: ${hello?.text}`)
  let before=-Infinity
  for(const s of r.talk.said){
   // One voice at a time.
   sure(s.at>=before,`${name}: two at once at ${s.at}: ${s.text}`);before=s.until;sure(s.until>s.at)
   // Nobody talks over the last strides, the take-off or the landing.
   if(s.at>=first)for(const j of r.reader.jumps){const from=j.lift-.5*120,to=j.land||j.lift+90;sure(s.until<=from||s.at>=to,`${name}: over ${j.label} (${j.lift}–${j.land}), ${s.at}–${s.until}: ${s.text}`)}
   const jumps=r.reader.jumps.filter(j=>j.land&&j.land<=s.at),down=jumps.filter(j=>j.down),last=jumps.at(-1),over=!!end&&s.at>=end.tick
   const named=[...s.text.matchAll(/\b(\d+[A-C]?)\b/g)].map(q=>down.filter(j=>j.label===q[1]).at(-1)).find(Boolean),of=s.group==='later'||s.group==='recap'?named??down.at(-1):last
   const next=r.reader.jumps.find(j=>j.lift>s.at),m=ms.filter(q=>q.tick<=s.at).at(-1)
   // A stop in between, and the next jump is not the one that was meant.
   const c:Ctx={r,s,t:s.text,jumps,last,next:next&&!ms.some(q=>q.kind==='stop'&&q.tick>s.at&&q.tick<next.lift)?next:undefined,of,down,m,went:s.on==='after'&&over?[...r.sit.went,{name:r.sit.rider.name,horse:r.sit.horse.name,nation:r.sit.rider.nation,faults:end!.faults,time:Math.round(end!.clock*100)/100,...(end!.kind==='out'?{out:true}:{})}]:r.sit.went,cls,...(over?{end}:{}),falls:falls[stage]}
   const half=s.id.includes('/')
   for(const q of rules){const x=q.when(c);if(!x)continue;if(half&&q.name!=='the slot is filled'&&s.group!=='later')continue;ran[q.name]=(ran[q.name]??0)+1;sure(q.check(c,x as RegExpExecArray),`${name}, ${(s.at/120).toFixed(1)} s, rule "${q.name}": ${s.text}  [${s.id}] ${of?JSON.stringify({label:of.label,plane:of.plane,leg:of.leg,strides:of.strides,walked:of.walked,balance:of.balance,aid:of.aid,radius:of.radius}):''}`)}
   // She, he and they belong to this rider and to this horse.
   const p=r.sit.rider.pronoun??pronounOf(r.sit.rider.name),h=r.sit.horse.sex==='mare'?'she':'he',words_=s.text.toLowerCase()
   if(!/ask a mare|mares|of them|anybody/.test(words_))for(const [w,q] of [['she','she'],['her','she'],['he','he'],['his','he'],['him','he']] as const)if(new RegExp(`\\b${w}\\b`).test(words_))sure(q===p||q===h||r.sit.went.some(z=>s.text.includes(z.name)),`${name}: who is ${w}? ${s.text}`)
  }
  // No subject twice in a round.
  const topics=r.talk.said.filter(s=>!s.id.includes('/')).flatMap(s=>en.lines.find(l=>l.id===s.id)!.topic?.split(' ')??[]);sure(new Set(topics).size===topics.length,`${name}: twice about ${topics.filter((t,i)=>topics.indexOf(t)!==i)}`)
  for(const j of r.reader.jumps)if(j.down||j.wet)falls[stage][j.gate]=(falls[stage][j.gate]??0)+1
  if(end?.kind==='finish')shares.push(share(r))
  // The same seed and the same moments, all at once and tick by tick.
  if(r.sit.start.pos%6===1){
   const copy=comment(en,r.course,r.sit,r.seed,ms,structuredClone(r.before),14,rest(r.sit));assert.deepEqual(copy.said,r.talk.said)
   const run=again(r.ride),live=new Reader(r.course),talk=new Commentary(en,r.course,r.sit,r.seed,structuredClone(r.before));talk.enter(14)
   while(!run.finished&&run.s[0]<r.ride.ticks){run.step(empty(),e=>live.event(e,run.s));live.step(run.s);talk.hear(live.take(),run.s[0])}
   talk.hear([],(ms.at(-1)?.tick??0)+60);talk.after(rest(r.sit));assert.deepEqual(talk.said,r.talk.said)
  }
 }
 for(const stage of ['first','jumpoff'])sure(!!cls.rounds.filter(r=>r.sit.class.stage===stage).at(-1)?.talk.said.some(s=>/^board\.cz/.test(s.id)),`Nobody closes the ${stage}`)
 const mean=shares.reduce((n,v)=>n+v,0)/shares.length;return {mean,shares,used:new Set(every.map(([s])=>s.id.split('/')[0])).size}
}
const plans:Plan[]=[{site:1,seed:11},{site:0,seed:12,tight:.93},{site:4,seed:13,light:'evening',weather:'dry'},{site:8,seed:21,tall:155},{site:14,seed:14,weather:'rain'}]
for(const p of process.env.FULL?plans:plans.slice(0,3)){
 const c=grandPrix(en,p),{mean,shares,used}=check(c),low=shares.filter(v=>v<.25).length
 console.log(`${c.name}: ${c.rounds.length} rounds, ${c.off.length} in the jump-off, ${used} lines, speech ${Math.round(mean*100)}% (${Math.round(Math.min(...shares)*100)} to ${Math.round(Math.max(...shares)*100)}), below a quarter ${low}`)
 sure(mean>.33&&mean<.5,`Share of speech ${mean}`);sure(low<=4,`${low} silent rounds`)
}
assert.ok(!wrong.length,wrong.length+' lines do not hold:\n'+wrong.join('\n'))
// Every rule had something to look at.
if(process.env.SAY)console.log(ran)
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

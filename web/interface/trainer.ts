// What Hanneke Boswinkel says after a round. She says one thing: the one that
// would have gained most. The same mistake at several fences is a pattern and
// comes before a single fault. Each sentence stands on numbers out of this
// round, and one whose number is missing is not said.
import type {Course} from '../../content/courses'
import {Ends} from '../../content/ride-events'
import type {Account,Jump,Section} from './account'
import {given,mostly} from './legs'
import {counted,tr} from '../../content/text'
import {instead,near,phrase,type Why} from './verdict'
export const trainer='Hanneke Boswinkel'
// Causes that ask for the same thing next time.
export type Matter='early'|'late'|'unasked'|'leg'|'beat'|'behind'|'ahead'|'mouth'|'turn'|'landing'|'balance'|'fast'|'slow'|'line'|'narrow'|'angle'|'deep'|'forward'|'long'|'tired'|'height'|'impulsion'|'ground'|'sight'|'trust'|'rider'|'leaning'|'heat'
const matters:Partial<Record<Why,Matter>>={early:'early',stride:'early',aid:'early',late:'late',unasked:'unasked',leg:'leg',behind:'behind',ahead:'ahead',leaning:'leaning',mouth:'mouth',turn:'turn',landing:'landing',balance:'balance',fast:'fast',slow:'slow',spread:'slow',line:'line',narrow:'narrow',angle:'angle',deep:'deep',wide:'forward',inside:'forward',long:'long',distance:'deep',tired:'tired',height:'height',impulsion:'impulsion',ground:'ground',sight:'sight',trust:'trust',rider:'rider',heat:'heat'}
export type Facts={
 what:string,fence:string,fences:string,horse:string,why:string
 before?:string,after?:string,pace?:string,asked?:string,side?:string,where?:string,straight?:string,out?:string,soon?:string,close?:string,since?:string,touched?:string,height?:string,spread?:string,far?:string,half?:string
 gap?:string,seconds?:string,metres?:string,extra?:string,mean?:string,loss?:string,over?:string,stops?:string,spare?:string
 met?:string,all?:string,most?:string // his legs in the strides of the round, and what was wrong with most of the others
 left?:string  // seconds beside the line
 solid?:string // a fence across the country, where nothing falls
 alone?:string // the horse found the distance, because the rider left it to him
}
type Kind='one'|'many'|'near'|'luck'|'lucks'|'behind'|'clear'|'open'|'once'|'out'|'wrong'|'finish'|'clock'|'left'|'overtime'|'order'
type Say={id:string,on:Matter|'',kind:Kind,need:(keyof Facts)[],text:(f:Record<keyof Facts,string>)=>string}
const list:Say[]=[]
const add=(kind:Kind,on:Matter|'',need:string,text:Say['text'])=>list.push({id:kind+(on&&'-'+on)+list.filter(q=>q.kind===kind&&q.on===on).length,on,kind,need:need?need.split(' ') as (keyof Facts)[]:[],text})
// `one`: a fault. What fell, why, what to do. `near`: nothing fell, but nearly.
// `many`: the same at several fences. She says a thing the same way each time.
// Asked too soon or too late, or not at all.
add('one','early','soon',f=>tr`${f.what} at ${f.fence}. You asked ${f.soon} s too soon. Wait for the last stride.`)
add('one','early','out',f=>tr`${f.what} at ${f.fence}. You asked ${f.out} m out. Wait for the last stride.`)
add('near','early','out',f=>tr`You asked for ${f.fence} from ${f.out} m. Wait one more stride.`)
add('many','early','',f=>tr`Too soon at ${f.fences}. Wait for the last stride.`)
add('one','late','close',f=>tr`${f.what} at ${f.fence}. You asked late and got ${f.close} too close. One beat sooner.`)
add('one','late','',f=>tr`${f.what} at ${f.fence}. You asked too late. One beat sooner.`)
add('many','late','',f=>tr`Late at ${f.fences}. Ask one beat sooner.`)
add('one','unasked','',f=>tr`${f.what} at ${f.fence}. No squeeze. Squeeze on the last stride.`)
add('many','unasked','',f=>tr`No squeeze at ${f.fences}. Squeeze on the last stride.`)
// From version 25 on: the leg to the end, and the body over the fence.
add('one','leg','',f=>tr`${f.what} at ${f.fence}. Without your leg in the last stride ${f.horse} jumped lower. Keep squeezing until take-off.`)
add('near','leg','',f=>tr`Without your leg in the last stride ${f.horse} jumped lower at ${f.fence}. Keep squeezing.`)
add('many','leg','',f=>tr`Without your leg in the last stride ${f.horse} jumped lower at ${f.fences}. Keep squeezing.`)
add('one','behind','',f=>tr`${f.what} at ${f.fence}. You leaned forward too late. Lean forward as ${f.horse} takes off.`)
add('near','behind','',f=>tr`You leaned forward too late at ${f.fence}. Lean forward as ${f.horse} takes off.`)
add('many','behind','',f=>tr`You leaned forward too late at ${f.fences}. Lean forward as ${f.horse} takes off.`)
add('one','ahead','',f=>tr`${f.what} at ${f.fence}. You leaned forward before the take-off. Wait for ${f.horse}.`)
add('near','ahead','',f=>tr`You leaned forward too soon at ${f.fence}. Wait for ${f.horse}.`)
add('many','ahead','',f=>tr`You leaned forward too soon at ${f.fences}. Wait one beat longer.`)
add('one','mouth','',f=>tr`${f.what} at ${f.fence}. You pulled the reins in the air. Loosen both.`)
add('near','mouth','',f=>tr`You pulled the reins over ${f.fence}. Loosen both.`)
add('many','mouth','',f=>tr`You pulled the reins in the air at ${f.fences}. Loosen both.`)
// His legs beside the beat: what is behind most of the rest, where they were his own.
const legs=(f:Record<keyof Facts,string>)=>tr`${f.met} of ${f.all} squeezes met the stride.`
add('one','beat','met most',f=>tr`${f.what} at ${f.fence}. ${legs(f)} ${f.most}`)
add('many','beat','met most',f=>`${legs(f)} ${f.most}`)
// The canter: the turn, the landing before, balance, pace.
add('one','turn','straight',f=>tr`${f.what} at ${f.fence}. Only ${f.straight} m straight after the turn. Ride the turn wider.`)
add('one','turn','',f=>tr`${f.what} at ${f.fence}. You lost the balance in the turn. Sit back before you turn.`)
add('near','turn','',f=>tr`Unbalanced out of the turn to ${f.fence}. Sit back before you turn.`)
add('many','turn','',f=>tr`Unbalanced out of the turns to ${f.fences}. Sit back before you turn.`)
add('one','landing','before since',f=>tr`${f.what} at ${f.fence}. The canter was still flat, ${f.since} s after ${f.before}. Sit back as soon as you land.`)
add('near','landing','before',f=>tr`Flat from ${f.before} to ${f.fence}. Sit back as soon as you land.`)
add('many','landing','',f=>tr`Still flat from the fence before at ${f.fences}. Sit back as soon as you land.`)
add('one','balance','',f=>tr`${f.what} at ${f.fence}. ${f.horse} was off balance. Pull both reins three strides before it, then let go.`)
add('near','balance','',f=>tr`Off balance at ${f.fence}. Pull both reins three strides before it, then let go.`)
add('many','balance','',f=>tr`Off balance at ${f.fences}. Pull both reins six strides before it, then let go.`)
add('one','fast','pace asked',f=>tr`${f.what} at ${f.fence}. ${f.pace} m/min, the course asks ${f.asked}. Sit back and slow down.`)
add('near','fast','pace asked',f=>tr`${f.pace} m/min to ${f.fence}, the course asks ${f.asked}. Sit back and slow down.`)
add('many','fast','pace asked',f=>tr`Too fast to ${f.fences}, up to ${f.pace} m/min. The course asks ${f.asked}.`)
add('one','slow','spread pace',f=>tr`${f.what} at ${f.fence}. It is ${f.spread} wide and you came at ${f.pace} m/min. Squeeze more out of the turn.`)
add('one','slow','pace',f=>tr`${f.what} at ${f.fence}. ${f.pace} m/min is too slow. Squeeze more out of the turn.`)
add('near','slow','pace',f=>tr`${f.pace} m/min to ${f.fence} is too slow. Squeeze more out of the turn.`)
add('many','slow','',f=>tr`Too slow to ${f.fences}. Squeeze more out of the turn.`)
add('one','impulsion','',f=>tr`${f.what} at ${f.fence}. No power in the canter. Squeeze and pull before the turn, then let go.`)
add('near','impulsion','',f=>tr`No power to ${f.fence}. Squeeze and pull before the turn, then let go.`)
add('many','impulsion','',f=>tr`No power to ${f.fences}. Squeeze and pull before the turn, then let go.`)
// The line.
add('one','line','side where',f=>tr`${f.what} at ${f.fence}. ${f.side} ${f.where} of the middle. Look at the fence while you turn.`)
add('near','line','side where',f=>tr`${f.side} ${f.where} of the middle at ${f.fence}. Look at the fence while you turn.`)
add('many','line','side',f=>tr`Off the middle at ${f.fences}, by up to ${f.side}. Look at the fence while you turn.`)
add('one','angle','straight',f=>tr`${f.what} at ${f.fence}. Crooked, with ${f.straight} m to straighten. Ride the turn wider.`)
add('one','angle','',f=>tr`${f.what} at ${f.fence}. You came at an angle. Ride the turn wider.`)
add('near','angle','',f=>tr`Crooked to ${f.fence}. Ride the turn wider.`)
add('many','angle','',f=>tr`Crooked to ${f.fences}. Ride the turn wider.`)
// The distance. Whoever left it to the horse hears that it was the horse.
add('one','deep','alone',f=>tr`${f.what} at ${f.fence}. ${f.horse} chose the take-off and came too close.`)
add('many','deep','alone',f=>tr`Too close at ${f.fences}. ${f.horse} chose the take-off.`)
add('one','long','alone',f=>tr`${f.what} at ${f.fence}. ${f.horse} chose the take-off and took off too soon.`)
add('many','long','alone',f=>tr`Too far off at ${f.fences}. ${f.horse} chose the take-off.`)
add('one','deep','close',f=>tr`${f.what} at ${f.fence}. ${f.close} too close. Make the last six strides shorter.`)
add('near','deep','close',f=>tr`${f.close} too close at ${f.fence}. Make the last six strides shorter.`)
add('many','deep','',f=>tr`Too close at ${f.fences}. Make the last six strides shorter.`)
// A wide fence, or the second part of a combination: what was missing is the canter.
add('one','forward','why',f=>tr`${f.what} at ${f.fence}. Too close. ${f.why}`)
add('one','long','far',f=>tr`${f.what} at ${f.fence}. ${f.far} too far off. Make the last six strides longer, or fit in one more.`)
add('near','long','far',f=>tr`${f.far} too far off at ${f.fence}. Make the last six strides longer, or fit in one more.`)
add('many','long','',f=>tr`Too far off at ${f.fences}. Make the last six strides longer, or fit in one more.`)
// The horse and the ground.
add('one','tired','half',f=>tr`${f.what} at ${f.fence}. ${f.horse} was tired. You rode the first half at ${f.half} m/min. Slower.`)
add('one','tired','',f=>tr`${f.what} at ${f.fence}. ${f.horse} was tired. Ride the first half slower.`)
add('near','tired','',f=>tr`${f.horse} was tired at ${f.fence}. Ride the first half slower.`)
add('many','tired','',f=>tr`${f.horse} was tired at ${f.fences}. Ride the first half slower.`)
add('one','height','height',f=>tr`${f.what} at ${f.fence}, ${f.height}. You rode it right. The same again.`)
add('many','height','',f=>tr`You rode ${f.fences} right. They are high for ${f.horse}. The same again.`)
add('one','ground','',f=>tr`${f.what} at ${f.fence}. The ground is cut up there. Take shorter strides and stay off the track.`)
add('one','sight','',f=>tr`${f.what} at ${f.fence}. ${f.horse} was looking at it. Squeeze when the ears go forward.`)
add('one','trust','',f=>tr`${f.what} at ${f.fence}. ${f.horse} does not trust it. Jump an easy one first.`)
add('one','rider','',f=>tr`${f.what} at ${f.fence}. You were not back in the saddle. Sit still for three strides, then ride on.`)
add('one','leaning','',f=>tr`${f.what} at ${f.fence}. You were leaning forward already and went over the neck. Wait until the horse leaves the ground.`)
add('one','heat','',f=>tr`${f.what} at ${f.fence}. ${f.horse} was too hot. Loosen the reins before the turn.`)
// A fault whose numbers are missing: a stop has no take-off to measure. It is named all
// the same, or she would talk about a rail that stayed.
add('one','','why',f=>tr`${f.what} at ${f.fence}. ${f.why}`)
add('one','','',f=>tr`${f.what} at ${f.fence}.`)
// Across the country nothing shakes and nothing falls.
add('luck','','solid',f=>tr`${f.fence} touched, and it is solid. ${f.why}`)
add('lucks','','solid',f=>tr`${f.fences} touched, and they are solid. ${f.why}`)
// A rail that shook and stayed.
add('luck','','touched',f=>tr`${f.fence} rattled. ${f.touched} lower and it falls. ${f.why}`)
add('luck','','',f=>tr`${f.fence} rattled and stayed. ${f.why}`)
add('lucks','','',f=>tr`${f.fences} rattled and stayed. ${f.why}`)
// The clock.
add('behind','','gap extra before after',f=>tr`${f.gap} s behind. You rode ${f.extra} m too many, most of them from ${f.before} to ${f.after}. Turn sooner there.`)
add('behind','','gap seconds before after mean',f=>tr`${f.gap} s behind. You took ${f.seconds} s from ${f.before} to ${f.after}, the leader’s pace gives ${f.mean}. Ride on there.`)
add('behind','','gap loss before after',f=>tr`${f.gap} s behind. From ${f.before} to ${f.after} you have been ${f.loss} s quicker before.`)
add('behind','','gap spare',f=>tr`${f.gap} s behind. You had ${f.spare} to spare at ${f.fence}. Turn shorter to it.`)
add('overtime','','over seconds metres before after',f=>tr`${f.over} for the time. You took ${f.seconds} s for the ${f.metres} m from ${f.before} to ${f.after}. Ride on there.`)
add('overtime','','over extra',f=>tr`${f.over} for the time. You rode ${f.extra} m too many. Turn shorter.`)
add('overtime','','over asked',f=>tr`${f.over} for the time. The course asks ${f.asked} m/min. Ride on after the landing.`)
// Clear. What nearly fell, or nothing.
add('open','','spare',f=>tr`Only ${f.spare} to spare at ${f.fence}. Ride that one the same and turn shorter to the others.`)
add('clear','','spare',f=>tr`Only ${f.spare} to spare at ${f.fence}.`)
// An early end.
add('once','','why',f=>tr`${f.fence} again. ${f.why}`)
add('out','','stops why',f=>tr`${f.stops} stops at ${f.fence}. ${f.why}`)
add('out','','why',f=>tr`Out at ${f.fence}. ${f.why}`)
add('wrong','','',f=>tr`Wrong fence after ${f.fence}. Walk the course again.`)
add('order','','fence before mean',f=>tr`You jumped ${f.fence} before ${f.before}. That alone is ${f.mean} faults. The numbers stand beside the fences.`)
// Whoever did not find the next fence has made no other mistake.
add('left','','left',f=>tr`${f.left} s beside the line. Turn as soon as you see the next number, or let ${f.horse} follow the line, under Assists.`)
add('clock','','',f=>tr`Twice the time allowed at ${f.fence}. Ride on after a mistake.`)
add('finish','','',f=>tr`You finished after ${f.fence}. There were more fences.`)
export const sentences=list
// What a fault is called at the rail.
const called:Partial<Record<Jump['word'],string>>={rail:tr`Rail`,log:tr`Log`,water:tr`Water`,hit:tr`Hit`,stop:tr`Stop`,out:tr`Run-out`}
export const cm=(m:number)=>tr`${Math.round(Math.abs(m)*100)}\u00a0cm`
export const listed=(l:string[])=>l.length<2?l[0]??'':tr`${l.slice(0,-1).join(', ')} and ${l.at(-1)!}`
export const perMinute=(v:number)=>String(Math.round(v*60))
// A fence at the beginning of a sentence.
const cap=(s:string)=>s.replace(/(^|[.?:] )(\p{Ll})/gu,(_,a,b)=>a.includes(':')?a+b:a+b.toUpperCase())
export type Scene={course:Course,horse:string,status:number,time:number,limit:number,lesson:number
 place?:number,gap?:number,pace?:number,waiting?:boolean,early?:boolean
 left?:number   // seconds beside the line
 alone?:boolean} // the help finds the distance
// Where most of the time went, against somebody's average pace over the course.
export function costliest(a:Account,pace:number,by:'ridden'|'seconds'='seconds'):Section|undefined{
 // The way to the finish is short and always a little slow. It has to earn it.
 const cost=(q:Section)=>(by==='ridden'?q.ridden-q.planned:q.seconds-q.planned/pace)-(q.to==='F'?.6:0)
 return [...a.sections].sort((p,q)=>cost(q)-cost(p))[0]
}
const spot=(n:string)=>n==='S'?tr`the start`:n==='F'?tr`the finish`:n
// Everything that may be said about one jump and the others like it.
function factsOf(a:Account,s:Scene,js:Jump[]):Facts{
 const j=js[0],g=j&&s.course.g[j.index],names=[...new Set(js.map(q=>q.fence))],n=(v:number|undefined,d=0)=>v===undefined?undefined:v.toFixed(d)
 const worst=(f:(q:Jump)=>number|undefined,sign=1)=>{const l=js.map(f).filter((v):v is number=>v!==undefined);return l.length?sign*Math.max(...l.map(v=>v*sign)):undefined}
 const off=worst(q=>q.off===undefined?undefined:Math.abs(q.off)),side=worst(q=>q.side===undefined?undefined:Math.abs(q.side))
 const half=a.jumps.slice(0,Math.ceil(a.jumps.length/2)).filter(q=>q.pace)
 const f:Facts={what:j&&called[j.word]||'',fence:j?.fence??'',fences:enumerate(names,js),horse:s.horse,why:j&&!(s.alone&&['deep','wide','inside','long','distance'].includes(j.why))?instead(j.why):'',...(s.alone?{alone:'1'}:{}),...(s.course.mode===2?{solid:'1'}:{}),...(s.left&&s.left>15?{left:s.left.toFixed(0)}:{})}
 if(!j||!g)return f
 f.before=j.before;f.asked=perMinute(a.asked)
 f.pace=j.pace===undefined?undefined:perMinute(js.length>1&&matters[j.why]==='fast'?worst(q=>q.pace)!:j.pace)
 if(side!==undefined&&side>=.1){f.side=cm(side);f.where=(j.side??0)<0?tr`left`:tr`right`}
 if(j.straight!==undefined&&j.turn)f.straight=n(Math.max(1,j.straight))
 const out=worst(q=>q.out);if(out)f.out=n(out,1)
 if(j.early)f.soon=n(j.early,1)
 if(off!==undefined&&off>=.05){if((j.off??0)<0)f.close=cm(off);else f.far=cm(off)}
 if(j.since!==undefined)f.since=n(j.since,1)
 if(j.touched!==undefined&&!j.faults)f.touched=tr`${Math.max(1,Math.round((.031-j.touched)*1000))}\u00a0mm`
 if(g.h&&g.k!==2)f.height=tr`${g.h.toFixed(2)}\u00a0m`
 if(g.l>.01&&g.k===1)f.spread=tr`${g.l.toFixed(2)}\u00a0m`
 if(half.length>2)f.half=perMinute(half.reduce((t,q)=>t+q.pace!,0)/half.length)
 return f
}
// In the order of the course, and never more than five numbers in a row.
function enumerate(names:string[],js:Jump[]){
 const shown=js.filter((q,i)=>js.findIndex(p=>p.fence===q.fence)===i).slice(0,names.length>5?4:5).sort((a,b)=>a.index-b.index).map(q=>q.fence),more=names.length-shown.length
 return more?tr`${shown.join(', ')} and ${more} more`:listed(shown)
}
// What cost something. A pole that shook and stayed is no fault, and where fences have fallen
// she speaks of those and of no other.
const dear=(j:Jump)=>!!j.faults||j.word==='stop'||j.word==='out'||j.word==='hit'
// The other fences that fell, each with its own reason in a few words.
function others(a:Account,named:Jump[]){
 const left=a.jumps.filter((j,i)=>dear(j)&&!named.some(q=>q.index===j.index)&&a.jumps.findIndex(q=>dear(q)&&q.index===j.index)===i),short=(t:string)=>t.charAt(0).toLowerCase()+t.slice(1)
 const cause=(j:Jump)=>{const t=phrase(j.why),by=j.off!==undefined&&Math.abs(j.off)>=.05&&(j.why==='deep'||j.why==='long')?cm(j.off)+' ':'';return t&&left.length<4?` (${by}${short(t)})`:''}
 const rails=left.filter(j=>j.word==='rail'),rest=left.filter(j=>j.word!=='rail'),list=(l:string[])=>listed(l.length>5?[...l.slice(0,4),tr`${l.length-4} more`]:l),why=new Set(rails.map(cause)),
  // One reason for all of them is said once.
  down=why.size===1?list(rails.map(j=>j.fence))+[...why][0]:list(rails.map(j=>j.fence+cause(j)))
 return [down&&(named.some(j=>j.word==='rail')?tr`Also down: ${down}.`:tr`Down: ${down}.`),rest.length?tr`Also: ${list(rest.map(j=>tr`${short(called[j.word]??called.rail!)} at ${j.fence}`+cause(j)))}.`:''].filter(Boolean).join(' ')
}
// The same mistake where nothing fell: it makes a habit out of one rail.
function alike(a:Account,js:Jump[]){
 const m=matters[js[0].why],same=m?a.jumps.filter(j=>!dear(j)&&matters[j.why]===m&&!js.some(q=>q.index===j.index)):[]
 return same.length&&new Set(js.map(j=>j.index)).size<3?tr`The same at ${enumerate([...new Set(same.map(j=>j.fence))],same)}, where nothing fell.`:''
}
const usable=(q:Say,f:Facts)=>q.need.every(k=>k in f?f[k]!==undefined&&f[k]!=='':false)
export type Said={id:string,text:string,matter:string,jumps:Jump[]}
// The matter that cost most. A fault counts what it cost, a rail that only
// shook a third of that, a jump with too little room a fifth.
export function weigh(a:Account){
 const by=new Map<Matter,{cost:number,jumps:Jump[]}>()
 for(const j of a.jumps){
  const m=matters[j.why];if(!m)continue
  const q=by.get(m)??{cost:0,jumps:[]};q.jumps.push(j);by.set(m,q)
  q.cost+=j.faults||(j.word==='stop'||j.word==='out'||j.word==='hit'?8:j.word==='lucky'?1.3:.8)
 }
 // The dearest first, and in a tie the one that comes first.
 return [...by].map(([matter,q])=>({matter,...q,jumps:[...q.jumps].sort((x,y)=>y.faults-x.faults||Number(y.word==='lucky')-Number(x.word==='lucky')||x.tick-y.tick),cost:q.cost*(new Set(q.jumps.map(j=>j.index)).size>1?1.6:1)})).sort((x,y)=>y.cost-x.cost)
}
const canters=new Set<Matter|''>(['impulsion','slow','deep','forward','long','leg','balance','tired']),most={soon:tr`Mostly too soon: wait for the third beat.`,late:tr`Mostly too late: one beat sooner.`,held:tr`Mostly held too long: a short tap.`}
// Every way to say the thing that matters, best kind first.
export function choices(a:Account,s:Scene):{kinds:[Kind,Matter|''][],facts:Facts,jumps:Jump[]}[]{
 const out:{kinds:[Kind,Matter|''][],facts:Facts,jumps:Jump[]}[]=[],last=a.jumps.at(-1),room=(j:Jump)=>Math.min(j.fore??9,j.hind??9)
 const tight=a.jumps.filter(j=>!j.faults&&room(j)<9).sort((x,y)=>room(x)-room(y))[0]
 const plain=(js:Jump[],more:Partial<Facts>,...kinds:[Kind,Matter|''][])=>out.push({kinds,facts:{...factsOf(a,s,js),...more},jumps:js})
 const between=(q:Section|undefined,pace:number):Partial<Facts>=>!q?{}:{before:spot(q.from),after:spot(q.to),seconds:q.seconds.toFixed(1),metres:q.ridden.toFixed(0),mean:(q.planned/pace).toFixed(1)}
 if(s.lesson>=0&&!a.done)return plain(last?[last]:[],{},['once','']),out
 if(s.status===Ends.Retired)return out
 if(s.status===Ends.WrongFence)return plain(last?[last]:[],{},[s.early?'finish':'wrong','']),out
 const top=weigh(a),paidFor=new Set(top.filter(q=>q.jumps.some(dear)).map(q=>q.matter))
 // Only what fell weighs here. The poles that shook decide between two that cost the same.
 const fault=weigh({...a,jumps:a.jumps.filter(dear)}).sort((x,y)=>y.cost-x.cost||top.findIndex(q=>q.matter===x.matter)-top.findIndex(q=>q.matter===y.matter))
 if(!a.done){
  const stops=last?a.jumps.filter(j=>j.index===last.index&&(j.word==='stop'||j.word==='out')):[]
  // The first stop is the one that began it.
  if(s.status===Ends.TimeLimit&&(last||s.left))plain(last?[last]:[],{},['left',''],...(last?[['clock','']] as [Kind,Matter|''][]:[]))
  else if(last)plain([stops[0]??last],stops.length>1?{stops:String(stops.length)}:{},['out',''])
  return out
 }
 // What the clock took. It only leads when nothing fell.
 const clock=()=>{
  // Metres are only blamed if they cost a good part of what is missing: four of them are
  // half a second and not the reason for being six seconds late across the country.
  const pace=s.pace??a.asked,late=a.timeFaults?a.seconds-s.course.limit:s.gap??0,longer=a.extra>=4&&a.extra/pace>=late/3?{extra:a.extra.toFixed(0)}:{},q=costliest(a,pace,'extra' in longer?'ridden':'seconds')
  const slow=q&&q.seconds>q.planned/pace+.1?between(q,pace):{before:q&&spot(q.from),after:q&&spot(q.to)}
  if(a.timeFaults)plain([],{over:counted(+a.timeFaults.toFixed(1),'fault'),asked:perMinute(a.asked),...longer,...slow},['overtime',''])
  else if(s.gap&&s.gap>0)plain([],{gap:s.gap.toFixed(2),...(tight&&room(tight)>.15?{fence:tight.fence,spare:cm(room(tight))}:{}),...longer,...slow,...lost()},['behind',''])
 }
 const lost=():Partial<Facts>=>{
  const q=a.sections.filter(q=>q.best!==undefined).sort((x,y)=>(y.seconds-y.best!)-(x.seconds-x.best!))[0]
  return q&&q.seconds-q.best!>.15?{loss:Math.min(s.gap??9,q.seconds-q.best!).toFixed(2),...(a.extra<4?{before:spot(q.from),after:spot(q.to)}:{})}:{}
 }
 // Legs that miss the stride leave the canter empty, and an empty canter finds no distance.
 const l=a.legs,flat=l&&given(l)>20&&l.met<.7*given(l)?fault.filter(q=>canters.has(q.matter)).flatMap(q=>q.jumps):[]
 const said=l&&{met:String(l.met),all:String(given(l)),most:most[mostly(l)]}
 if(said&&flat.length)plain(flat,said,[new Set(flat.map(j=>j.index)).size>1?'many':'one','beat'])
 // Where the horse found the distance himself, nobody rode him too quietly to it.
 const on=(m:Matter):Matter=>s.alone&&m==='forward'?'deep':m
 if(a.order)plain([],{fence:a.order.jumped,before:a.order.due,mean:String(a.order.cost)},['order',''])
 const pattern=(q:ReturnType<typeof weigh>[number])=>new Set(q.jumps.map(j=>j.index)).size
 for(const q of fault){
  const first=q.jumps[0],n=pattern(q)
  plain(n>1?q.jumps:[first],{},...(n>1?[['many',on(q.matter)]] as [Kind,Matter][]:[]),['one',on(q.matter)],['one',''])
 }
 const unnamed=a.jumps.filter(j=>j.faults&&!matters[j.why]).sort((x,y)=>y.faults-x.faults)[0],off=said&&!fault.length&&given(l!)>20&&l!.met<.3*given(l!)
 // Who hardly ever meets the stride hears it after a clear round too: it costs him a quarter of a minute, and every pole that rattled. And it is
 // the best that can be said about a pole that fell for no reason of its own.
 if(said&&off)plain(unnamed?[unnamed]:[],said,[unnamed?'one':'many','beat'])
 if(unnamed)plain([unnamed],{},['one',''])
 const lucky=a.jumps.filter(j=>j.word==='lucky'&&!j.faults)
 const luck=()=>{
  if(lucky.length>1){const m=top.find(q=>q.jumps.some(j=>lucky.includes(j))),why=m?.jumps.find(j=>lucky.includes(j))??lucky[0];plain(lucky,{why:instead(why.why)},['lucks',''])}
  else if(lucky.length)plain(lucky,{},['luck',''])
 }
 // Rails that stayed cost nothing, seconds over the time did.
 const paid=a.timeFaults>0&&!fault.length&&s.lesson<0;if(paid)clock()
 if(lucky.length>1||s.waiting)luck()
 if(!paid&&!fault.length&&s.lesson<0)clock()
 if(!out.length)luck()
 for(const q of top.filter(q=>!paidFor.has(q.matter))){const n=pattern(q);if(n>2||!s.waiting&&s.place!==1)plain(n>1?q.jumps:[q.jumps[0]],{},...(n>1?[['many',on(q.matter)]] as [Kind,Matter][]:[]),['near',on(q.matter)])}
 // With a hand to spare everywhere there is nothing to say about it.
 if(a.clear&&tight&&room(tight)<=near)plain([tight],{spare:cm(room(tight))},[s.waiting?'open':'clear',''])
 return out
}
// The first sentence whose facts are all there, about the thing that cost most.
// If there is none she says nothing.
export function speak(a:Account,s:Scene):Said|undefined{
 for(const c of choices(a,s))for(const [kind,on] of c.kinds){
  const q=list.find(q=>q.kind===kind&&q.on===on&&usable(q,c.facts))
  if(!q)continue
  // The share of the legs names no fence of its own.
  const rest=a.done&&c.jumps.some(dear)?others(a,q.on==='beat'&&q.kind==='many'?[]:c.jumps)||(q.kind==='one'||q.kind==='many'?alike(a,c.jumps):''):''
  return {id:q.id,text:[cap(q.text(c.facts as Record<keyof Facts,string>)).trim(),rest].filter(Boolean).join(' '),matter:on||kind,jumps:c.jumps}
 }
}

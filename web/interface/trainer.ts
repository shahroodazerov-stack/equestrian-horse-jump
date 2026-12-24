// What Hanneke Boswinkel says after a round. She says one thing: the one that
// would have gained most. The same mistake at several fences is a pattern and
// comes before a single fault. Each sentence stands on numbers out of this
// round, and one whose number is missing is not said.
import type {Course} from '../../content/courses'
import {Ends} from '../../content/ride-events'
import type {Account,Jump,Section} from './account'
import {counted,tr} from '../../content/text'
import {instead,type Why} from './verdict'
export const trainer='Hanneke Boswinkel'
// Causes that ask for the same thing next time.
export type Matter='early'|'late'|'unasked'|'leg'|'behind'|'ahead'|'mouth'|'turn'|'landing'|'balance'|'fast'|'slow'|'line'|'angle'|'deep'|'long'|'tired'|'height'|'impulsion'|'ground'|'sight'|'trust'|'rider'|'heat'
const matters:Partial<Record<Why,Matter>>={early:'early',stride:'early',aid:'early',late:'late',unasked:'unasked',leg:'leg',behind:'behind',ahead:'ahead',mouth:'mouth',turn:'turn',landing:'landing',balance:'balance',fast:'fast',slow:'slow',spread:'slow',line:'line',angle:'angle',deep:'deep',long:'long',distance:'deep',tired:'tired',height:'height',impulsion:'impulsion',ground:'ground',sight:'sight',trust:'trust',rider:'rider',heat:'heat'}
export type Facts={
 fence:string,fences:string,count:string,Count:string,Times:string,horse:string,why:string
 before?:string,after?:string,pace?:string,asked?:string,balance?:string,side?:string,where?:string,straight?:string,out?:string,soon?:string,close?:string,since?:string,strides?:string,spare?:string,touched?:string,height?:string,spread?:string,oxer?:string,far?:string,half?:string
 gap?:string,seconds?:string,metres?:string,extra?:string,mean?:string,loss?:string,time?:string,inside?:string,over?:string,place?:string,stops?:string
}
type Kind='one'|'many'|'stop'|'near'|'luck'|'lucks'|'behind'|'gold'|'slowly'|'win'|'clear'|'open'|'lesson'|'once'|'retired'|'out'|'wrong'|'finish'|'clock'|'overtime'
type Say={id:string,on:Matter|'',kind:Kind,need:(keyof Facts)[],text:(f:Record<keyof Facts,string>)=>string}
const list:Say[]=[]
const add=(kind:Kind,on:Matter|'',need:string,text:Say['text'])=>list.push({id:kind+(on&&'-'+on)+list.filter(q=>q.kind===kind&&q.on===on).length,on,kind,need:need?need.split(' ') as (keyof Facts)[]:[],text})
// Asked too soon.
add('one','early','out soon',f=>tr`At ${f.fence} you asked ${f.out} metres before the take-off. That is ${f.soon} seconds too soon. Wait for the last stride, then ask.`)
add('one','early','out',f=>tr`The leg came too soon at ${f.fence}, ${f.out} metres out. Count the last stride aloud. Then ask.`)
add('near','early','out',f=>tr`Nothing fell, but at ${f.fence} you asked from ${f.out} metres. Next time wait one stride more.`)
add('many','early','',f=>tr`Too soon at ${f.fences}. ${f.Times} the same. Let the front feet reach the spot, then ask.`)
add('many','early','out',f=>tr`You ask and then you wait. It goes the other way round. ${f.fences}, from as far as ${f.out} metres. Wait, then ask.`)
// Asked too late.
add('one','late','close',f=>tr`The leg came late at ${f.fence} and ${f.horse} left the ground ${f.close} too close. Ask when the front feet reach the spot.`)
add('one','late','',f=>tr`Late at ${f.fence}. ${f.horse} waited for you and ran out of room. One beat sooner.`)
add('many','late','',f=>tr`Late at ${f.fences}. Ask one beat sooner, all the way round.`)
add('stop','late','',f=>tr`At ${f.fence} the question came after the answer. ${f.horse} had already stopped. Ask on the last stride.`)
// Nobody asked.
add('stop','unasked','',f=>tr`Nobody asked at ${f.fence}, so ${f.horse} stopped. Say it on the last stride, and mean it.`)
add('stop','unasked','pace',f=>tr`You brought ${f.horse} to ${f.fence} at ${f.pace} metres a minute and then said nothing. Leg on, last stride. Again.`)
add('many','unasked','',f=>tr`No leg at ${f.fences}. A horse does not read minds. Ask on the last stride, every time.`)
// From version 25 on: the leg to the end, and the body over the fence.
add('one','leg','',f=>tr`No leg in the last stride to ${f.fence}. Keep it on until he is up.`)
add('near','leg','',f=>tr`${f.horse} did ${f.fence} without your leg. Keep it on in the last stride.`)
add('many','leg','',f=>tr`Leg off one stride too soon at ${f.fences}. Keep it on until he is up.`)
add('stop','leg','',f=>tr`You stopped riding in front of ${f.fence}, so ${f.horse} stopped too. Leg on to the end.`)
add('one','behind','',f=>tr`${f.horse} left you behind at ${f.fence}. Fold as his shoulders come up.`)
add('near','behind','',f=>tr`Left behind at ${f.fence}, and ${f.horse} carried it. Fold as he goes up.`)
add('many','behind','',f=>tr`Left behind at ${f.fences}. Eyes on the next fence, and fold as he goes up.`)
add('one','ahead','',f=>tr`On his neck before he left the ground at ${f.fence}. He could not lift his shoulders. Wait for him.`)
add('near','ahead','',f=>tr`You went before ${f.horse} did at ${f.fence}. Wait for his shoulders.`)
add('many','ahead','',f=>tr`Too soon on his neck at ${f.fences}. Sit one beat longer.`)
add('one','mouth','',f=>tr`Your hand caught him in the mouth over ${f.fence}. Give both reins in the air.`)
add('near','mouth','',f=>tr`He felt your hand over ${f.fence}. Give both reins in the air.`)
add('many','mouth','',f=>tr`Hands closed in the air at ${f.fences}. Give both reins as he goes up.`)
// The turn.
add('one','turn','balance',f=>tr`${f.fence} was lost in the turn. ${f.balance} percent of the balance was left at the take-off. Sit up before you turn, not in it.`)
add('one','turn','straight balance',f=>tr`You had ${f.straight} metres straight before ${f.fence}. That is too little for a canter at ${f.balance} percent. Ride deeper into the corner.`)
add('near','turn','balance',f=>tr`${f.fence} stayed up, and the turn before it was not good. ${f.balance} percent balance. Sit up one stride before you turn.`)
add('many','turn','',f=>tr`It is the turns: ${f.fences}. The balance goes before the fence does. Sit up, turn, then look for the distance.`)
add('many','turn','balance',f=>tr`${f.Count} fences after a turn, and at the worst of them ${f.balance} percent balance. Collect while you are still turning. ${f.fences}.`)
// After the landing.
add('one','landing','before since',f=>tr`You landed after ${f.before} and rode on. ${f.since} seconds later you were at ${f.fence} and not back yet. Sit up in the first stride.`)
add('one','landing','before balance',f=>tr`From ${f.before} to ${f.fence} nobody said wait. ${f.balance} percent balance at the take-off. Hold as you land, then ride.`)
add('near','landing','before balance',f=>tr`Between ${f.before} and ${f.fence} the canter stayed flat, ${f.balance} percent. It held this time. Sit up as you land.`)
add('many','landing','',f=>tr`At ${f.fences} you were still landing from the fence before. Shoulders up in the first stride. Always the first.`)
// Balance.
add('one','balance','balance',f=>tr`${f.horse} came to ${f.fence} on the forehand, ${f.balance} percent. Hold three strides out, then let go.`)
add('near','balance','balance',f=>tr`${f.balance} percent balance at ${f.fence}. That was enough today. Hold three strides out and it is enough every day.`)
add('many','balance','',f=>tr`The canter was flat at ${f.fences}. Hold earlier: six strides out, not two.`)
// Too much pace.
add('one','fast','pace asked',f=>tr`${f.pace} metres a minute at ${f.fence}. The course asks ${f.asked}. Sit up and wait.`)
add('one','fast','pace before',f=>tr`You hurried from ${f.before} to ${f.fence} and arrived at ${f.pace}. Sit up as you land, and wait for the fence.`)
add('near','fast','pace asked',f=>tr`${f.fence} forgave you ${f.pace} metres a minute. The course asks ${f.asked}. Wait.`)
add('many','fast','pace asked',f=>tr`Too much pace at ${f.fences}, up to ${f.pace} where the course asks ${f.asked}. Breathe out as you land.`)
// Too little.
add('one','slow','oxer pace',f=>tr`${f.fence} is ${f.spread} wide and you came at ${f.pace} metres a minute. An oxer wants more. Leg on out of the turn.`)
add('one','slow','pace',f=>tr`${f.pace} metres a minute at ${f.fence} is not a canter that jumps. Ride forward out of the turn.`)
add('near','slow','pace',f=>tr`At ${f.fence} there was no canter left, ${f.pace} metres a minute. It was kind to you. Leg on out of the turn.`)
add('many','slow','',f=>tr`Too slow at ${f.fences}. Leg on in the turn, not in front of the fence.`)
add('stop','slow','pace',f=>tr`${f.horse} stopped at ${f.fence} from ${f.pace} metres a minute. I would have stopped too. Canter first, then the fence.`)
// Off the middle and at a slant.
add('one','line','side where',f=>tr`You jumped ${f.fence} ${f.side} ${f.where} of the middle. Look at the middle while you are still turning.`)
add('near','line','side where',f=>tr`${f.fence} was ${f.side} ${f.where} of the middle. There the rail is easier to hit. Look for the middle sooner.`)
add('many','line','side',f=>tr`Off the middle at ${f.fences}, by ${f.side} at the worst. Pick a tree behind the fence and ride to that.`)
add('stop','line','side',f=>tr`You reached ${f.fence} ${f.side} off the middle. From there it is no longer a fence. Look for it earlier.`)
add('one','angle','straight',f=>tr`You cut the corner to ${f.fence}. ${f.straight} metres straight were left. Go one stride deeper into the turn.`)
add('one','angle','',f=>tr`${f.fence} at a slant. One hind foot is always late then. Deeper into the turn, then straight.`)
add('near','angle','straight',f=>tr`${f.fence} at a slant, with ${f.straight} metres to put it right. It held. Go deeper into the turn.`)
add('many','angle','',f=>tr`At a slant at ${f.fences}. Straight first, then forward. In that order.`)
add('stop','angle','straight',f=>tr`At ${f.fence} the turn ended too late, ${f.straight} metres in front of it. Two more strides straight and ${f.horse} goes.`)
// The distance itself.
add('one','deep','close',f=>tr`${f.close} too close at ${f.fence}. Shorten six strides out, so that the last one fits.`)
add('near','deep','close',f=>tr`You were ${f.close} too close at ${f.fence} and ${f.horse} folded for you. Shorten earlier.`)
add('many','deep','',f=>tr`Deep at ${f.fences}. You see the distance late. Decide six strides out and stay with it.`)
add('one','long','far',f=>tr`You left ${f.fence} from ${f.far} too far away. Leg on earlier, or wait and add one.`)
add('near','long','far',f=>tr`${f.far} too far at ${f.fence}. ${f.horse} reached for you. Do not ask for that twice.`)
add('many','long','',f=>tr`Long at ${f.fences}. You are hoping. Ride forward early, or add one and wait.`)
// The horse.
add('one','tired','half',f=>tr`${f.horse} was empty at ${f.fence}. The first half went at ${f.half} metres a minute. Take twenty off that.`)
add('one','tired','',f=>tr`No strength left at ${f.fence}. Ride the first half quieter and there is something left for the last line.`)
add('near','tired','',f=>tr`${f.horse} was tired at ${f.fence} and tried anyway. Ride the first half quieter.`)
add('many','tired','',f=>tr`From ${f.fence} on ${f.horse} had nothing left: ${f.fences}. Ride the first half quieter. And then we rest.`)
add('one','height','height',f=>tr`${f.fence} is ${f.height} and you met it well. It fell. Ride it the same way again.`)
add('many','height','',f=>tr`${f.fences} are at the limit of ${f.horse}. You met them well. Again, the same way.`)
add('one','impulsion','',f=>tr`There was no spring in the canter at ${f.fence}. Leg and hand together, before the turn.`)
add('many','impulsion','',f=>tr`No spring at ${f.fences}. Leg into the hand, six strides, then the fence.`)
add('one','ground','',f=>tr`The ground gave way under ${f.fence}. Hold the canter shorter where it is cut up, and stay off the old tracks.`)
add('one','sight','',f=>tr`${f.horse} was looking at ${f.fence} and not at you. Leg on the moment the ears go forward.`)
add('stop','sight','',f=>tr`${f.horse} saw something at ${f.fence} before you did. Leg on when the ears go forward, not after.`)
add('one','trust','',f=>tr`${f.horse} did not believe in ${f.fence}. Give one easy fence first, then come back to it.`)
add('one','rider','',f=>tr`You were not back in the saddle at ${f.fence}. Three strides sitting still. Then ride.`)
add('one','heat','',f=>tr`${f.horse} was too hot to wait at ${f.fence}. Soften the hand before the turn, not in it.`)
// A rail that shook and stayed.
add('luck','','touched',f=>tr`${f.fence} shook and stayed. ${f.touched} lower and it is four faults. ${f.why}`)
add('luck','','',f=>tr`Clear, because ${f.fence} came back into its cups. Do not count on that. ${f.why}`)
add('lucks','','',f=>tr`${f.Count} rails shook and stayed: ${f.fences}. That is luck. ${f.why}`)
// The clock.
add('behind','','gap extra before after',f=>tr`Clear, and ${f.gap} seconds behind. You rode ${f.extra} metres more than the line. Most of them between ${f.before} and ${f.after}. Turn there sooner.`)
add('behind','','gap seconds metres before after mean',f=>tr`${f.gap} seconds behind. From ${f.before} to ${f.after} you needed ${f.seconds} seconds. At the pace of the leader it is ${f.mean}. Ride on there.`)
add('behind','','gap spare',f=>tr`${f.gap} seconds behind, and no line of it stands out. ${f.fence} had ${f.spare} to spare. There is your time: come round to it shorter.`)
add('behind','','gap loss before after',f=>tr`${f.gap} seconds behind, and ${f.loss} of them are your own: from ${f.before} to ${f.after} you have been quicker before. Do that again.`)
add('gold','','gap extra before after',f=>tr`${f.gap} seconds to gold, and ${f.extra} metres more than the line. Most of them between ${f.before} and ${f.after}. Turn there sooner.`)
add('gold','','gap seconds before after mean',f=>tr`${f.gap} seconds to gold. From ${f.before} to ${f.after} you needed ${f.seconds} seconds. Gold needs ${f.mean}.`)
add('overtime','','over seconds before after',f=>tr`Everything stayed up and the clock took ${f.over}. From ${f.before} to ${f.after} you needed ${f.seconds} seconds for ${f.metres} metres. Ride on there.`)
add('overtime','','over extra',f=>tr`The time cost you ${f.over}. You rode ${f.extra} metres more than the line. Shorter, not faster.`)
add('overtime','','over asked',f=>tr`The clock took ${f.over}, a little of it in every line. The course asks ${f.asked} metres a minute. Not less, anywhere.`)
add('overtime','','over asked',f=>tr`Nothing fell, and ${f.over} for the time. Land, look, go. At ${f.asked} metres a minute you are home inside it.`)
// Clear.
add('win','','gap',f=>tr`First, by ${f.gap} seconds. Walk ${f.horse} for twenty minutes before you tell anybody.`)
add('win','','spare',f=>tr`First. The closest was ${f.fence}, with ${f.spare} to spare. Good.`)
add('win','','inside',f=>tr`First, and ${f.inside} seconds inside the time. Now the next height.`)
add('open','','spare',f=>tr`Clear. Now it goes against the clock. Leave ${f.fence} as it was, with ${f.spare} to spare, and turn shorter everywhere else.`)
add('open','','inside',f=>tr`Clear, and ${f.inside} seconds inside the time. In the jump-off there are fewer fences and no waiting. Keep the canter, cut the corners.`)
add('clear','','spare',f=>tr`Clear. The closest was ${f.fence}, with ${f.spare} to spare. Remember how that canter felt.`)
add('clear','','inside',f=>tr`Clear, and ${f.inside} seconds inside the time. You can wait at ${f.fence} and still be inside.`)
add('clear','','pace asked',f=>tr`Nothing fell and nothing shook. ${f.pace} metres a minute where the course asks ${f.asked}. The same again, please.`)
// The lessons, in their order. What it was, and what comes next.
add('lesson','','',()=>tr`Walk, trot, canter, leg and two jumps. Next you steer.`)
add('lesson','','count',f=>tr`${f.Count} fences, all in the middle. Next the leg.`)
add('lesson','','count',f=>tr`${f.Count} fences, with power out of every turn. Next your hands.`)
add('lesson','','balance fence',f=>tr`${f.balance} percent balance at ${f.fence}. Next long and short strides.`)
add('lesson','','',()=>tr`24 metres in six, seven and five strides. Next your weight over a fence.`)
add('lesson','','',()=>tr`Six fences, and you went with him. Next two fences in a row.`)
add('lesson','','',()=>tr`Two doubles, in and out. Next a whole course.`)
add('lesson','','count',f=>tr`${f.Count} jumps and nothing fell. You can go to a show.`)
// An early end.
add('retired','','',f=>tr`You took ${f.horse} out after ${f.fence}. That is allowed. Walk, then come back to that one.`)
// A lesson that did not get to its end. Nobody is eliminated in a lesson.
add('once','','fence',f=>tr`${f.fence} stopped you. That is what lessons are for. Again, and leg on six strides before it.`)
add('once','','fence',f=>tr`Leave ${f.fence} behind you. Again from the start, and look at the next one while you land.`)
add('once','','',()=>tr`Nobody counts here. Again, from the start.`)
add('retired','','count',f=>tr`${f.Count} jumps today, then you stopped. ${f.fence} was the last. We start there next time.`)
add('out','','stops',f=>tr`${f.stops} stops at ${f.fence}. We go back and make it a small fence. ${f.why}`)
add('out','','',f=>tr`Out at ${f.fence}. It began before that. ${f.why}`)
add('wrong','','',f=>tr`After ${f.fence} you jumped one that was not yours. Walk the course again and say the numbers aloud.`)
add('clock','','',f=>tr`Twice the time allowed, and you were at ${f.fence}. Leave the one that went wrong. Ride the next one.`)
add('finish','','',f=>tr`You went home after ${f.fence}. There were more. Count them before you ride.`)
export const sentences=list
const words=()=>['',tr`One`,tr`Two`,tr`Three`,tr`Four`,tr`Five`,tr`Six`,tr`Seven`,tr`Eight`,tr`Nine`,tr`Ten`,tr`Eleven`,tr`Twelve`,tr`Thirteen`,tr`Fourteen`,tr`Fifteen`,tr`Sixteen`,tr`Seventeen`,tr`Eighteen`]
export const inWords=(n:number)=>words()[n]??String(n)
export const cm=(m:number)=>tr`${Math.round(Math.abs(m)*100)}\u00a0cm`
export const fenceName=(f:string)=>tr`fence ${f}`
export const listed=(l:string[])=>l.length<2?l[0]??'':tr`${l.slice(0,-1).join(', ')} and ${l.at(-1)!}`
export const perMinute=(v:number)=>String(Math.round(v*60))
// A fence at the beginning of a sentence.
const cap=(s:string)=>s.replace(/(^|[.?:] )(\p{Ll})/gu,(_,a,b)=>a.includes(':')?a+b:a+b.toUpperCase())
export type Scene={course:Course,horse:string,status:number,time:number,limit:number,lesson:number
 place?:number,lead?:number,gap?:number,pace?:number,waiting?:boolean,gold?:number,early?:boolean}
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
 const f:Facts={fence:j?fenceName(j.fence):'',fences:enumerate(js),count:inWords(names.length).toLowerCase(),Count:inWords(names.length),Times:often(names.length),horse:s.horse,why:j?instead(j.why):''}
 if(!j||!g)return f
 f.before=j.before&&fenceName(j.before);f.asked=perMinute(a.asked)
 f.pace=j.pace===undefined?undefined:perMinute(js.length>1&&matters[j.why]==='fast'?worst(q=>q.pace)!:j.pace)
 f.balance=j.balance===undefined?undefined:n(100*(worst(q=>q.balance,-1)??j.balance))
 if(side!==undefined&&side>=.1){f.side=cm(side);f.where=(j.side??0)<0?tr`left`:tr`right`}
 if(j.straight!==undefined&&j.turn)f.straight=n(Math.max(1,j.straight))
 const out=worst(q=>q.out);if(out)f.out=n(out,1)
 if(j.early)f.soon=n(j.early,1)
 if(off!==undefined&&off>=.05){if((j.off??0)<0)f.close=cm(off);else f.far=cm(off)}
 if(j.since!==undefined)f.since=n(j.since,1)
 if(j.strides)f.strides=String(j.strides)
 if(j.touched!==undefined&&!j.faults)f.touched=tr`${Math.max(1,Math.round((.031-j.touched)*1000))}\u00a0mm`
 if(g.h&&g.k!==2)f.height=tr`${g.h.toFixed(2)}\u00a0m`
 if(g.l>.01&&g.k===1){f.spread=tr`${g.l.toFixed(2)}\u00a0m`;f.oxer='1'}
 if(half.length>2)f.half=perMinute(half.reduce((t,q)=>t+q.pace!,0)/half.length)
 return f
}
const often=(n:number)=>n===1?tr`Once`:n===2?tr`Twice`:tr`${inWords(n)} times`
// In the order of the course, and never more than five numbers in a row.
function enumerate(js:Jump[]){
 const names=[...new Set(js.map(q=>q.fence))]
 if(names.length<2)return names[0]?fenceName(names[0]):''
 const shown=js.filter((q,i)=>js.findIndex(p=>p.fence===q.fence)===i).slice(0,names.length>5?4:5).sort((a,b)=>a.index-b.index).map(q=>q.fence),more=names.length-shown.length
 return more?tr`fences ${shown.join(', ')} and ${more} more`:tr`fences ${listed(shown)}`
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
// Every way to say the thing that matters, best kind first.
export function choices(a:Account,s:Scene):{kinds:[Kind,Matter|''][],facts:Facts,jumps:Jump[]}[]{
 const out:{kinds:[Kind,Matter|''][],facts:Facts,jumps:Jump[]}[]=[],last=a.jumps.at(-1),room=(j:Jump)=>Math.min(j.fore??9,j.hind??9)
 const tight=a.jumps.filter(j=>!j.faults&&room(j)<9).sort((x,y)=>room(x)-room(y))[0]
 const plain=(js:Jump[],more:Partial<Facts>,...kinds:[Kind,Matter|''][])=>out.push({kinds,facts:{...factsOf(a,s,js),...more},jumps:js})
 const between=(q:Section|undefined,pace:number):Partial<Facts>=>!q?{}:{before:spot(q.from),after:spot(q.to),seconds:q.seconds.toFixed(1),metres:q.ridden.toFixed(0),mean:(q.planned/pace).toFixed(1)}
 if(s.lesson>=0&&!a.done)return plain(last?[last]:[],{},['once','']),out
 if(s.status===Ends.Retired)return plain(last?[last]:[],last?{count:inWords(a.jumps.length).toLowerCase(),Count:inWords(a.jumps.length)}:{},['retired','']),out
 if(s.status===Ends.WrongFence)return plain(last?[last]:[],{},[s.early?'finish':'wrong','']),out
 const top=weigh(a),fault=top.filter(q=>q.jumps.some(j=>j.faults||j.word==='stop'||j.word==='out'||j.word==='hit'))
 if(!a.done){
  const stops=last?a.jumps.filter(j=>j.index===last.index&&(j.word==='stop'||j.word==='out')):[]
  // The first stop is the one that began it.
  if(last&&s.status===Ends.TimeLimit)plain([last],{},['clock',''])
  else if(last)plain([stops[0]??last],stops.length>1?{stops:inWords(stops.length)}:{},['out',''])
  return out
 }
 // What the clock took. It only leads when nothing fell.
 const clock=()=>{
  const longer=a.extra>=4?{extra:a.extra.toFixed(0)}:{},pace=s.pace??a.asked,q=costliest(a,pace,'extra' in longer?'ridden':'seconds')
  const slow=q&&q.seconds>q.planned/pace+.1?between(q,pace):{before:q&&spot(q.from),after:q&&spot(q.to)}
  if(a.timeFaults)plain([],{over:counted(+a.timeFaults.toFixed(1),'fault'),asked:perMinute(a.asked),...longer,...slow},['overtime',''])
  else if(s.gold&&s.time>s.gold)plain([],{gap:(s.time-s.gold).toFixed(2),...longer,...slow},['gold',''])
  else if(s.gap&&s.gap>0)plain([],{gap:s.gap.toFixed(2),...(tight&&room(tight)>.15?{fence:fenceName(tight.fence),spare:cm(room(tight))}:{}),...longer,...slow,...lost()},['behind',''])
 }
 const lost=():Partial<Facts>=>{
  const q=a.sections.filter(q=>q.best!==undefined).sort((x,y)=>(y.seconds-y.best!)-(x.seconds-x.best!))[0]
  return q&&q.seconds-q.best!>.15?{loss:Math.min(s.gap??9,q.seconds-q.best!).toFixed(2),...(a.extra<4?{before:spot(q.from),after:spot(q.to)}:{})}:{}
 }
 const pattern=(q:ReturnType<typeof weigh>[number])=>new Set(q.jumps.map(j=>j.index)).size
 for(const q of fault){
  const first=q.jumps[0],n=pattern(q),stopped=first.word==='stop'||first.word==='out'
  plain(n>1?q.jumps:[first],{},...(n>1?[['many',q.matter]] as [Kind,Matter][]:[]),...(stopped?[['stop',q.matter]] as [Kind,Matter][]:[]),['one',q.matter])
 }
 if(a.clear&&s.lesson>=0){
  const e={count:inWords(a.jumps.length).toLowerCase(),Count:inWords(a.jumps.length)}
  plain(a.jumps.slice(-1),e,['lesson',''])
  return out
 }
 const lucky=a.jumps.filter(j=>j.word==='lucky'&&!j.faults)
 const luck=()=>{
  if(lucky.length>1){const m=top.find(q=>q.jumps.some(j=>lucky.includes(j))),why=m?.jumps.find(j=>lucky.includes(j))??lucky[0];plain(lucky,{why:instead(why.why)},['lucks',''])}
  else if(lucky.length)plain(lucky,{},['luck',''])
 }
 if(lucky.length>1||s.waiting)luck()
 if(!fault.length)clock()
 if(!out.length)luck()
 for(const q of top.filter(q=>!fault.includes(q))){const n=pattern(q);if(n>2||!s.waiting&&s.place!==1)plain(n>1?q.jumps:[q.jumps[0]],{},...(n>1?[['many',q.matter]] as [Kind,Matter][]:[]),['near',q.matter])}
 const inside=s.limit-s.time
 const fine:Partial<Facts>={...(tight?{spare:cm(room(tight))}:{}),...(inside>=1?{inside:inside.toFixed(0)}:{}),...(s.lead&&s.place===1?{gap:s.lead.toFixed(2)}:{}),pace:perMinute(s.course.len/s.time)}
 if(a.clear)plain(tight?[tight]:a.jumps.slice(-1),fine,...(s.waiting?[['open','']] as [Kind,''][]:s.place===1?[['win','']] as [Kind,''][]:[]),['clear',''])
 clock()
 return out
}
// One sentence. Among those that fit, the one she has not used for longest.
export function speak(a:Account,s:Scene,used:readonly string[]=[]):Said|undefined{
 let again:Said|undefined
 for(const c of choices(a,s))for(const [kind,on] of c.kinds){
  const fit=list.filter((q,i)=>q.kind===kind&&q.on===on&&usable(q,c.facts)&&(kind!=='lesson'||list.filter(p=>p.kind==='lesson').indexOf(q)===s.lesson&&i>=0))
  if(!fit.length)continue
  const q=[...fit].sort((x,y)=>used.lastIndexOf(x.id)-used.lastIndexOf(y.id))[0]
  const said={id:q.id,text:cap(q.text(c.facts as Record<keyof Facts,string>)),matter:on||kind,jumps:c.jumps}
  // Her last words are not her next, unless there is nothing else to say.
  if(q.id!==used.at(-1)||kind==='lesson')return said
  again??=said
 }
 return again
}

// Two people at the microphone. The caller says what happens, the expert rode
// at this level and says why. This file decides when somebody speaks and which
// line it is. The lines are tables of data in web/show/lines/, one set for each
// language. The same seed, situation, memory and moments always give the same
// words, whether they come one by one during a ride or all at once.
import {dice} from '../../content/people'
import {ford} from '../../content/country'
import {label,type Course} from '../../content/courses'
import {takeOff} from '../stride'
import {named,aheadFacts,family,boardFacts,better,compareFacts,courseFacts,height,jumpFacts,nextFacts,overFacts,pairFacts,ranking,reason,sinceFacts,trailFacts,ways,type Facts,type Key,type Way} from './facts'
import type {Jump,Kind,Moment} from './moments'
import {pronounOf} from './pronouns'
import {bare,from,pieces,to} from './voice/pieces'
import type {Pronoun,Situation} from './situation'

export type Voice='caller'|'expert'
// What a line is for. The first row is said between rounds, the second during a
// ride, the third is a reaction, the last closes a round.
export type Group='place'|'course'|'who'|'pair'|'task'|'board'
 |'start'|'jump'|'line'|'turn'|'next'|'why'|'later'|'time'|'run'
 |'rail'|'recap'|'rub'|'neat'|'wet'|'foot'|'stop'|'back'|'deep'|'long'|'stumble'|'slip'|'spook'|'look'|'runout'|'stirrup'|'found'|'unseated'|'fall'|'buck'|'empty'|'broke'
 |'end'|'out'|'sum'|'again'|'rival'|'face'
 // What a thing costs, for somebody who has never watched this.
 // `cost` is the call itself, `rule` what the expert says to it.
 |'cost'|'rule'
 // How far he is ahead of the leader or behind, where the display shows it.
 |'split'
 // The other horse in the ring: how the two lie, and a pole that fell for it.
 |'beside'|'theirs'
 // Who there is to beat after a pole.
 |'foe'
 // The last two fences of a round that is still clear.
 |'home'
 // He rides beside his line, and after a while he is still looking for it.
 |'lost'|'still'
 // After the third pole: three in a row are asked for, and they came.
 |'dare'|'dared'
type Range=readonly [number,number]
type Want<K extends Key>=Facts[K]|(NonNullable<Facts[K]> extends number?Range:readonly NonNullable<Facts[K]>[])
// All of it has to hold. A number wants that number, a pair of numbers a range
// with both ends, a list of words one of them. `is` is for the rest.
export type When={readonly [K in Key]?:Want<K>}&{readonly is?:(f:Facts)=>boolean}
// `topic` is one word or more. Each is said once in a round, with ! at the end
// once in a class and with !! once in an evening. A | hands over to the other voice, and both halves are one
// unit. A name or a number stands at the start or at the end of a phrase, see
// voice/pieces.ts.
export type Line={id:string,voice:Voice,group:Group,text:string,when:When,topic?:string,weight:number}
export type Row=readonly [text:string,when?:When,topic?:string,weight?:number]
const table=(voice:Voice)=>(group:Group,rows:Record<string,Row>):Line[]=>Object.entries(rows).map(([key,[text,when={},topic,weight=0]])=>({id:group+'.'+voice[0]+key,voice,group,text,when,weight,...(topic?{topic}:{})}))
export const caller=table('caller'),expert=table('expert')
// The weight of a line that is only a name and a number. It may come again and again, and
// only when there is nothing else.
export const plain=-20

// What was said before in this class. Keep it with a stored ride, and the ride
// is spoken the same way again. `clock` runs in seconds from the first word.
// `old` are the lines of earlier classes, the latest last. They can come again,
// but anything that has not been heard for a while goes first.
export type Memory={used:string[],old?:string[],topics:string[],heard:[string,number][],clock:number,last?:Voice,streak:number}
export const fresh=():Memory=>({used:[],topics:[],heard:[],clock:0,streak:0})
export const nextClass=(m?:Memory):Memory=>({...fresh(),topics:m?.topics.filter(q=>q.endsWith('!!'))??[],old:[...m?.old??[],...m?.used??[]].slice(-600)})
export type Said={id:string,voice:Voice,text:string,at:number,until:number,group:Group,on:Kind|'open'|'enter'|'after',gate:number,cut?:boolean,
 // Of which recordings it is made, if it is more than one. See voice/pieces.ts.
 pieces?:readonly string[]}

// The deciding fence, shown again so many seconds after the finish: which it was, what it
// is shown for, the jump over it if there was one, and the reason that stands in the picture.
export type Again={from:number,to:number,kind:NonNullable<Facts['look']>,gate:number,jump?:Jump,why?:Facts['why']}

export const holds=(w:When,f:Facts)=>{
 for(const k in w){
  if(k==='is'){if(!w.is!(f))return false;continue}
  const want=w[k as Key] as unknown,have=f[k as Key] as unknown
  if(have===undefined)return false
  if(Array.isArray(want)){if(typeof have==='number'?have<want[0]||have>want[1]:!want.includes(have))return false}
  else if(have!==want)return false
 }
 return true
}
// Everything about a language that is not a line: numbers, fences, people. A
// second language brings its own, in its own web/show/lines/ folder.
export type Words=Record<string,string>
export type Tongue={
 // The second table is for the country, where nothing falls and the fences have names.
 lines:readonly Line[],woods?:readonly Line[],voices:Readonly<Record<Voice,string>>
 // Spoken words a second, for the length of a line.
 pace:number
 // How it says the number or the word behind {x}. `form` is what stands behind
 // the colon in {x:form}, `first` that the slot has a capital.
 say(key:string,value:string|number,form:string|undefined,first:boolean,f:Facts):string
 // {she} {her} … for the rider and {he} {him} … for the horse.
 rider:Readonly<Record<Pronoun,Words>>,horse(sex?:string):Words
 // How long a recording of these words is, in seconds. With it only what has been
 // recorded is said, and beside it what cannot be left out.
 spoken?(voice:Voice,pieces:readonly string[]):number|undefined
 // Slots that have only a few words and are recorded with their phrase.
 inside?:ReadonlySet<string>
 // The one name of a number among the recordings: 12 for twelve.
 number?(value:string):string|undefined
 // Before the slots are filled, and after.
 before?(text:string,say:Words):string,after?(text:string):string,opens?(text:string):string
}
export function fill(text:string,f:Facts,extra:Words,tongue:Pick<Tongue,'say'|'after'|'inside'>,mark=false):string|undefined{
 let ok=true
 const out=text.replace(/\{([^}:]+)(?::(\w+))?\}/g,(_,name:string,form?:string)=>{
  const low=name[0].toLowerCase()+name.slice(1),v=(extra[low]??f[low as Key]) as string|number|boolean|undefined
  if(v===undefined||v===''&&!(low in extra)||typeof v==='boolean'){ok=false;return ''}
  const cap=low!==name,s=extra[low]??tongue.say(low,v,form,cap,f)
  const w=cap?s[0].toUpperCase()+s.slice(1):s
  return mark&&!(low in extra)&&!tongue.inside?.has(low)?from+w+to:w
 })
 if(!ok)return undefined
 const line=out[0]===from?from+out[1].toUpperCase()+out.slice(2):out[0].toUpperCase()+out.slice(1);return tongue.after?tongue.after(line):line
}
// Words as they are spoken: 68.42 takes four, 5A two.
export const spoken=(s:string)=>s.split(/\s+/).filter(Boolean).reduce((n,w)=>{
 const d=/^\D*(\d+)(?:[.,](\d+))?([A-C])?/.exec(w);if(!d)return n+1
 const a=+d[1];return n+(a>100?3:a>20&&a%10?2:1)+(d[2]?1+d[2].length:0)+(d[3]?1:0)
},0)
export const seconds=(s:string,pace=2.6)=>spoken(s)/pace+.2+.12*(s.match(/[.?,](?=\s)/g)?.length??0)
const opening=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu,'').split(' ').slice(0,2).join(' ')

// Facts of one jump that must not leak into the story of another.
const blank:Facts=Object.fromEntries((['at','num','kind','high','parts','elem','plane','hind','leg','strides','walked','out','added','hand','turn','radius','straight','soft','hard','air','daylight','why','here','before','speed','trot','after','call','saved','big','combo','tempo','quicker','slower','better','worse','saves','extra','ridden','usual','usualN','alone','tightest','widest','fastest','slowest','clearHere','asPrev','pfast','pslow','pstrides'] as Key[]).map(k=>[k,undefined]))
// The two take turns inside a line.
const voiceOf=(l:Line,part:number):Voice=>part%2?l.voice==='caller'?'expert':'caller':l.voice
// Who rides and how it ended is told even if nobody has recorded it.
const must:ReadonlySet<Group>=new Set(['who','end','board'])
type Weights=Partial<Record<Group,number>>
const rate=120,few=210
// So many lines later one may come again in the same class. That is after about
// twenty rounds.
const back=380
// These cut a sentence short. The others wait for its end, and if that takes too
// long nobody mentions them.
const big=new Set<Kind>(['stop','fall','runout','unseated','stumble','slip','spook','stirrup','finish','out'])
const goals=new Set(['qualifier','title','threeday'])
const grave=new Set<Kind>(['stop','fall','runout','finish','out']),fallen=new Set<Group>(['rail','recap','wet','cost'])
const later=new Set<Kind>(['stumble','slip','spook','look','runout','stirrup','found','unseated','fall','buck','empty','broke'])

export class Commentary{
 readonly said:Said[]=[]
 private fresh_:Said[]=[]
 private readonly all:Way[]
 private readonly wild:boolean
 private readonly by:Map<string,Line[]>
 private readonly base:Facts
 private readonly say_:Record<string,string>
 private f:Facts={}
 private now=0
 private zero=0
 private began=-1
 private busy=-1e9
 private think=Infinity
 private cue:Group|undefined
 private cued=0
 private lift=0
 private quiet=false
 private talk=0
 private topics=new Set<string>()
 private readonly back=new Map<Said,()=>void>()
 private homed=new Set<number>()
 // He is riding beside his line: then nobody says how well it is going.
 private lost=false
 private strayed=0
 // The other horse: how it lay at the last fence, and its poles.
 private two?:{by:number,swing:number,near:boolean,at:number}
 private theirs=0;private wood?:number;private paired=-Infinity
 // It is said when it happens, whatever they had planned for later.
 // A pole has come down for the other one.
 fell(now:number,count:number){this.theirs=count;if(this.over)return;this.wood=now;if(!this.quiet&&!this.cue)this.think=Math.min(this.think,Math.max(now+24,this.busy+24))}
 stray(lost:boolean,now:number){if(lost&&!this.lost){this.think=Math.min(this.think,now+12);this.strayed=now}this.lost=lost}
 private groups:Partial<Record<Group,number>>={}
 private jump?:Jump
 private prior?:Jump
 private done_?:Jump
 private open_?:{jump:Jump,own:Facts}
 private landed=-1e9
 private last?:Moment
 private rails:Jump[]=[]
 private wets:number[]=[];private splash=0
 private airs:number[]=[]
 private rubs=0
 private trots=0
 private behind=new Set<Jump>() // he has landed after these
 private owed:Jump[]=[]
 private owe=0
 private told=new Set<Jump>()
 private judged=new Set<number>()
 private late=false
 private over=false
 private line:Jump[]=[]
 private streak=0
 private gap?:{gate:number,by:number,name:string,faults:number,was?:number}
 // Who there is to beat after a pole, until it has been said.
 private foe?:{name:string,level:boolean,at:number}
 // Fences in a row that stayed up since three were asked for, -1 when nobody has asked.
 private kept=-1
 private halted=0
 // The fence he stopped at, and the last one that anything happened at: some moments have none.
 private stood=0;private near=0
 private on:Said['on']='enter'
 private gate=-1
 constructor(readonly tongue:Tongue,readonly course:Course,readonly sit:Situation,readonly seed:number,readonly memory:Memory=fresh()){
  this.all=ways(course);this.wild=course.mode===2
  this.by=new Map();for(const l of this.wild?tongue.woods??[]:tongue.lines)this.by.set(l.group,[...this.by.get(l.group)??[],l])
  this.base={...courseFacts(course,this.all),...boardFacts(sit,this.all,course.limit),...pairFacts(sit),...(this.wild?trailFacts(course):height(this.all))}
  this.say_={...tongue.rider[sit.rider.pronoun??pronounOf(sit.rider.name)],...tongue.horse(sit.horse.sex)}
 }
 // Everything new since the last call.
 take(){const list=this.fresh_;this.fresh_=[];return list}

 // --- Between the rounds ------------------------------------------------
 // The first minutes of a class, before anybody is in the ring.
 open(length:number){this.plan('open',length,step=>step?{place:3.4,course:4.2}:{place:6})}
 // The walk in. It ends at tick 0, when the ride begins, so its ticks are below 0.
 // Who it is comes first. In a jump-off, and for the first and the last to go,
 // what they have to do matters more than who they are, and so it does in a championship. A ride that begins
 // without a walk in gives the tick at which the words may start, 0 for at once.
 // Whatever has not been said by the start line is not said any more. `called` is when
 // the loudspeakers have just said who it is.
 enter(length:number,from=-length*rate,called=false){
  const b=this.base,off=this.sit.class.stage==='jumpoff',goal=off||b.opener||b.closer||b.lie!==undefined||goals.has(b.event??'')
  // Somebody new hears how it is won before anything about the pair.
  const how=this.sit.learner?{rule:9}:{}
  this.plan('enter',length,n=>{const step=n+Number(called);return step===0?{who:9}:step===1?{...how,...goal?{task:8,pair:3}:{pair:6,task:4.3,board:3}}:step===2?goal?{pair:5,task:4,board:4,course:b.opener?4:1}:{task:6,board:3.4,course:3,pair:2}:{task:4,pair:3,board:3,course:3,place:1}},from)
 }
 // After the finish, until the next pair is called. With `again` the deciding fence is shown
 // once more in between: until then the result and the rider's own face, then the expert over the
 // picture, and what is left comes with the page.
 after(length:number,again?:Again){
  // The word about the result comes a moment after the finish. A game that
  // stops its clock there still gets it.
  if(this.think<Infinity)this.hear([],this.think)
  const from=Math.max(this.now,this.busy)+30,learnt=this.sit.learner?{rule:8}:{}
  if(again){
   const done=this.last?.tick??this.now,at=done+again.from*rate,to=done+again.to*rate
   this.plan('after',(at-from)/rate,step=>step?{board:7}:{face:7,board:2},from)
   this.now=Math.max(at,this.busy+20)
   const j=again.jump,f=this.closed();for(const k of ['root','roots','hinds'] as const)delete f[k]
   this.f={...f,...blank,...(j?this.jumped(j):{at:label(this.course.g[again.gate]),num:this.course.g[again.gate].num}),look:again.kind,...(again.why?{why:again.why}:{})}
   this.pick({again:9},(to-this.now)/rate)
   this.plan('after',length,step=>step===0?{board:6,sum:4,...learnt}:{board:4,place:1.5},Math.max(to,this.busy+30),f)
  }else this.plan('after',length-(from-this.now)/rate,step=>this.base.duo?step?{board:4,sum:4}:{board:9}:step===0?{sum:7,...learnt}:step===1?{board:5,sum:3}:this.base.closer?{board:5}:{board:4,place:1.5},from)
  this.memory.clock+=(Math.max(this.now,this.busy)-this.zero)/rate+4
 }
 private plan(on:Said['on'],length:number,weigh:(step:number)=>Weights,from=-length*rate,f?:Facts){
  const end=from+length*rate;let t=from,step=0
  if(on!=='after'){this.zero=from}
  this.on=on;this.gate=-1
  this.f=f??(on==='after'?this.closed():{...this.base,phase:on==='open'?'open':'enter'})
  while(step<9){
   this.now=t
   const room=(end-t)/rate-.6;if(room<1.2)break
   if(this.pick(weigh(step),room))t=this.busy+Math.round((.45+.8*this.roll('pause',t))*rate)
   else if(step>3)break
   step++
  }
  if(on!=='after'){this.memory.clock+=length;this.zero=0;this.now=0}
 }

 // --- During a ride -------------------------------------------------------
 // Moments up to and with `now`, in order. Call it for every tick, every frame
 // or once at the end: the words are the same.
 hear(list:readonly Moment[],now:number){
  for(const m of list){this.run(m.tick-1);this.now=m.tick;this.take_(m)}
  this.run(now);this.now=now
 }
 private run(to:number){
  while(this.think<=to){const t=this.think;this.think=Infinity;this.now=t;this.ponder()}
 }
 private take_(m:Moment){
  if(m.gate>0)this.near=m.gate
  this.last=m;const t=m.tick
  switch(m.kind){
   case 'start':this.began=t;this.lift=t+this.ahead(-1,6.8)*rate;this.drop(t);if(this.busy>this.lift-.55*rate)this.hush(t);this.on='start';this.gate=0;this.cue='start';this.think=t+20;break
   case 'approach':{
    // He has just refused and still stands in front of it. First he has to turn
    // away and come again, and that is the time to talk.
    if(this.halted&&t-this.halted<rate*.5){this.lift=t+6*rate;break}
    // Four strides out. Whoever would still be talking at the fence stops.
    const near=t+Math.round((m.room??15.5)/Math.max(3,m.speed??this.jump?.speed??6)*rate);this.lift=this.halted?near:Math.min(this.lift,near);this.halted=0;this.gate=m.gate
    if(this.busy>this.lift-.55*rate)this.hush(t)
    break
   }
   case 'takeoff':this.hush(t);this.halted=0;this.quiet=true;this.think=Infinity;this.cue=undefined;this.gate=m.gate;if(m.jump)this.jump=m.jump;break
   case 'knock':this.owe=m.jump?.down?4:0;break
   case 'rub':break
   case 'rail':this.owe=0;if(m.jump&&this.behind.has(m.jump))this.rolled(m,m.jump);break
   case 'clear':case 'land':if(m.jump)this.landing(m,m.jump);break
   case 'judged':if(m.jump)this.judged.add(m.gate);break
   case 'clock':this.late=true;break
   case 'home':break
   case 'stop':this.halted=t;this.stood=m.gate;this.jump=this.done_=undefined;this.open_=undefined;this.line=[];this.react('stop',m,30);break
   case 'finish':case 'out':this.over=true;this.f=this.facts();this.react(m.kind==='finish'?'end':'out',m,m.kind==='finish'?6:34);break
   case 'broke':this.trots++;this.react('broke',m,14);break
   default:if(later.has(m.kind))this.react(m.kind as Group,m,14)
  }
 }
 private react(cue:Group,m:Moment,wait:number){
  // A pole on the ground is said first and to its end, unless the round stops there.
  // A stride without a seat is nothing much. Every third one is worth a word, and none of them stops another sentence.
  if(m.kind==='unseated'&&(m.value??0)<.33&&(this.busy>m.tick||this.cue||this.roll('seat',m.tick)>.35))return
  if(!grave.has(m.kind)){
   if(fallen.has(this.cue!))return
   const s=this.said.at(-1);if(big.has(m.kind)&&!(s&&s.until>m.tick&&fallen.has(s.group)))this.hush(m.tick)
  }else this.hush(m.tick)
  this.on=m.kind;this.gate=m.gate;this.cue=cue;this.cued=m.tick;this.quiet=false;this.think=m.tick+wait
  if(m.kind==='stop'||m.kind==='runout')this.lift=m.tick+9*rate
 }
 // Takes back what has not begun yet. Nobody has heard it, so its subject is open again.
 private drop(t:number){
  while(this.said.length&&this.said.at(-1)!.at>=t){
   const s=this.said.pop()!,i=this.fresh_.indexOf(s);if(i>=0)this.fresh_.splice(i,1)
   this.back.get(s)?.();this.back.delete(s)
  }
  this.busy=Math.min(this.busy,Math.max(t,this.said.at(-1)?.until??t))
 }
 private hush(t:number){
  if(this.busy<=t)return
  this.drop(t);const s=this.said.at(-1);if(s&&s.until>t){s.until=t;s.cut=true}
  this.busy=t
 }
 // The longer way has fences of its own, and each stands in the list behind the straight one.
 private straight(gate:number){return this.course.g[gate]?.alt?gate-1:gate}
 // Seconds from here to the next take-off: metres along the track by his pace.
 private ahead(gate:number,v:number){
  const k=this.all.findIndex(w=>w.i===this.straight(gate)),next=this.all[k+1]
  if(!next){const a=this.course.g[gate]?.p,b=this.course.g.at(-1)!.p,to=this.jump?.to??a;return Math.hypot(b[0]-to[0],b[1]-to[1])/v+.75}
  const g=this.course.g[next.i],from=k<0?0:this.all[k].along+(this.jump?Math.hypot(this.jump.to[0]-this.course.g[gate].p[0],this.jump.to[1]-this.course.g[gate].p[1]):4)
  return Math.max(0,next.along-from-takeOff(g,v))/v
 }
 private landing(m:Moment,j:Jump){
  const t=m.tick;this.behind.add(j);this.prior=this.done_;this.done_=j;this.jump=j;this.landed=t;this.quiet=false;this.on=m.kind;this.gate=j.gate
  if(!j.related){this.line=[];this.owed=[]}this.line.push(j)
  const down=j.down&&(j.fell??0)<=t
  if(down)this.rails.push(j);if(j.wet){this.wets.push(j.gate);this.splash=t}if(j.kind==='vertical'||j.kind==='oxer')this.airs.push(j.touched||j.air>9?0:Math.round(j.air*100));if(j.touched&&!down)this.rubs++
  this.streak=j.touched||j.wet?0:this.streak+1
  if(this.kept>=0)this.kept=down||j.wet?0:this.kept+1
  this.lift=t+Math.round(this.ahead(j.gate,m.speed??j.speed)*rate)
  const room=(this.lift-t)/rate-.65,fell=down||j.wet
  if(down)this.owed.push(j)
  if(down){this.now=t;this.open_={jump:j,own:this.jumped(j)}}
  this.owed=this.owed.filter(q=>t-q.land<7*rate)
  // While the pole still rocks nobody says that it stays.
  this.think=t+(j.rocks&&!fell?58:8)+(fell||j.touched?0:Math.round((this.sit.class.stage==='jumpoff'&&!this.rails.length&&this.all.filter(w=>w.i>j.gate).length<4?12:66)*this.roll('wait',t)))
  if(fell)this.cue=j.wet?'wet':this.owed.length>1?'recap':'rail'
  else if(this.owed.length)this.cue='recap'
  else if(j.touched)this.cue='rub'
  else if(j.trot)this.cue='neat'
  else if(j.report?.call==='deep'&&(j.report.off??0)<-.3)this.cue='deep'
  else if(j.report?.call==='long'&&(j.report.off??0)>.3)this.cue='long'
  // Out in the country a fence is worth two words, and then there is the gallop.
  else this.cue=this.wild?this.roll('neat',t)<.6?'neat':undefined:room<3.4||this.roll('neat',t)<.22?'neat':undefined
  // In the country everybody waits for the pond: he lands, and the water stands up like a wall.
  if(this.wild&&!fell&&!j.touched&&this.pond(j.gate))this.cue='neat'
  // Nobody calls the fifth rail like the first. From the fourth on every other
  // one falls without a word, and nobody finds a landing neat.
  if(this.sore()&&!j.last&&(this.cue==='neat'||(this.cue==='rail'||this.cue==='recap')&&this.roll('sore',t)<.56)){this.cue=undefined;this.owed=[]}
  // Whoever is against the clock wants to hear it at once, while the number stands there.
  const to=m.against,name=to&&family(to.name)
  if(to?.turned)this.foe={name:name!,level:to.level,at:t}
  if(to?.by!==undefined&&!fell&&(to.faults||this.sit.class.stage!=='first')){this.gap={gate:j.gate,by:to.by,name:name!,faults:to.faults,was:this.gap?.name===name?this.gap!.by:undefined};if(!j.touched)this.cue='split';this.think=Math.min(this.think,t+24)}
  if(this.kept===3&&!fell&&!j.last&&!this.topics.has('dared'))this.cue='dared'
  // Two in the ring: what everybody looks at is how they lie. It is said about every second fence, and only while it is so.
  this.two=m.beside&&{...m.beside,at:t}
  if(this.two&&!j.last&&!fell&&!j.touched&&(!this.cue||this.cue==='neat')){
   if(this.wood!==undefined&&t-this.wood<6*rate)this.cue='theirs'
   else if(t-this.paired>7*rate){this.cue='beside';this.think=t+30}
  }
 }
 // The pole has rolled off after all, when he had landed already. Whoever was just saying that
 // it stays up stops there.
 private rolled(m:Moment,j:Jump){
  if(this.rails.includes(j))return
  this.rails.push(j);this.rubs--;this.streak=0;if(this.kept>=0)this.kept=0
  if(this.done_!==j||this.over)return
  this.hush(m.tick);this.owed.push(j);this.open_={jump:j,own:this.jumped(j)}
  this.cue=this.owed.length>1?'recap':'rail';this.think=m.tick+10
 }
 private pond(gate:number){const g=this.course.g[gate];return !!g?.k&&ford(this.course,g)}
 private sore(){return this.rails.length>3}
 // Somebody could speak now. Is there time, is there something to say, and has
 // enough been said already?
 private ponder(){
  const t=this.now;if(this.quiet)return
  if(this.busy>t){this.think=this.busy+20;return}
  if(this.cue&&later.has(this.cue as Kind)&&t-this.cued>1.6*rate)this.cue=undefined
  const cue=this.cue,f=this.f=this.facts();this.cue=undefined
  if((!cue||cue==='neat')&&!this.wild&&!this.over&&!this.halted&&f.final)return
  // On a hard day ten horses are eliminated, and then every sentence for it has been
  // used. The result is said all the same, in the words that lie furthest back.
  if(this.over){if(cue)this.pick({[cue]:9},8)||cue==='out'&&this.pick({[cue]:9},8,f,true);return}
  const left=(this.lift-t)/rate
  if(cue){
   // A horse that looks at a fence comes to it at his own speed.
   const room=left-(cue==='look'?1.1:.65)
   // What this round is for is owed to everybody. Who rides off during the introduction
   // hears it on the way to the first fence.
   if(cue==='start'){if(this.owing(f)&&this.pick({task:6},room-.4)){this.think=Infinity;return}
    if(this.roll('start',t)<.5)this.pick({start:5},room-.4);this.think=Infinity;return}
   if(cue==='neat'&&this.lost)return void(this.think=t+30)
   if(cue==='neat'&&this.homeward(room))return
   if(cue==='neat'&&this.purpose(f,room))return
   if(cue==='neat'&&!this.wild&&!f.trot&&t-this.busy<12*rate&&this.roll('hush',t)<(this.hot()?.86:.62)){this.think=left>4?t+40:Infinity;return}
   // Nobody needs the fourth pole read out to him: what he can still ride for is worth more.
   if((cue==='rail'||cue==='recap')&&this.sore()&&this.dare(room))return
   if(cue==='beside'){if(this.pick({beside:9},room)){this.paired=t;this.think=this.busy+rate;return}}
   if(cue==='theirs'&&this.fallen(room))return
   let done=cue==='split'?this.pick({split:9},room,{...f,leader:this.gap!.name}):this.pick({...(this.sit.learner&&['rail','recap','rub','stop'].includes(cue)?{cost:14}:{}),[cue]:9},room)
   if(!done&&cue==='recap'&&this.owed.includes(this.jump!))done=this.pick({rail:9},room)
   if(done&&cue==='split'&&this.foe?.name===this.gap!.name)this.foe=undefined
   if(done&&cue==='rail'&&this.said.at(-1)!.voice==='expert')this.open_=undefined
   if(done&&(cue==='rail'||cue==='recap'||cue==='wet')){this.owed=[]}
   this.think=(done?this.busy:t)+Math.round((.35+.5*this.roll('then',t))*rate)
   if(!done&&room<2.2&&cue!=='stop')this.think=Infinity
   return
  }
  // Beside the line there is one sentence about that, and otherwise nothing. Only whoever looks for his fence for a
  // long time is not left alone with it.
  if(this.lost&&!this.over&&!this.halted){this.think=t+60;if(!this.topics.has('lost')?this.pick({lost:9},4,{...f,lost:true}):t-Math.max(this.strayed,this.said.at(-1)?.until??0)>10*rate&&(this.pick({still:9},6,{...f,lost:true})||this.pick({still:9},6,{...f,lost:true},true)))this.think=this.busy+rate;return}
  // The gap itself. Nothing may run into the last strides.
  const room=left-1.05;if(room<1.25)return
  if(this.dare(room))return
  if(this.fallen(room))return
  // The rail of a moment ago has not been explained yet.
  const was=this.open_;if(was&&t-was.jump.land>13*rate)this.open_=undefined
  if(this.open_&&this.open_.jump!==this.jump&&!this.halted){
   if(this.pick({later:9},room,{...f,...blank,...this.open_.own,ago:(t-was!.jump.land)/rate})){this.open_=undefined;this.think=this.busy+Math.round((.5+1.3*this.roll('then',t))*rate);return}
  }
  // A pole down is not the end of it: the display turns to somebody else, and so does he.
  const foe=this.foe;if(foe&&t-foe.at>14*rate)this.foe=undefined
  else if(foe&&!this.halted&&this.pick({foe:9},room,{...f,leader:foe.name,same:foe.level})){this.foe=undefined;this.think=this.busy+Math.round((.6+.6*this.roll('then',t))*rate);return}
  const ago=(t-Math.max(this.landed,this.halted))/rate,spent=this.talk/Math.max(8,(t-this.began)/rate)
  const goal=this.wild?.27:this.two?.42:this.hot()?.3:this.sore()?.36:f.clean&&(f.left??9)<=(f.efforts??9)*.35?.42:.52,due=ago<9&&(f.fell||f.why!==undefined&&f.touched||this.halted)
  if(ago>.7&&this.homeward(room))return
  // Whoever is on the way to the water hears of it, however much has been said already.
  const wet=this.wild&&!this.halted&&!!f.nford&&left<13&&!this.topics.has('nwater')
  // Out there nine minutes are long. Whoever talked a lot at the start may still say a word
  // when it has been quiet for a while.
  const dull=this.wild&&t-this.busy>(12+5*this.roll('dull',this.busy))*rate
  // A round in which everything fits gives nobody a reason to speak. After ten seconds they do it all the same.
  const still=!this.wild&&t-this.busy>10*rate
  // The word that makes a round of it again is worth more than quiet. On a course that goes from
  // line to line there are only two or three places where it fits.
  const dare=!this.wild&&this.kept<0&&!!f.you&&this.rails.length>2&&(f.left??0)>3&&!this.halted
  if(this.purpose(f,room))return
  if(!due&&!wet&&!dull&&!still&&!dare&&spent>goal*(.86+.3*this.roll('spent',t))){this.think=t+90;return}
  const water=f.kind==='water'&&!this.halted
  const w:Weights={why:due&&!water?8.5:0,foot:due&&water?8.5:0,jump:ago<3.5?4.6:0,line:ago<3.5?6:0,turn:left>3.2&&ago<7?4.4:0,next:left<11?5:2,time:(f.done??0)<3?0:this.late||(f.pace??-9)>-2.5||(f.over??0)>0?6:3,run:3.7,board:3.2,...(this.hot()||(f.left??9)<4?{}:{pair:3.4,course:2.6,place:.6}),...(this.halted?{back:7,line:0,jump:0,turn:0}:{})}
  // What it costs, while it can be seen. Three such sentences are enough for one round.
  if(this.sit.learner&&(this.groups.rule??0)<4)w.rule=this.halted?11:due?10.5:7.5
  if(this.kept<0)w.dare=due&&!dare?7.5:13
  if(this.wild)Object.assign(w,{jump:ago<5?4.6:0,turn:ago>1&&left>6?5:0,next:wet?16:left<9?5:0,time:(f.done??0)<2?0:3.6,run:3.4,course:2.8,place:0,board:0,line:0,...(this.halted?{back:7,jump:0,turn:0}:{})})
  // A kind of sentence that has come up often steps back, but across the country none of them is
  // ever used up: there are sixty sentences in nine minutes.
  for(const k in w){const n=this.groups[k as Group]??0,all=w[k as Group]!,less=all-n*(k==='next'||k==='turn'?.8:k==='rule'&&!due?1:1.5);w[k as Group]=dull&&all>0?Math.max(.4,less):less}
  const said=this.pick(w,room);if(said&&this.said.at(-1)!.group==='dare')this.kept=0;if(said&&this.said.at(-1)!.group==='why')this.open_=undefined
  this.think=(said?this.busy:t)+Math.round((said?this.wild?2.5+5*this.roll('then',t):.5+1.3*this.roll('then',t):1)*rate)
 }
 // A championship, a jump-off or the last of the class, and nobody has said yet what it is about.
 private owing(f:Facts){return !this.wild&&!this.groups.task&&(goals.has(f.event??'')||f.lie!==undefined||f.stage==='jumpoff'||!!f.closer)}
 private purpose(f:Facts,room:number){
  if(this.halted||!f.clean||(f.done??0)>5||!this.owing(f)||!this.pick({task:9},room))return false
  this.think=this.busy+Math.round((.5+1.3*this.roll('then',this.now))*rate);return true
 }
 // The pole of the other horse, for as long as it is news.
 private fallen(room:number){
  const {wood}=this;if(wood===undefined||this.halted)return false
  if(this.now-wood>6*rate){this.wood=undefined;return false}
  if(!this.pick({theirs:9},room))return false
  this.wood=undefined;this.think=this.busy+rate;return true
 }
 // Three down: the word that gives the rest of the round a purpose goes before everything else, as soon as there is time for it.
 private dare(room:number){
  if(this.kept>=0||this.halted||!this.sit.rider.you||this.rails.length<3||!this.pick({dare:9},room))return false
  this.kept=0;this.open_=undefined;this.owed=[];this.think=this.busy+Math.round((.5+1.3*this.roll('then',this.now))*rate);return true
 }
 // One breath before each of the last fences, if nobody has spoken for a while. It is the most
 // exciting moment of the round, and seventeen seconds without a voice sound like a dead line.
 private homeward(room:number){
  const f=this.f,left=f.left??0,off=this.sit.class.stage==='jumpoff'
  if(this.wild||this.halted||!f.clean||f.behind||f.trot||!left||left>(off?3:2)||this.homed.has(left)||this.now-this.busy<3.2*rate||!this.pick({home:9},Math.min(room,3.4)))return false
  this.homed.add(left);this.think=this.busy+2*rate;return true
 }
 // The last line of a clear round. The picture speaks. A jump-off has eight fences and a
 // clock, so there it is only the last two.
 private hot(){const f=this.f;return !!f.clean&&!f.behind&&(f.left??99)<=(this.sit.class.stage==='jumpoff'?2:Math.max(3,f.homeline??0))}

 // --- The facts of this instant --------------------------------------------
 private facts():Facts{
  const m=this.last,j=this.jump,t=this.now,f:Facts={...this.base,phase:'ride',...(m?sinceFacts(m):{})};if(!m)return f
  if(this.airs.length>2){f.least=Math.min(...this.airs);f.spread=Math.max(...this.airs)-f.least}
  f.faults=(f.faults??0)+this.owe;f.clean=!f.faults&&!m.stops;f.clock=Math.max(0,m.clock+(this.over?0:(t-m.tick)/rate));f.rails=this.rails.length;f.rubs=this.rubs;f.since=this.streak;if(this.kept>=0)f.kept=this.kept
  if(f.carry!==undefined&&this.over)f.total=Math.round((f.carry+f.faults)*100)/100
  const railed=this.rails.at(-1);if(railed){f.railAt=railed.label;f.dryfoot=this.splash<=(railed.land||0)}
  const halted=!!this.halted,from=halted?this.stood:j?j.gate+1:this.near,at=this.all.find(w=>w.i>=from)
  // After a stop inside a combination it is the first part again.
  const next=this.over?undefined:halted&&at&&at.part>1?this.all.find(w=>w.num===at.num):at
  if(halted){f.halted=true;if(at&&at.part>1)f.stood=at.part;if(this.wild)f.sfence=named(this.course,this.stood)}
  f.left=next?this.all.filter(w=>w.i>=next.i).length:0;f.done=this.all.length-f.left
  if(j&&!halted)Object.assign(f,this.jumped(j),{ago:(t-j.land)/rate})
  if(j&&!halted&&j.part>1&&j.part===j.parts){const n=parseInt(j.label);f.combo=!this.rails.some(q=>parseInt(q.label)===n)}
  if(next){
   const n=nextFacts(next,this.sit.falls,this.all,this.sit.went);if(halted){delete n.nturn;delete n.nhand;delete n.nrel;delete n.nwalk;delete n.ndist;delete n.nradius}
   Object.assign(f,n,{to:(this.lift-t)/rate})
  }
  if(this.wild){
   if(j&&!halted)Object.assign(f,overFacts(this.course,j));if(next)Object.assign(f,aheadFacts(this.course,next,this.all,j&&!halted?j.to:this.course.g[m.gate]?.p??this.course.g[next.i].p))
   const c=f.clock!,part=f.done!/this.all.length;if(c>=60&&c%60<7)f.mins=Math.floor(c/60);f.midway=part>=.47&&part<.56
  }
  const line=this.owed.length?this.owed:[];if(line.length){f.pair=line.length;f.ats=line.map(q=>q.label).join(' + ')}
  // The leader at the same fence, while both are clear.
  const lead=this.sit.went.length&&this.sit.class.placed!==false?ranking(this.sit.went)[0]:undefined,then=j&&lead?.at?.[j.gate]
  if(then!==undefined&&f.clean&&lead&&!lead.faults&&!lead.out&&j){const d=Math.round((j.land-this.began)/rate*10-then*10)/10;if(d>0)f.down=d;else if(d<0)f.up=-d;f.shown=false}
  const gap=this.gap
  if(gap&&j?.gate===gap.gate&&f.faults===gap.faults&&!this.over){
   const tenth=(v:number)=>Math.round(v*10)/10,by=tenth(gap.by),was=gap.was===undefined?undefined:tenth(gap.was);delete f.up;delete f.down;f.shown=true
   if(!by)f.equal=true;else if(by<0)f.up=-by;else f.down=by
   if(was!==undefined){const d=tenth(was-by);if(d>0)f.gained=d;else if(d<0)f.shed=-d;f.turned=was*by<0}
  }
  if(this.theirs)f.theirs=this.theirs
  if(this.two&&j&&t-this.two.at<2.5*rate&&!this.over&&!halted){f.other=this.two.by;f.swing=this.two.swing;if(this.two.near)f.near=true}
  if(gap&&f.faults===gap.faults)f.lag=Math.round(gap.by*10)/10
  // Whoever rides against somebody has no use for the time allowed, as long as it is not running out.
  if((this.two||gap)&&(f.pace??0)<0){delete f.ahead;delete f.pace}
  const why=m.why??(m.kind==='stop'?m.cause:undefined);if(why)f.stopWhy=why;if(this.trots)f.trots=this.trots;if(m.cause)f.cause=m.cause;if(m.side)f.side=m.side<0?'left':'right';if(later.has(m.kind))f.force=m.value
  if(this.over)Object.assign(f,this.result(m))
  return f
 }
 // After the finish the board counts this round too, and nobody is the last one
 // before it any more.
 private closed():Facts{
  const {sit}=this,m=this.last,f:Facts={...this.f,phase:'after'};if(!m||!this.over)return f
  const falls=sit.falls&&{...sit.falls};if(falls)for(const g of [...this.rails.map(j=>j.gate),...this.wets])falls[g]=(falls[g]??0)+1
  const mine={name:sit.rider.name,horse:sit.horse.name,nation:sit.rider.nation,faults:m.faults,time:Math.round(m.clock*100)/100,...(m.kind==='out'?{out:true}:{})}
  for(const k of ['leader','leadHorse','leadF','leadT','leadClear','second','worst','worstKind','worstN','worst2','worst2N'] as const)delete f[k]
  Object.assign(f,boardFacts({...sit,went:[...sit.went,mine],...(falls?{falls}:{})},this.all,this.course.limit))
  for(const k of ['prev','prevHorse','prevF','prevClear','prevOut'] as const)delete f[k]
  return f
 }
 // One jump: how it was, against his last one and against everybody else's.
 private jumped(j:Jump):Facts{
  const even=this.course.len/this.course.limit,f:Facts={...jumpFacts(j,this.sit.falls&&(this.sit.falls[j.gate]??0),this.judged.has(j.gate),even),...compareFacts(j,Math.round((j.land-this.began)/rate*100)/100,this.sit.went),asked:Math.round(even*12)*5},p=this.prior
  if(p&&p!==j&&p.gate<j.gate&&j===this.done_){
   if(p.part>1&&p.related)f.pstrides=p.strides
   if(j.speed-p.speed>.3)f.quicker=true;if(p.speed-j.speed>.3)f.slower=true
   if(j.balance-p.balance>.15)f.better=true;if(p.balance-j.balance>.15)f.worse=true
   const a=this.all.find(w=>w.i===this.straight(p.gate))!,b=this.all.find(w=>w.i===this.straight(j.gate))!,far=(q:readonly number[],g:number)=>Math.hypot(q[0]-this.course.g[g].p[0],q[1]-this.course.g[g].p[1])
   const plan=b.along-a.along-far(p.to,p.gate)-far(j.from,j.gate);if(j.room>25){f.ridden=Math.round(j.room);if(plan-j.room>1.8)f.saves=Math.round(plan-j.room);if(j.room-plan>1.8)f.extra=Math.round(j.room-plan)}
  }
  return f
 }
 private result(m:Moment):Facts{
  const time=Math.round(m.clock*100)/100,limit=this.course.limit,out=m.kind==='out',f:Facts={faults:m.faults,clean:!out&&!m.faults,retired:m.status===6}
  if(out)return f
  const mine={faults:m.faults,time},board=ranking(this.sit.went),lead=board[0],place=1+this.sit.went.filter(q=>better(q,mine)<0).length,s=this.sit.class.stage
  f.time=time;if(this.wild){f.tmin=Math.floor(time/60);f.tsec=Math.floor(time%60)}if(time>limit)f.over=Math.ceil(time-limit);else f.under=Math.floor(limit-time)
  if(this.rails.length){
   const why=new Set(this.rails.map(j=>reason(j,this.judged.has(j.gate))))
   f.downAt=this.rails.map(j=>j.label).join(' + ');f.hinds=this.rails.every(j=>j.leg===0||j.leg===2)
   if(!why.has(undefined)){f.roots=why.size;if(why.size===1)f.root=[...why][0]}
  }
  f.timeOnly=m.faults>0&&!this.rails.length&&!m.stops&&!this.wets.length
  f.onlyRail=this.rails.length===1&&m.faults===4;f.onlyLast=f.onlyRail&&this.rails[0].last
  const {beside}=this.sit
  if(beside&&!m.stops&&m.faults===4*this.rails.length){
   const by=Math.round((time+m.faults-beside.time)*100)/100;f.mate=family(beside.name)
   if(!by)f.tie=true;else if(by<0)f.mateUp=-by;else f.mateDown=by
   f.cheap=f.onlyRail&&by>0&&by<4
  }
  if(this.sit.class.placed===false)return f
  // Nobody takes the lead with nobody behind him, unless he is clear.
  f.place=place;f.leads=place===1&&(!m.faults||this.sit.went.length>0)
  if(lead&&!lead.out){
   if(place===1&&lead.faults===m.faults)f.leadBy=Math.round((lead.time-time)*100)/100
   // The same time to the hundredth: they share the place and nobody takes it.
   if(f.leadBy===0){f.leads=false;delete f.leadBy}
   if(place>1&&lead.faults===m.faults)f.offBy=Math.round((time-lead.time)*100)/100
  }
  if(s==='first')f.through=!m.faults;if(s==='jumpoff')f.allClear=!m.faults
  return f
 }

 // --- Choosing --------------------------------------------------------------
 private roll(what:string,t:number){return dice(this.seed,this.sit.class.stage,this.sit.start.pos,what,t)()}
 private long(voice:Voice,text:string,made?:readonly string[]){return made&&this.tongue.spoken?.(voice,made)||seconds(text,this.tongue.pace)}
 private pick(w:Weights,room:number,f=this.f,any=false):boolean{
  const {tongue}=this,r=dice(this.seed,this.sit.class.stage,this.sit.start.pos,'pick',this.now),mem=this.memory,used=new Set(mem.used),far=new Set(mem.used.slice(0,-back)),before=mem.old??[],old=new Map(before.map((id,i)=>[id,(i+1)/before.length])),quiet=this.now-this.busy>8*rate,clock=mem.clock+(this.now-this.zero)/rate
  const heard=new Set(mem.heard.filter(h=>clock-h[1]<few).map(h=>h[0])),known=new Set(mem.topics)
  // Of the sentences of the classes before, those that lie furthest back come first.
  let best:{l:Line,parts:string[],made?:string[][]}|undefined,top=-Infinity
  for(const g in w){
   const base=w[g as Group]!;if(base<=0)continue
   for(const l of this.by.get(g)??[]){
    // The lines for the last show of a horse take no dice from anybody else.
    if(l.when.farewell&&!f.farewell)continue
    const noise=r()*3.4
    // Said long ago in this class, and nothing new fits. Better than half a minute
    // in which nobody speaks.
    const again=used.has(l.id)
    if(!any&&again&&l.weight>plain&&!(quiet&&far.has(l.id))||l.topic?.split(' ').some(q=>this.topics.has(q)||known.has(q))||!holds(l.when,f))continue
    const parts:string[]=[],made:string[][]|undefined=tongue.spoken&&[];let ok=true
    for(const p of l.text.split(' | ')){const s=fill(tongue.before?.(p,this.say_)??p,f,this.say_,tongue,!!made);if(!s){ok=false;break}parts.push(tongue.opens?.(bare(s))??bare(s));made?.push(pieces(s,tongue.number))}
    const mute=!!made?.some((p,i)=>!tongue.spoken!(voiceOf(l,i),p))
    if(!ok||mute&&!must.has(l.group))continue
    if(parts.reduce((n,s,i)=>n+this.long(voiceOf(l,i),s,made?.[i])+.25,-.25)>room)continue
    // What has to be said, such as who has won, is said in any case.
    if(!any&&l.weight<5&&l.weight>plain&&parts.some(s=>heard.has(opening(s))))continue
    const score=base+l.weight+Object.keys(l.when).length*.55+noise-(l.voice===mem.last?mem.streak>1?3.2:1.1:0)-(old.has(l.id)?3+5*old.get(l.id)!:0)-(again&&l.weight>plain?12:0)-(mute?4:0)-(any?4*mem.used.indexOf(l.id):0)
    if(score>top){top=score;best={l,parts,...(made?{made}:{})}}
   }
  }
  if(!best)return false
  const {l,parts,made}=best;let t=this.now
  parts.forEach((text,i)=>{
   const voice=voiceOf(l,i),until=t+Math.round(this.long(voice,text,made?.[i])*rate),s:Said={id:l.id+(i?'/'+(i+1):''),voice,text,at:t,until,group:l.group,on:this.on,gate:this.gate,...(made&&made[i].length>1?{pieces:made[i]}:{})}
   const word=[opening(text),clock] as [string,number];this.said.push(s);this.fresh_.push(s);mem.heard.push(word)
   if(!i)this.back.set(s,()=>{
    mem.used=mem.used.filter(id=>id!==l.id);mem.heard=mem.heard.filter(h=>h!==word);this.groups[l.group]=(this.groups[l.group]??1)-1
    for(const q of l.topic?.split(' ')??[]){this.topics.delete(q);const k=mem.topics.lastIndexOf(q);if(k>=0)mem.topics.splice(k,1)}
   })
   mem.streak=mem.last===voice?mem.streak+1:1;mem.last=voice
   if(this.began>=0&&!this.over)this.talk+=(until-t)/rate
   t=until+30
  })
  this.busy=t-30
  if(used.has(l.id))mem.used.splice(mem.used.indexOf(l.id),1)
  mem.used.push(l.id);mem.heard=mem.heard.filter(h=>clock-h[1]<few)
  for(const q of l.topic?.split(' ')??[]){this.topics.add(q);if(q.endsWith('!'))mem.topics.push(q)}
  this.groups[l.group]=(this.groups[l.group]??0)+1
  return true
 }
}
// A whole ride at once.
export function comment(tongue:Tongue,course:Course,sit:Situation,seed:number,moments:readonly Moment[],memory=fresh(),walk=14,rest=12,again?:Again){
 const c=new Commentary(tongue,course,sit,seed,memory);if(walk)c.enter(walk)
 c.hear(moments,(moments.at(-1)?.tick??0)+60);if(rest)c.after(rest,again)
 return c
}

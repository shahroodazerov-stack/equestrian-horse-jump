// Who says what, and when. A scene is data: content/story/scenes.ts holds what
// must be true for it, content/story/en holds the words. This file picks
// one for a moment, or none, and puts the facts into the words.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {scenes} from '../../content/story/scenes'
import {answers} from '../../content/story/answers'
import {big,bigClass} from '../../content/story/found'
import {wordsOf,textsOf} from '../../content/story/language'
import type {Lang,Line} from '../../content/story/text'
import type {Course} from '../../content/courses'
import type {Kind} from '../contest'
import type {Dream,Fact,FenceKind,Kept,Memory,Rider,Said,Spot,Vow,Who} from './facts'
import {sulks} from './rail'
import {all,earnest,has,open,passage,results,rounds,said,score,seasonOf,vows,clear} from './memory'

// Where in a week a scene can stand. None of them holds anybody up: the scene
// is beside the button and never in front of it.
export type Where='morning'|'plan'|'arrive'|'eve'|'walk'|'gate'|'after'|'evening'|'drive'|'market'|'letter'|'winter'
export const home:readonly Where[]=['morning','plan','market','letter','winter']
// A horse in the yard today. `ready` in centimetres, `worth` what a buyer would pay.
export type Stabled={h:number,fresh:number,ready:number,worth?:number}
export type Coming={at:number,place:string,level:number}
// The class in front of you, or the one that has just been ridden.
export type InClass={cls:Kind,tall:number,stage:number,big?:boolean}
export type Moment={where:Where,at:number,day?:number,seed:number,horses:Stabled[],h?:number
 show?:{place:string,level:number},cls?:InClass
 here?:Rider[]                // which of the three ride at this show
 with?:Rider[]                // which of them start in the class that is being ridden
 free?:Rider[]                // which of them ride nowhere this week and may come to look
 called?:boolean              // named for the team at this show
 room?:number,cash?:number    // boxes that are free, money in the account
 rank?:number                 // the place on the world list, 0 without one
 side?:Side                   // the national team, at the show for which it was named
 heard?:readonly string[]     // what was said at the rail, so that nobody is introduced twice
 soon?:Coming[]               // the shows you have planned, next one first
 about?:number}               // the Monday after a show: only what speaks of that show
// The three who ride for your country with you, in the order in which they go.
// `f` are the faults of each round that has been ridden and `out` whether it
// ended early. `before` is how many of them go before you in this round.
export type Side={mates:{n:string,f:number[],out:boolean[]}[],before:number}
// What an answer does. The career carries it out, this file only says it.
export type Effect=
 |{k:'cash',n:number}
 |{k:'fresh',h:number,n:number}
 |{k:'scratch',h:number}                                   // stays out of the class in front of you, the fee is gone
 |{k:'rest',h:number,until:number}                         // stays at home up to and including that week
 |{k:'sell',h:number,to:Who,price:number}
 |{k:'refuse',h:number,to:Who,price:number}
 |{k:'leave',h:number}                                     // back to its owner, who has somebody else for it
 |{k:'hurt',h:number,weeks?:number}                        // lame for so long, or without a number a leg that is only warm
 |{k:'sound',h:number}
 |{k:'horse',from:Who,name:string,sex:number,age:number,ready:number,scope:number}
 |{k:'vow',to:Who,what:string,until:number,h?:number,place?:string,n?:number}
 |{k:'dream',dream:Dream}
// What a scene has found. The facts come first: without them nobody speaks.
export type Found={facts:Fact[]
 much?:number                 // how much more or less it matters this time
 h?:number,who?:Rider,then?:{at:number,place?:string,day?:number},place?:string,tall?:number,spot?:Spot,kind?:FenceKind
 gap?:{s?:number,f?:number},money?:number,less?:number,times?:number,until?:number
 other?:number                // a second horse in the yard
 places?:Record<string,string>
 score?:[number,number]       // yours and theirs, as it is said and not always as it is
 since?:number
 heights?:Record<string,number>
 num?:Record<string,number>,name?:Record<string,string>
 only?:number[]}              // the takes that are true this time
export type Often='once'|'season'|'horse'
export type Scene={id:string,who:Who,where:Where[],often:Often,weight:number,after?:string,  // only once one of these has been said: people introduce themselves first
 find:(m:Memory,o:Moment)=>Found|undefined,effects?:(m:Memory,o:Moment,f:Found)=>Effect[][]}
export type Told={scene:string,who:Who,take:number,weight:number,found:Found,moment:Moment,effects?:Effect[][]}

// --- The choice -------------------------------------------------------------------
// At most three at a show and one in a week at home. Each one after the first
// has to matter more, and so has everything in weeks in which much was said.
// A big day has an evening before it and a way home, and may be spoken about
// from one to the other.
const need=[0,48,66,66,66],apart=30,stale=9
// What has to do with a show that ended yesterday. Everything else waits a week.
const ofShow=['water','double','lastfence','card','monday','week','heard'],speaks=(id:string,f:Found,at:number)=>ofShow.includes(id)&&f.facts.some(q=>q.at>=at)
const share=(m:Memory,o:Moment)=>home.includes(o.where)?o.where==='winter'?2:1:big(m,o)||o.where==='drive'&&rounds(m,{from:o.at,to:o.at}).some(r=>bigClass(m,r))?5:3
export function candidates(m:Memory,o:Moment):Told[]{
 const spoken=all(m,'said'),now=spoken.filter(f=>f.at===o.at),near=spoken.filter(f=>f.at>o.at-4&&f.at<o.at)
 if(now.length>=share(m,o))return []
 const out:Told[]=[],prior=now.at(-1)??near.at(-1),r=dice(o.seed,'scene',o.at,o.where)
 for(const s of scenes){
  const jitter=r()*4;if(!s.where.includes(o.where))continue
  // Whom you took a ride from does not talk to you for a month.
  if(s.who==='luana'&&sulks(m,o.at))continue
  if(s.after&&!spoken.some(f=>s.after!.split(' ').includes(f.scene)))continue
  const before=said(m,s.id)
  // Nothing twice in a season, and nothing in January that was said in November.
  if(before.some(f=>s.often==='once'||f.at>o.at-(s.often==='season'&&s.weight<60?75:apart)||seasonOf(f.at)===seasonOf(o.at)))continue
  // Small things that come every year stop being noticed. A third of them sit a season out.
  if(s.often==='season'&&s.weight<72&&spoken.some(f=>f.at>o.at-5)&&dice(o.seed,'out',s.id,seasonOf(o.at))()<.34)continue
  let found:Found|undefined;try{found=s.find(m,o)}catch{found=undefined}
  if(!found||s.often==='horse'&&before.some(f=>f.h===found!.h))continue
  if(o.about!==undefined&&!speaks(s.id,found,o.about))continue
  const used=before.map(f=>f.take??0),order=dice(o.seed,'takes',s.id),list=textsOf('en')[s.id].map((_,i)=>({i,z:order()})).filter(q=>!found!.only||found!.only.includes(q.i))
  // The one that was heard least often, then the longest ago.
  list.sort((a,b)=>used.filter(k=>k===a.i).length-used.filter(k=>k===b.i).length||used.lastIndexOf(a.i)-used.lastIndexOf(b.i)||a.z-b.z)
  if(!list.length)continue
  // Something that was never said goes before something that was.
  const again=used.filter(k=>k===list[0].i).length,weight=s.weight-Math.min(2,again)*stale+(found.much??0)+(found.facts.some(f=>f.at===o.at)?8:0)-(prior?.who===s.who?now.length?14:5:0)+jitter
  if(weight<need[now.length]+Math.max(0,near.length-2)*7||s.weight<40&&near.some(f=>f.at>o.at-2))continue
  // The same words two years running are worse than none.
  if(!before.some(f=>f.take===list[0].i&&f.at>o.at-110))out.push({scene:s.id,who:s.who,take:list[0].i,weight,found,moment:o})
 }
 return out.sort((a,b)=>b.weight-a.weight)
}
export function scene(m:Memory,o:Moment):Told|undefined{
 for(const t of candidates(m,o)){
  // A line with a hole in it is worse than silence.
  if(hole(read(m,t)))continue
  const s=scenes.find(q=>q.id===t.scene)!
  return {...t,...(s.effects?{effects:s.effects(m,o,t.found)}:{})}
 }
}
// At home a week has one page and several things that could stand on it. The
// one that matters most does.
export function nearest(m:Memory,list:Moment[]):Told|undefined{
 return list.flatMap(o=>{const t=scene(m,o);return t?[t]:[]}).sort((a,b)=>b.weight-a.weight)[0]
}

// --- The words ----------------------------------------------------------------------
export type Reading={lines:Line[],answers:{say:string,reply:Line[]}[]}
const words=(l:Line)=>typeof l==='string'?l:l.see
export const hole=(r:Reading)=>[...r.lines,...r.answers.flatMap(a=>[a.say,...a.reply])].some(l=>/[{}]|undefined|NaN/.test(words(l)))
export function read(m:Memory,t:Told,lang:Lang='en'):Reading{
 const slots=wordsOf(lang)(m,t.found,t.moment),take=textsOf(lang)[t.scene][t.take]
 const fill=(s:string)=>s.replace(/\{(\w+)\}/g,(whole,key:string)=>{
  const small=key[0].toLowerCase()+key.slice(1),v=slots[key]??slots[small]
  return v===undefined?whole:slots[key]===undefined?v[0].toUpperCase()+v.slice(1):v
 })
 const line=(l:Line):Line=>typeof l==='string'?fill(l):{see:fill(l.see)}
 return {lines:take.lines.map(line),answers:(take.answers??[]).map(a=>({say:fill(a.say),reply:(a.reply??[]).map(line)}))}
}

// --- What stays of it ------------------------------------------------------------------
// The facts to write down once a scene was shown and once more when it was
// answered. The second Said takes the place of the first. A promise is a fact
// of its own with a number, which later says whether it was kept.
export function remember(m:Memory,t:Told,answer?:number):{said:Said,vows:Vow[],dream?:Dream,effects:Effect[]}{
 const o=t.moment,when={at:o.at,...(o.day!==undefined?{day:o.day}:{})},asks=!!textsOf('en')[t.scene][t.take].answers?.length
 // What happens by itself happens when it is said. The rest waits for an answer.
 const effects=t.effects?.[asks?answer??-1:0]??[]
 let id=m.next
 const promised=effects.flatMap((e):Vow[]=>e.k==='vow'?[{k:'vow',...when,id:id++,to:e.to,what:e.what,until:e.until,...(e.h!==undefined?{h:e.h}:{}),...(e.place?{place:e.place}:{}),...(e.n!==undefined?{n:e.n}:{})}]:[])
 const dream=effects.find(e=>e.k==='dream')
 return {said:{k:'said',...when,scene:t.scene,take:t.take,who:t.who,...(answer!==undefined?{answer}:{}),...(t.found.h!==undefined?{h:t.found.h}:{})},vows:promised,...(dream?.k==='dream'?{dream:dream.dream}:{}),effects}
}
export const answersOf=(scene:string)=>answers[scene]??[]

// --- Promises -----------------------------------------------------------------------------
// Which of the open ones are kept or broken by now. Asked after each ride and
// at the end of each week. A dream is never broken, it only gets later.
export function settle(m:Memory,now:number):Kept[]{
 return open(m).flatMap((v):Kept[]=>{
  const since=rounds(m,{h:v.h,from:v.at}).filter(r=>r.at>v.at||(r.day??0)>=(v.day??0)),end=(k:'kept'|'broke',at:number,day?:number):Kept[]=>[{k,at,...(day!==undefined?{day}:{}),vow:v.id}]
  switch(v.what){
   case 'clear':{const r=since.find(r=>r.place===v.place&&!r.stage&&clear(r)&&r.at<=v.until);return r?end('kept',r.at,r.day):now>v.until?end('broke',v.until+1):[]}
   // The second note has a height on it, and a summer.
   case 'dublin':{const r=since.find(r=>r.place===v.place&&!r.stage&&clear(r)&&r.tall>=(v.n??0)&&r.at>v.until-9&&r.at<=v.until);return r?end('kept',r.at,r.day):now>v.until?end('broke',v.until+1):[]}
   // No water above this height until then.
   case 'low':{const r=since.find(r=>r.at<=v.until&&r.tall>(v.n??0)&&has(r,'water').length);return r?end('broke',r.at,r.day):now>v.until?end('kept',v.until+1):[]}
   // The week after the next show belongs to the horse. That week is `until`.
   case 'week':{const r=since.find(r=>r.at===v.until);return r?end('broke',r.at,r.day):now>v.until?end('kept',v.until+1):[]}
   case 'rest':{const r=since.find(r=>r.at>v.at&&r.at<=v.until);return r?end('broke',r.at,r.day):now>v.until?end('kept',v.until+1):[]}
   // Not over this height with a young horse, and not more shows than this.
   case 'under':{const r=since.find(r=>r.at<=v.until&&r.tall>(v.n??0));return r?end('broke',r.at,r.day):now>v.until?end('kept',v.until+1):[]}
   case 'few':{const ats=[...new Set(since.filter(r=>r.at<=v.until).map(r=>r.at))],at=ats[v.n??0];return at!==undefined?end('broke',at):now>v.until?end('kept',v.until+1):[]}
   // The last show of an old horse. Two months later it really was the last.
   case 'last':{const r=since.find(r=>r.at>v.until);return r?end('broke',r.at,r.day):now>v.until+8?end('kept',v.until+9):[]}
   // Out of the red by then.
   case 'even':{const f=all(m,'money').find(f=>f.what==='even'&&f.at>v.at&&f.at<=v.until);return f?end('kept',f.at):now>v.until?end('broke',v.until+1):[]}
   case 'aachen':{const r=since.find(r=>r.place==='aachen'&&r.level===5);return r?end('kept',r.at,r.day):[]}
   // Clear at 1.50 m on a horse that began with you at 1.30 m or below.
   case 'own':{const w=rounds(m,{from:v.at}).find(r=>r.tall>=150&&!r.stage&&clear(r)&&rounds(m,{h:r.h})[0].tall<=130);return w?end('kept',w.at,w.day):[]}
   case 'best':{const q=earnest(m,v.at).find((q,_,list)=>{const s=score(list.filter(p=>seasonOf(p.fact.at)===seasonOf(q.fact.at)&&p.fact.at<=q.fact.at));return s.you>=3&&s.you>s.they});return q?end('kept',q.fact.at,q.fact.day):[]}
   // What comes after the first dream. All of them get later and none is broken.
   case 'win':case 'medal':{const q=results(m,{from:v.at+1}).find(q=>v.what==='win'?q.pos===1&&q.cls==='grandprix'&&q.place==='aachen'&&q.level===5:q.cls==='championship'&&q.pos>0&&q.pos<4);return q?end('kept',q.at,q.day):[]}
   case 'ten':case 'first':{const most=v.what==='ten'?10:1,f=m.facts.find(f=>f.at>v.at&&(f.k==='door'&&f.what==='rank'&&f.n<=most||f.k==='year'&&f.rank>0&&f.rank<=most));return f?end('kept',f.at):[]}
   default:return now>v.until?end('kept',v.until+1):[]
  }
 })
}
export {vows,passage,Ends}
export type {Course}

// Picks the sentence that is said at the rail after a round. Which one it is
// follows from the round alone. Of those that fit, the one that was heard the
// longest time ago is said.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {railOf} from '../../content/story/rail'
import {wordsOf} from '../../content/story/language'
import type {Lang,Line} from '../../content/story/text'
import type {Memory,Result,Rider,Round,Spot,Who} from './facts'
import {brief as briefEn} from '../../content/story/en/words'
import {brief as briefDe} from '../../content/story/de/words'
import {clear as clean,clears,courseFor,done,rounds,seasonOf,spots} from './memory'
import type {Moment} from './story'
import {known,line as met,meeting,trim,type Met} from './meet'

// The turn of the jump-off that saves the most ground, and what is left.
export type Off={nums:number[],from:number,to:number}
export type Heard={round:Round,result?:Result,again?:boolean,off?:Off,land?:boolean,who?:string}
export type Said={who:Who,key:string,take:number,met?:Met}
const other=(s:Spot)=>s.kind==='combination'||s.part?'combination':s.kind==='water'?'wet':s.kind==='oxer'?'oxer':'upright'
export function keyOf(m:Memory,q:Heard):string{
 const r=q.round,w=q.result,down=r.rails??[],stops=r.stops??[],ever=rounds(m).filter(p=>p!==r)
 if(r.end===Ends.Fell||r.fell)return 'fell'
 if(r.end===Ends.Retired)return 'retired'
 if(r.end===Ends.WrongFence)return 'wrong'
 if(r.end===Ends.TimeLimit&&!stops.length)return 'slow'
 if(r.end!==Ends.Complete)return stops.length?'out':'other'
 const clear=!r.faults,newly=clear&&!r.stage&&r.tall>=120&&!ever.some(p=>p.tall>=r.tall&&!p.faults&&p.end===Ends.Complete)
 if(q.again)return q.off?newly?'againfirst':'again':'onward'
 if(w?.pos===1)return m.facts.some(f=>f.k==='result'&&f!==w&&f.pos===1)?w.with?.s!==undefined&&!w.with.f&&w.with.s<.6?'winclose':'win':'firstwin'
 const s=w?.with?.s,late=w?.with&&!w.with.f&&s!==undefined
 if(clear&&late&&w!.pos<5&&Math.abs(s!)<.5)return 'near'
 if(w&&w.pos&&w.pos<4)return 'placed'
 if(clear)return newly?'clearfirst':q.land?'land':'clear'
 if(q.land&&!stops.length)return 'land'
 // Out there it does not fall down, and the horse knows it.
 if(stops.length&&q.land)return 'landstop'
 if(stops.length)return stops.at(-1)!.kind==='water'?'stopwater':'stop'
 if(r.faults>15)return 'many'
 if(down.length>1)return r.fresh<66?'tired':'rails'
 if(!down.length)return r.late?'clock':'other'
 return down[0].last?'last':r.stage?'off':down[0].first?'first':other(down[0])
}
const fill=(slots:Record<string,string>)=>(s:string)=>s.replace(/\{(\w+)\}/g,(whole,key:string)=>{
 const small=key[0].toLowerCase()+key.slice(1),v=slots[key]??slots[small];return v===undefined?whole:slots[key]===undefined?v[0].toUpperCase()+v.slice(1):v})
const spotOf=(r:Round)=>r.stops?.at(-1)??r.fell??r.rails?.[0]
function slotsOf(m:Memory,q:Heard,o:Moment,l:Lang){
 const r=q.round,s=q.result?.with?.s,spot=spotOf(r),nums=q.off?.nums,and=l==='de'?' und ':' and '
 const name=(n:number)=>l==='de'?['','Eins','Zwei','Drei','Vier','Fünf','Sechs','Sieben','Acht','Neun','Zehn','Elf','Zwölf'][n]??String(n):String(n)
 return {...wordsOf(l)(m,{facts:[r],h:r.h,tall:r.tall,...(spot?{spot}:{}),...(s!==undefined&&!q.result!.with!.f?{gap:{s:Math.abs(s)}}:{}),num:{rails:r.rails?.length??0}},o),
  ...(q.who?{who:q.who}:{}),...(nums?{nums:nums.slice(0,-1).join(', ')+and+nums.at(-1),from:name(q.off!.from),to:name(q.off!.to)}:{})}
}
// What makes a common round a particular one: how many fences there were, what
// was left on the clock, how it was here a year ago.
function extras(m:Memory,q:Heard,l:Lang){
 const r=q.round,c=q.land?undefined:courseFor(r),n=c?Math.max(...spots(c).map(s=>s.n)):0,spare=Math.floor(r.limit-r.time),spot=spotOf(r),out:Record<string,string>={},w=(num:Record<string,number>)=>wordsOf(l)(m,{facts:[],num},{where:'after',at:r.at,seed:0,horses:[]})
 if(n)out.count=w({count:n}).count
 if(done(r)&&!r.stage&&spare>1&&spare<20)out.left=w({left:spare}).left+(l==='de'?' Sekunden':' seconds')
 const row=clears(m,r.h);if(row>1&&row<20&&!r.stage)out.row=w({nth:row}).nth+(l==='de'?'':'')
 if(spot&&spot.n>1)out.prev=l==='de'?w({n:spot.n-1}).n:w({n:spot.n-1}).n
 // The jump of the round, and what else happened on the way that no list shows.
 for(const [k,s] of [['best',r.best],['saved',r.saved?.length===1?r.saved[0]:undefined],['fright',r.fright?.length===1?r.fright[0]:undefined],['lost',r.lost]] as const)if(s){
  const v=wordsOf(l)(m,{facts:[],spot:s},{where:'after',at:r.at,seed:0,horses:[]});out[k]=v.fence
  if(l==='de'){out['den'+k]=v.denfence;out['am'+k]=v.amfence;out['dem'+k]=v.denfence.replace(/^den /,'dem ')}
 }
 const lasts=rounds(m,{from:r.at-12,to:r.at}).filter(p=>p.rails?.some(s=>s.last)).length;if(lasts>1){out.lasts=w({nth:lasts}).nth;out.lasts_=out.lasts.replace(/e$/,'en')}
 if(q.off){out.few=w({count:q.off.nums.length}).count;out.n1=l==='de'?w({n:q.off.nums[0]}).n:w({count:q.off.nums[0]}).count}
 const was=rounds(m,{h:r.h,place:r.place,from:(seasonOf(r.at)-1)*52,to:seasonOf(r.at)*52-1,stage:0}).at(-1);if(was&&(clean(was)!==clean(r)||(was.rails?.length??0)!==(r.rails?.length??0)))out.lastyear=l==='de'?briefDe(was).replace(/^Null$/,'null'):briefEn(was)
 return out
}
// One of the three stands there too, if it was close and they have not spoken just now.
export function guest(q:Heard,heard:readonly string[]):string|undefined{
 if(q.again||!q.result||q.round.end!==Ends.Complete||q.round.stops?.length||heard.slice(-5).some(k=>/^(luana|halvard|valentin)/.test(k)))return
 const c=(q.result.cast??[]).filter(c=>c.s!==undefined&&c.s&&!c.f&&Math.abs(c.s)<.6&&c.pos).sort((a,b)=>Math.abs(a.s!)-Math.abs(b.s!))[0];return c&&c.who+(c.s!>0?'you':'they')
}
const gapOf=(q:Heard,key:string)=>{const who=(['luana','halvard','valentin'] as Rider[]).find(w=>key.startsWith(w));return who?q.result?.cast?.find(c=>c.who===who)?.s:undefined}
const lines=(m:Memory,q:Heard,o:Moment,l:Lang,key:string,take:number):Line[]=>{const g=gapOf(q,key),f=fill({...slotsOf(m,q,o,l),...extras(m,q,l),...(g!==undefined?{gap:wordsOf(l)(m,{facts:[],gap:{s:Math.abs(g)}},o).gap}:{})}),[,...list]=railOf(l)[key][take];return list.map(x=>typeof x==='string'?f(x):{see:f(x.see)})}
const whole=(list:Line[])=>!list.some(x=>/[{}]|undefined|NaN/.test(typeof x==='string'?x:x.see))
// `heard` holds what was said before, the latest last. It is kept with the career.
export function said(m:Memory,q:Heard,o:Moment,heard:string[]):Said|undefined{
 // The three say who they are before they say anything else, and that takes longer than a minute.
 const g=guest(q,heard),own=g&&known(m,g.replace(/you$|they$/,'') as Rider,heard)?g:undefined
 // The turn is shown once at a show. After that you know where it is.
 const turn='turn.'+o.at,shown=heard.includes(turn),t=choose(m,own??keyOf(m,q),o,heard,(key,i)=>!(shown&&turns(key,i))&&(['en','de'] as const).every(l=>whole(lines(m,q,o,l,key,i))))
 if(t&&turns(t.key,t.take)){const old=heard.findIndex(x=>x.startsWith('turn.'));if(old>=0)heard.splice(old,1);heard.push(turn);trim(heard)}
 return t}
const turns=(key:string,i:number)=>railOf('en')[key][i].some(x=>/\{from\}/i.test(typeof x==='string'?x:x.see))
function choose(m:Memory,key:string,o:Moment,heard:string[],fits:(key:string,i:number)=>boolean):Said|undefined{
 const r=dice(o.seed,'rail',o.at,o.day??0,key),list=railOf('en')[key].map(([who],i)=>({who,i,z:r()})).filter(t=>fits(key,t.i)).sort((a,b)=>heard.lastIndexOf(key+'/'+a.i)-heard.lastIndexOf(key+'/'+b.i)||a.z-b.z)[0]
 if(!list)return
 const met=meeting(m,list.who,'rail',o.seed,heard);if(met)heard.push('met.'+list.who)
 heard.push(key+'/'+list.i);trim(heard)
 return {who:list.who,key,take:list.i,...(met?{met}:{})}
}
export const words=(m:Memory,q:Heard,o:Moment,t:Said,l:Lang):Line[]=>[...(t.met?[met(m,t.who,t.met,q.round.h,l)]:[]),...lines(m,q,o,l,t.key,t.take)]
// The last sentence of a show, when nobody has a story for the way home.
export function closing(m:Memory,o:Moment,h:number,q:{clears:number,rides:number,won:boolean},heard:string[]):{said?:Said,words:(l:Lang)=>Line[]}{
 const key=q.won?'overwin':q.clears?'overgood':'overbad',told=(l:Lang,i:number)=>{const f=fill({...wordsOf(l)(m,{facts:[],h,num:{clears:q.clears,rides:q.rides}},o)}),[,...list]=railOf(l)[key][i];return list.map((x):Line=>typeof x==='string'?f(x):{see:f(x.see)})},t=choose(m,key,o,heard,(_,i)=>(['en','de'] as const).every(l=>whole(told(l,i))))
 return {said:t,words:l=>t?[...(t.met?[met(m,t.who,t.met,h,l)]:[]),...told(l,t.take)]:[]}
}

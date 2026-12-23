// Picks the sentence that is said at the rail after a round. Which one it is
// follows from the round alone. Of those that fit, the one that was heard the
// longest time ago is said.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {railOf} from '../../content/story/rail'
import {wordsOf} from '../../content/story/language'
import type {Lang,Line} from '../../content/story/text'
import type {Memory,Result,Round,Spot,Who} from './facts'
import {rounds} from './memory'
import type {Moment} from './story'

// The turn of the jump-off that saves the most ground, and what is left.
export type Off={nums:number[],from:number,to:number}
export type Heard={round:Round,result?:Result,again?:boolean,off?:Off,land?:boolean,who?:string}
export type Said={who:Who,key:string,take:number}
const other=(s:Spot)=>s.kind==='combination'||s.part?'combination':s.kind==='water'?'wet':s.kind==='oxer'?'oxer':'upright'
export function keyOf(m:Memory,q:Heard):string{
 const r=q.round,w=q.result,down=r.rails??[],stops=r.stops??[],ever=rounds(m).filter(p=>p!==r)
 if(r.end===Ends.Fell||r.fell)return 'fell'
 if(r.end===Ends.Retired)return 'retired'
 if(r.end!==Ends.Complete)return stops.length?'out':'other'
 const clear=!r.faults,newly=clear&&!r.stage&&r.tall>=120&&!ever.some(p=>p.tall>=r.tall&&!p.faults&&p.end===Ends.Complete)
 if(q.again)return q.off?newly?'againfirst':'again':'onward'
 if(w?.pos===1)return m.facts.some(f=>f.k==='result'&&f!==w&&f.pos===1)?w.with?.s!==undefined&&!w.with.f&&w.with.s<.6?'winclose':'win':'firstwin'
 const s=w?.with?.s,late=w?.with&&!w.with.f&&s!==undefined
 if(clear&&late&&w!.pos<5&&Math.abs(s!)<.5)return 'near'
 if(w&&w.pos&&w.pos<4)return 'placed'
 if(clear)return newly?'clearfirst':q.land?'land':'clear'
 if(q.land&&!stops.length)return 'land'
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
const lines=(m:Memory,q:Heard,o:Moment,l:Lang,key:string,take:number):Line[]=>{const f=fill(slotsOf(m,q,o,l)),[,...list]=railOf(l)[key][take];return list.map(x=>typeof x==='string'?f(x):{see:f(x.see)})}
const whole=(list:Line[])=>!list.some(x=>/[{}]|undefined|NaN/.test(typeof x==='string'?x:x.see))
// `heard` holds what was said before, the latest last. It is kept with the career.
export function said(m:Memory,q:Heard,o:Moment,heard:string[]):Said|undefined{return choose(keyOf(m,q),o,heard,(key,i)=>(['en','de'] as const).every(l=>whole(lines(m,q,o,l,key,i))))}
function choose(key:string,o:Moment,heard:string[],fits:(key:string,i:number)=>boolean):Said|undefined{
 const r=dice(o.seed,'rail',o.at,o.day??0,key),list=railOf('en')[key].map(([who],i)=>({who,i,z:r()})).filter(t=>fits(key,t.i)).sort((a,b)=>heard.lastIndexOf(key+'/'+a.i)-heard.lastIndexOf(key+'/'+b.i)||a.z-b.z)[0]
 if(!list)return
 heard.push(key+'/'+list.i);if(heard.length>60)heard.splice(0,heard.length-60)
 return {who:list.who,key,take:list.i}
}
export const words=(m:Memory,q:Heard,o:Moment,t:Said,l:Lang):Line[]=>lines(m,q,o,l,t.key,t.take)
// The last sentence of a show, when nobody has a story for the way home.
export function closing(m:Memory,o:Moment,h:number,q:{clears:number,rides:number,won:boolean},heard:string[]):{said?:Said,words:(l:Lang)=>Line[]}{
 const key=q.won?'overwin':q.clears?'overgood':'overbad',told=(l:Lang,i:number)=>{const f=fill({...wordsOf(l)(m,{facts:[],h,num:{clears:q.clears,rides:q.rides}},o)}),[,...list]=railOf(l)[key][i];return list.map((x):Line=>typeof x==='string'?f(x):{see:f(x.see)})},t=choose(key,o,heard,(_,i)=>(['en','de'] as const).every(l=>whole(told(l,i))))
 return {said:t,words:l=>t?told(l,t.take):[]}
}

// The rival of rival.ts opens their mouth twice at a show: before the last round of a class
// that both of you are still in, and on the evening after it. Every word of it is worked
// out from the career: the last time you met, how it stands between you, and what the list,
// the last shows or the country make of this round. The words are in content/story/en/foe.ts.
//
//   atGate(career,ticket)     what is left over from the last time, and what is at stake
//   atNight(career,show)      about today
import {dice} from '../../content/people'
import {places,type Show} from '../../content/season-plan'
import {cityName} from '../../content/season-wishes'
import {evening,gate,type Temper} from '../../content/story/en/foe'
import {again,nights} from '../../content/season-again'
import * as K from '../career'
import {pointsOf} from '../contest'
import {stamp,worth} from '../rivals'
import {rival,type Rival} from './rival'

const tempers:Temper[]=['dry','lorry','young'],temperOf=(id:number)=>tempers[Math.floor(dice('temper',id)()*3)]
// Less than this between you, and it is the hundredths that are talked about.
const close=.8,long=4
// What stands on one line of the page before the ride.
const room=100
const gap=(n:number)=>Math.abs(n).toFixed(2)+'\u00a0s'
type Slots=Record<string,string|number|undefined>
// Nobody says a digit.
const words='nil one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),tens=['twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
const word=(n:number)=>words[n]??(n<100?tens[Math.floor(n/10)-2]+(n%10?'-'+words[n%10]:''):String(n))
// The lines of a list come in turn, one for each show, so none comes twice running. By the number of meetings
// the same one came back after two classes at the next show.
const showsOf=(y:K.State)=>new Set(y.log.map(q=>q.s*100+q.w)).size
function say(list:readonly string[]|undefined,slots:Slots,id:number,n:number):string{
 const able=(list??[]).map(t=>t.replace(/\{(\w+)\}/g,(whole,k:string)=>slots[k]===undefined?whole:String(slots[k]))).filter(t=>!t.includes('{'))
 return able.length?able[(Math.floor(dice('foe says',id)()*able.length)+n)%able.length].replace(/(^|[.!?] )([a-z])/g,(_,a:string,b:string)=>a+b.toUpperCase()):''
}
// How the last meeting ended, in the words of the lists.
function endOf(l:Pick<NonNullable<Rival['last']>,'won'|'gap'|'faults'>):string{
 const who=l.won?'you':'they',[a,b]=l.faults??[0,0]
 return l.gap!==undefined&&Math.abs(l.gap)<close?who+'.close':l.faults&&(l.won?b-a===4:a-b===4)?who+'.rail':who
}
// Their round to come is on the sheet of the class, or they are out of it.
const goes=(y:K.State,t:K.Ticket,id:number)=>{const row=y.visit!.live!.rows.find(q=>q.id===id);return !!row?.r[t.stage]&&row.r.slice(0,t.stage).every(q=>!q[2])}
export type Said={id:number,name:string,text:string}
export function atGate(c:K.Career,t:K.Ticket):Said|undefined{
 const y=c.state!,f=rival(c,'en');if(!f||!t.stage||t.stage+1<t.cls.stages||y.world.riders.find(q=>q.id===f.id)?.cast||!goes(y,t,f.id))return
 const v=temperOf(f.id),met=f.you+f.they,shows=showsOf(y),old=y.foe!.last?.w===t.show.week&&y.foe!.last.p===t.show.place?y.foe!.before:y.foe!.last,key=old?endOf(old):'',stake=worthTo(c,t,f)
 const slots:Slots={gap:old?.gap!==undefined?gap(old.gap):undefined,place:old&&cityName(places[old.p].city,'en'),horse:f.horse,you:word(f.you),they:word(f.they),n:word(f.form.length)}
 // On an ordinary day, with nothing left over from the last time, they often just nod.
 if(!key.includes('.')&&!['home','first'].includes(stake)&&dice('foe nods',y.seed,c.season,t.show.id,t.cls.name)()<.5)return
 const past=key?say(gate[v][key],slots,f.id,shows):'',score=met>2?say(gate[v][f.you===f.they?'even':f.you>f.they?'lead.you':'lead.they'],slots,f.id,shows):''
 const first=past||score,then=say(gate[v][stake],slots,f.id,shows),both=[first,then].filter(Boolean).join(' '),text=both.length<=room?both:past||then;return text?{id:f.id,name:f.name,text}:undefined
}
// What a win would be to them. What is truest of this day comes first.
function worthTo(c:K.Career,t:K.Ticket,f:Rival):string{
 const y=c.state!,now=stamp(c.season,y.week),q=y.world.riders.find(q=>q.id===f.id)!,win=pointsOf(t.cls,1),mine=worth(y.p,now),theirs=worth(q.p,now)
 if(places[t.show.place].flag===f.team)return 'home'
 if(theirs<mine&&theirs+win>mine)return 'pass'
 if(mine<theirs&&mine+win>theirs)return 'hold'
 if(f.form.length>=long&&!f.form.includes(1))return 'long'
 return t.show.level>=3?'first':''
}
// The first class of all, on the page of its result: the one who was beside you in Paris has ridden it as well.
export function parisAgain(c:K.Career,list:readonly {row:{id:number},place:number}[]):Said|undefined{
 const y=c.state!,e=y.paris,q=e?.id?y.world.riders.find(q=>q.id===e.id):undefined,of=(id:number)=>list.find(b=>b.row.id===id)?.place,they=q&&of(q.id),you=of(0);if(!q||!e?.rival||q.cast||y.log.length!==1||!they)return
 // In Paris the one behind the winner is his neighbour, and everybody else looks up at whoever was in front.
 const lines=again[`${e.place===1?'you':'they'}.${you&&you<they?'you':'they'}`];return {id:q.id,name:q.n,text:lines[Math.floor(dice('paris again',y.seed)()*lines.length)]}
}
export function atNight(c:K.Career,s:Show):Said|undefined{
 const y=c.state!,f=rival(c,'en'),l=y.foe?.last;if(!f?.last||!l||l.p!==s.place||l.w!==s.week||y.world.riders.find(q=>q.id===f.id)?.cast)return
 const v=temperOf(f.id),k=endOf(f.last),slots:Slots={gap:f.last.gap!==undefined?gap(f.last.gap):undefined,horse:f.horse,you:word(f.you),they:word(f.they)}
 if(!k.includes('.')&&dice('foe leaves',y.seed,c.season,s.id)()<.5)return
 const text=say(f.you===f.they&&f.you>1&&!k.includes('.')?evening[v].even:[...evening[v][k]??[],...nights[v][k]??[]],slots,f.id,showsOf(y));return text?{id:f.id,name:f.name,text}:undefined
}

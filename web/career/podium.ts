// The page of the first three: what the speaker reads off the sheet, and one
// sentence from somebody who has a reason to say it. On many days nobody has.
// Who speaks follows from the facts before this class: the first win of all, a
// big day, somebody you know in the line beside you, a horse lame in spring.
//
// podium() may be asked as often as the page is drawn. What it chose the first
// time stands in `heard`, and the same class gives the same page again.
import {dice} from '../../content/people'
import {places} from '../../content/season-plan'
import {people} from '../../content/story/people'
import {briefOf,wordsOf} from '../../content/story/language'
import {bigClass} from '../../content/story/found'
import {standOf} from '../../content/story/podium'
import {nationOf} from '../../content/story/nations'
import type {Lang} from '../../content/story/text'
import type {Memory,Result,Rider,Round,Who} from './facts'
import {riders} from './facts'
import {all,done,horse,meetings,earnest,results,rounds,roundsOf,score,seasonOf} from './memory'
import type {Moment} from './story'
import {known,trim} from './meet'

// `time` is the time that decided, in seconds. Without it the last round of the
// class is asked. `names(0)` is the player, and `nation(0)` the code of the
// country the player rides for. Without it no country is read out.
export type Told={at:number,seed:number,names:(id:number)=>string,nation?:(id:number)=>string|undefined,time?:number}
export type Page={key:string,call:string,who?:Who,line?:string}

// A Nations Cup is stood for by four, so the place of the team counts.
export const placeOf=(q:Result)=>q.cls==='nations'?q.team??0:q.pos
const timed=['speed','clock','phases','jumpoff','grandprix','derby','final']
const who=(m:Memory,q:Result):Rider|undefined=>riders.find(w=>q.with&&m.ids[w]===q.with.id)??(q.pos===1?(q.cast??[]).filter(c=>c.pos===2||c.pos===3).sort((a,b)=>a.pos-b.pos)[0]?.who:undefined)

type State={heard:readonly string[],m:Memory,q:Result,o:Told,past:Result[],mine:Round[],n:number}
const state=(m:Memory,q:Result,o:Told,heard:readonly string[]):State=>{
 // Only what was there before this class. What comes later does not change the page.
 const past=results(m).filter(f=>f!==q&&(f.at<q.at||f.at===q.at&&m.facts.indexOf(f)<m.facts.indexOf(q)))
 return {heard,m,q,o,past,mine:roundsOf(m,q),n:placeOf(q)}
}
// The pages that could stand here, the rarest first. The last two always can.
function keys({heard,m,q,past,mine,n}:State):string[]{
 // Nobody stands beside you and speaks before you have met.
 const team=q.cls==='nations',beside=who(m,q),w=beside&&known(m,beside,heard)?beside:undefined,big=bigClass(m,q),out:string[]=[],k=horse(m,q.h),before=past.filter(f=>placeOf(f)===1&&f.cls!=='nations'),his=before.filter(f=>f.h===q.h),earlier=rounds(m,{to:q.at}).filter(r=>!mine.includes(r)&&(r.at<q.at||(r.day??0)<(q.day??0)))
 if(team)return ['team'+n]
 if(n===1){
  if(!before.length)return ['maiden']
  if(q.place==='aachen'&&q.level===5&&q.cls==='grandprix')out.push('aachen')
  if(big)out.push('big')
  if(k?.owner==='philippa')out.push('owner')
  const hurt=all(m,'body').filter(b=>b.h===q.h&&b.what==='hurt'&&(b.weeks??0)>1&&b.at<q.at&&q.at-b.at<60).at(-1);if(hurt&&!his.some(f=>f.at>hurt.at))out.push('back')
  if([10,25,50,100,150,200].includes(before.length+1))out.push('tenth')
  if(q.cls==='grandprix'&&!before.some(f=>f.cls==='grandprix'))out.push('firstgp')
  if(!his.length)out.push('hisfirst')
  if(w&&(w!=='halvard'||q.level>1))out.push(w)
  const was=earlier.filter(r=>r.h===q.h&&r.place===q.place&&seasonOf(r.at)<seasonOf(q.at)).at(-1);if(was&&!done(was))out.push('there')
  if(before.filter(f=>f.place===q.place).length>1&&!before.some(f=>f.place===q.place&&f.at===q.at))out.push('third_')
  if(k&&seasonOf(q.at)-k.born>15)out.push('old')
  if(q.with?.s!==undefined&&!q.with.f&&q.with.s>0&&q.with.s<.3)out.push('close')
  return [...out,q.cls==='grandprix'?'sunday':'win','win']
 }
 if(!past.some(f=>f.pos&&f.pos<4))out.push('firstplaced')
 if(big)out.push('bigplaced')
 if(w&&(w!=='halvard'||q.level>1))out.push('behind'+w)
 return [...out,n===2?'second':'third']
}
// The class as it stands on the sheet. It is English until the German is written.
const kinds:Record<string,string>={grandprix:'Grand Prix',final:'Final',championship:'Championship',nations:'Nations Trophy',derby:'Derby',bars:'Six bars',speed:'Speed class',clock:'Class against the clock',phases:'Two phases',jumpoff:'Class with jump-off',ride:'Cross-country',combined:'Dressage and cross-country'}
function sheet({m,q,o,mine,n}:State,l:Lang){
 const last=mine.at(-1),k=horse(m,q.h),city=places[q.place]?.city??q.place,time=o.time??last?.time,nation=nationOf(o.nation?.(0),'en').nation,team=q.cls==='nations'
 const height=['nations','ride','combined','bars'].includes(q.cls)?'':', '+(q.tall/100).toFixed(2),faults=last&&done(last)&&!team?last.faults?`${last.faults} fault${last.faults===1?'':'s'}`:'no faults':undefined
 return standOf(l).call({event:`${kinds[q.cls]??'Class'}, ${city}${height}`,place:['first','second','third'][n-1]+' place',name:o.names(0),horse:k?.name??'',team,...(nation?{nation}:{}),...(k?.owner&&!team?{owner:people[k.owner].name}:{}),...(faults?{faults}:{}),...(time&&timed.includes(q.cls)&&last&&done(last)?{time:time.toFixed(2)}:{})})
}
function slots({m,q,o,past,mine,n}:State,l:Lang):Record<string,string>{
 const last=mine.at(-1),w=who(m,q),mark=mine.find(r=>!r.stage)?.best??last?.best,gap=q.with?.s&&!q.with.f?Math.abs(q.with.s):undefined,wins=past.filter(f=>f.pos===1&&f.cls!=='nations'),here=wins.filter(f=>f.place===q.place).length+1
 const list=w==='halvard'?earnest(m,0,q.at):w?meetings(m,w,0,q.at):[],s=score(list),moment={where:'after',at:q.at,seed:o.seed,horses:[],h:q.h,show:{place:q.place,level:q.level}} as Moment
 const word=(num:Record<string,number>)=>wordsOf(l)(m,{facts:[],num},moment),born=horse(m,q.h)?.born,was=rounds(m,{h:q.h,place:q.place,to:seasonOf(q.at)*52-1}).at(-1)
 const out:Record<string,string>=wordsOf(l)(m,{facts:[q],h:q.h,tall:q.tall,...(mark?{spot:mark}:{}),...(gap?{gap:{s:gap}}:{}),...(list.length?{score:[s.you,s.they] as [number,number]}:{})},moment)
 if(was&&!done(was))out.was=briefOf(l)(was)
 if(q.with)out.who=o.names(q.with.id)
 if(here>1)out.nth=word({nth:here}).nth
 Object.assign(out,{posn:['first','second','third'][n-1],n:word({x:wins.length+1}).x})
 if(born!==undefined)out.years=word({x:seasonOf(q.at)-born}).x
 return out
}
// What was chosen, as it stands in `heard`: the class in eight letters, then the
// key and the number of the line, or a stroke where nobody spoke. A career
// keeps no entry over forty letters.
const idOf=(q:Result)=>'p.'+Math.floor(dice('podium',q.at,q.day??0,q.cls,q.tall,q.h)()*36**6).toString(36)
export const chosen=(entry:string)=>entry.split(' ')[1]??''
// The days that come often are the quiet ones.
const often=['sunday','win','second','third','big'],soon=6
export function podium(m:Memory,q:Result,o:Told,heard:string[],lang:Lang):Page|undefined{
 const n=placeOf(q);if(n<1||n>3)return
 const s=state(m,q,o,heard),lines=standOf(lang).line,words=slots(s,lang),mine=keys(s)
 const fill=(t:string)=>t.replace(/\{(\w+)\}/g,(whole,key:string)=>{const small=key[0].toLowerCase()+key.slice(1),v=words[key]??words[small];return v===undefined?whole:words[key]===undefined?v[0].toUpperCase()+v.slice(1):v})
 const fits=(key:string,i:number)=>!!lines[key]?.[i]&&!/[{}]|undefined|NaN/.test(fill(lines[key][i][1]))
 const id=idOf(q),at=heard.findIndex(x=>x.startsWith(id+' ')),found=at<0?undefined:chosen(heard[at])
 const show=(pick:string):Page=>{
  const [key,i]=pick.split('/'),call=sheet(s,lang);if(i===undefined)return {key:mine[0],call}
  const [w,x]=lines[key][+i];return {key,call,who:w,line:fill(x)}
 }
 // An entry from words that are no longer there is chosen again.
 if(found==='-'||found&&/^\w+\/\d+$/.test(found)&&heard[at].split(' ').length===2&&fits(found.split('/')[0],+found.split('/')[1]))return show(found)
 if(at>=0)heard.splice(at,1)
 const r=dice(o.seed,'podium',id),before=heard.filter(x=>x.startsWith('p.')).map(chosen).filter(t=>t!=='-'),since=(t:string)=>before.includes(t)?before.length-before.lastIndexOf(t):Infinity
 let pick='-'
 for(const k of mine){
  if(often.includes(k)&&r()<.45)break
  // What is particular is said once. A plain word may come back after six others.
  const line=(lines[k]??[]).map((_,i)=>({i,t:k+'/'+i,z:r()})).filter(q=>fits(k,q.i)&&since(q.t)>(often.includes(k)?soon:1e6)).sort((a,b)=>since(b.t)===since(a.t)?a.z-b.z:since(b.t)-since(a.t))[0]
  if(line){pick=line.t;break}
 }
 heard.push(id+' '+pick);trim(heard)
 return show(pick)
}

// The page of the first three: what is read out, one thing that is seen, and
// one sentence from somebody who has a reason to say it. Which page it is
// follows from the facts before this class: the first win of all, a big day,
// somebody you know in the line beside you, a horse that was lame in spring.
//
// podium() may be asked as often as the page is drawn. What it chose the first
// time stands in `heard`, and the same class gives the same page again, in
// either language.
import {dice} from '../../content/people'
import {places} from '../../content/season-plan'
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
export type Page={key:string,call:string,see:string,who?:Who,line?:string,late?:string}
// `late` is something that is seen in the evening. Only the first win and the big days have it.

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
function calls({m,q,past,mine,n}:State):string[]{
 if(q.cls==='nations')return ['team'+n]
 if(n>1)return [n===2?'second':'third']
 const before=past.filter(f=>f.pos===1&&f.cls!=='nations')
 if(!before.length)return ['maiden']
 return [...(bigClass(m,q)?['big']:[]),...(before.some(f=>f.place===q.place&&f.at<q.at)?['again']:[]),...(q.with?.f&&mine.length&&mine.every(r=>done(r)&&!r.faults)?['only']:[]),'win']
}
// The name of the class as it is said in the middle of a sentence.
function eventOf(cls:string,city:string,over:string,ueber:string,inhere:string):[string,string]{
 switch(cls){
  case 'grandprix':return ['in the Grand Prix of '+city,'im Großen Preis von '+city]
  case 'final':return ['in the final','im Finale']
  case 'championship':return ['in the Championship','im Championat']
  case 'nations':return ['in the Nations Trophy','im Nationenpreis']
  case 'derby':return ['in the Derby','im Derby']
  case 'bars':return ['in the six bars','im Springen über sechs Barren']
  case 'speed':return ['in the speed class '+over,'im Zeitspringen '+ueber]
  case 'clock':return ['in the class against the clock, '+over,'im Springen gegen die Uhr '+ueber]
  case 'phases':return ['in the two phases '+over,'im Zwei-Phasen-Springen '+ueber]
  case 'jumpoff':return ['in the class with a jump-off, '+over,'im Springen mit Stechen '+ueber]
  case 'ride':return ['in the cross-country '+inhere,'im Gelände von '+city]
  case 'combined':return ['in the dressage and cross-country '+inhere,'in Dressur und Gelände von '+city]
  default:return [over,'im Springen '+ueber]
 }
}
function slots({m,q,o,past,mine,n}:State,l:Lang):Record<string,string>{
 const en=l==='en',last=mine.at(-1),w=who(m,q),time=o.time??last?.time,mark=mine.find(r=>!r.stage)?.best??last?.best,gap=q.with?.s&&!q.with.f?Math.abs(q.with.s):undefined,wins=past.filter(f=>f.pos===1&&f.cls!=='nations'),here=wins.filter(f=>f.place===q.place).length+1
 const list=w==='halvard'?earnest(m,0,q.at):w?meetings(m,w,0,q.at):[],s=score(list),moment={where:'after',at:q.at,seed:o.seed,horses:[],h:q.h,show:{place:q.place,level:q.level}} as Moment
 const word=(num:Record<string,number>)=>wordsOf(l)(m,{facts:[],num},moment),first=rounds(m)[0],ridden=rounds(m,{to:q.at}).filter(r=>r.at<q.at||(r.day??0)<=(q.day??0)),born=horse(m,q.h)?.born
 const hurt=all(m,'body').filter(b=>b.h===q.h&&b.what==='hurt'&&b.at<q.at).at(-1),was=rounds(m,{h:q.h,place:q.place,to:seasonOf(q.at)*52-1}).at(-1),maiden=!wins.length,start=hurt&&!maiden?hurt:maiden?first:was
 const year=rounds(m,{h:q.h,place:q.place,from:(seasonOf(q.at)-1)*52,to:seasonOf(q.at)*52-1,stage:0}).at(-1),name=horse(m,q.h)?.name??''
 const out:Record<string,string>={...wordsOf(l)(m,{facts:[q],h:q.h,tall:q.tall,...(mark?{spot:mark}:{}),...(gap?{gap:{s:gap}}:{}),...(list.length?{score:[s.you,s.they] as [number,number]}:{}),...(start?{then:{at:start.at,place:q.place}}:{})},moment)}
 delete out.weeks
 if(!mark)delete out.fence
 if(maiden&&first){out.place=wordsOf(l)(m,{facts:[],place:first.place},moment).place;out.was=briefOf(l)(first);if(first.at===q.at)delete out.was}else if(was&&!done(was))out.was=briefOf(l)(was)
 if(year&&placeOf(q)<4&&!mine.includes(year)&&(year.faults||!done(year)))out.lastyear=briefOf(l)(year).replace(/^Null$/,'null')
 Object.assign(out,{name:o.names(0),horses:/[sxzß]$/.test(name)?name+'’':name+'s'})
 if(q.with)out.who=o.names(q.with.id)
 Object.assign(out,nationOf(o.nation?.(0),l))
 // Two of one country are not told apart by it.
 const theirs=q.with&&o.nation?.(q.with.id);if(theirs&&theirs!==o.nation?.(0)&&nationOf(theirs,l).nation)out.whonation=nationOf(theirs,l).nation
 if(time&&timed.includes(q.cls)&&!(last&&!done(last)))out.time=en?time.toFixed(2):time.toFixed(2).replace('.',',')
 if(q.with?.f&&Number.isInteger(q.with.f))out.fgap=en?word({x:Math.abs(q.with.f)}).x+(Math.abs(q.with.f)===1?' fault':' faults'):Math.abs(q.with.f)===1?'einem Fehlerpunkt':word({x:Math.abs(q.with.f)}).x+' Fehlerpunkten'
 out.of=word({of:q.of}).of;if(q.of<6)delete out.of
 out.behind=word({x:q.of-3}).x;if(q.of<8)delete out.behind
 out.pos=word({pos:n}).pos;out.posn=word({x:n}).x
 // A clean sheet, and the men with the poles had nothing to do.
 if(q.q&&q.q>3&&q.q<=30){out.q=word({pos:q.q}).pos;out.qn=word({x:q.q}).x}
 const count=n===1&&wins.length?ridden.filter(r=>r.h===q.h).length:ridden.length;out.count=word({x:count}).x;if(count<3)delete out.count
 out.nth=word({nth:here}).nth;out.nth_=out.nth.replace(/e$/,'en');if(here<2)delete out.nth
 const times=word({shows:here}).shows;out.timeshere=times
 out.n=word({x:wins.length+1}).x
 const with_=wins.filter(f=>f.h===q.h).length+1;out.wins=en?word({x:with_}).x+' wins':word({x:with_}).x+' Siege';if(with_<3)delete out.wins
 if(born!==undefined)out.years=word({x:seasonOf(q.at)-born}).x
 const tall=(q.tall/100).toFixed(2),city=out.here??''
 const over='over '+tall+' metres',ueber='über '+tall.replace('.',',')+' Meter',names=eventOf(q.cls,city,over,ueber,out.inhere??'');out.inevent=names[0];out.imevent=names[1]
 return out
}
// What was chosen, as it stands in `heard`: the class in eight letters, then the
// key and the number of the words. A career keeps no entry over forty letters.
const idOf=(q:Result)=>'p.'+Math.floor(dice('podium',q.at,q.day??0,q.cls,q.tall,q.h)()*36**6).toString(36)
export function chosen(entry:string):string[]{
 const [,call,shown]=entry.split(' '),[key,i,j]=(shown??'').split('/')
 return ['call/'+call,...(j===undefined?['page/'+shown]:['see/'+key+'/'+i,...(j?['line/'+key+'/'+j]:[])])]
}
const short=(id:string,call:string,[a,b]:string[])=>[id,call.slice(5),a.startsWith('page/')?a.slice(5):a.slice(4)+'/'+(b?.split('/')[2]??'')].join(' ')
export function podium(m:Memory,q:Result,o:Told,heard:string[],lang:Lang):Page|undefined{
 const n=placeOf(q);if(n<1||n>3)return
 const s=state(m,q,o,heard),en=standOf('en'),words={en:slots(s,'en'),de:slots(s,'de')},clean=s.mine.length>0&&s.mine.every(r=>done(r)&&!r.rails?.length)
 if(places[q.place]?.indoor){words.en.hall='hall';words.de.hall='Halle'}
 const fill=(t:string,l:Lang)=>t.replace(/^[~^]/,'').replace(/\{(\w+)\}/g,(whole,key:string)=>{const small=key[0].toLowerCase()+key.slice(1),v=words[l][key]??words[l][small];return v===undefined?whole:words[l][key]===undefined?v[0].toUpperCase()+v.slice(1):v})
 type Part='call'|'page'|'see'|'line'
 const text=(p:Part,key:string,i:number,l:Lang):string[]=>{const t=standOf(l)[p][key][i] as string|readonly string[];return typeof t==='string'?[t]:p==='page'?t.filter((_,k)=>k!==1):[t[1]]}
 const fits=(p:Part,key:string,i:number)=>(['en','de'] as const).every(l=>text(p,key,i,l).every(t=>!/[{}]|undefined|NaN/.test(fill(t,l))))&&!(q.level>1&&text(p,key,i,'en')[0][0]==='~')&&!(q.level<3&&text(p,key,i,'en')[0][0]==='^')&&(clean||!/carry the poles/.test(text(p,key,i,'en').join()))
 // The class by its week, its day, its height and the horse. An entry from words that are no longer there is chosen again.
 const id=idOf(q),there=(t:string)=>{const [p,k,i]=t.split('/');return !!en[p as Part]?.[k]?.[+i]&&fits(p as Part,k,+i)},at=heard.findIndex(x=>x.startsWith(id+' ')),found=at<0?undefined:chosen(heard[at])
 const show=(picked:string[]):Page=>{
  const out:Page={key:'',call:'',see:''}
  for(const t of picked){
   const [part,key,i]=t.split('/') as [Part,string,string]
   if(part==='call')out.call=fill(standOf(lang).call[key][+i],lang)
   if(part==='see'){out.key=key;out.see=fill(standOf(lang).see[key][+i],lang)}
   if(part==='line'){const [w,x]=standOf(lang).line[key][+i];out.who=w;out.line=fill(x,lang)}
   if(part==='page'){const [a,w,x,late]=standOf(lang).page[key][+i];Object.assign(out,{key,see:fill(a,lang),who:w,line:fill(x,lang),...(late?{late:fill(late,lang)}:{})})}
  }
  return out
 }
 if(found?.every(there))return show(found)
 if(at>=0)heard.splice(at,1)
 const r=dice(o.seed,'podium',id),before=heard.filter(x=>x.startsWith('p.')).map(chosen),last=(t:string)=>before.reduce((n,x,i)=>x.includes(t)?i:n,-1)
 const draw=(p:Part,key:string,fresh=false):string|undefined=>(en[p][key]??[]).map((_,i)=>({i,t:p+'/'+key+'/'+i,z:r()})).filter(q=>fits(p,key,q.i)&&!(fresh&&last(q.t)>=0)).sort((a,b)=>last(a.t)-last(b.t)||a.z-b.z)[0]?.t
 const call=calls(s).map(k=>draw('call',k,k==='again')).find(Boolean)
 let shown:string[]=[]
 for(const k of keys(s)){
  // What is particular is said once and then rests. The plain days have the most words.
  const page=draw('page',k,k!=='maiden');if(page){shown=[page];break}
  if(en.see[k]){const a=draw('see',k),b=draw('line',k);if(a){shown=[a,...(b?[b]:[])];break}}
 }
 // Every page of a kind was used not long ago: then the one that rested longest.
 if(!shown.length){const k=keys(s)[0],page=draw('page',k);if(page)shown=[page]}
 if(!call||!shown.length)return
 heard.push(short(id,call,shown));trim(heard)
 return show([call,...shown])
}

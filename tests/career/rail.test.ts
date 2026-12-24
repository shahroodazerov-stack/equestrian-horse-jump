// Somebody says a sentence after about half of the rounds. Here every sentence
// is said once, and three careers are listened to for repeats and for silence.
import {strict as ok} from 'node:assert'
import {rail as en} from '../../content/story/en/rail'
import {Ends} from '../../content/ride-events'
import {blank,type Memory,type Result,type Round,type Spot} from '../../web/career/facts'
import {closing,guest,keyOf,said,speaks,sulks,words,type Heard} from '../../web/career/rail'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import type {Moment} from '../../web/career/story'
import {play} from '../../tools/career/play'

const text=(l:string|{see:string})=>typeof l==='string'?l:l.see,at=1*52+9
const sound=(l:'en',lines:readonly (string|{see:string})[],of:string)=>{
 ok.ok(lines.length>0&&lines.length<3,of)
 for(const x of lines.map(text)){
  ok.ok(!/[{}!'"]|undefined|NaN/.test(x),`${l} ${of}: ${x}`);ok.ok(x.length<=110,`${l} ${of} is too long: ${x}`);ok.ok(/^[A-Z\d]/.test(x)&&/[.?]$/.test(x),`${l} ${of}: ${x}`)
 }
}
const memory=():Memory=>{const m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born:-7,from:'home'};return m}
const round=(q:Partial<Round>={}):Round=>({k:'round',at,day:2,place:'paris',level:0,cls:'jumpoff',tall:115,stage:0,h:1,fresh:90,end:Ends.Complete,faults:0,time:60,limit:70,...q})
const result=(pos:number,s?:number):Result=>({k:'result',at,day:2,place:'paris',level:0,cls:'jumpoff',tall:115,h:1,pos,of:20,prize:0,points:0,...(s===undefined?{}:{with:{id:3,s}})} as Result)
const spot=(kind:Spot['kind'],q:Partial<Spot>={}):Spot=>({n:5,kind,...q}),off={nums:[1,3,5,8],from:3,to:5},rail=(s:Spot,q:Partial<Round>={})=>({round:round({faults:4,rails:[s],...q})})
const seen:Record<string,Heard>={
 firstwin:{round:round(),result:result(1,2)},winclose:{round:round(),result:result(1,.3),who:'Louise Dervaux'},win:{round:round(),result:result(1,2),who:'Louise Dervaux'},near:{round:round(),result:result(4,-.2),who:'Louise Dervaux'},
 placed:{round:round(),result:result(3,-1.2),who:'Louise Dervaux'},againfirst:{round:round({tall:120}),again:true,off},again:{round:round(),again:true,off},onward:{round:round({faults:4,rails:[spot('oxer')]}),again:true},
 clearfirst:{round:round({tall:130}),result:result(7,-3)},clear:{round:round(),result:result(7,-3),who:'Louise Dervaux'},off:rail(spot('upright'),{stage:1}),last:rail(spot('oxer',{last:1})),first:rail(spot('upright',{n:1,first:1})),combination:rail(spot('combination',{part:2})),
 oxer:rail(spot('oxer')),upright:rail(spot('upright')),wet:rail(spot('water')),rails:{round:round({faults:8,rails:[spot('oxer'),spot('upright')]})},tired:{round:round({faults:8,fresh:50,rails:[spot('oxer'),spot('upright')]})},clock:{round:round({faults:2,late:2})},
 stop:{round:round({faults:4,stops:[spot('oxer')]})},stopwater:{round:round({faults:4,stops:[spot('water')]})},out:{round:round({end:Ends.Disobedience,faults:12,stops:[spot('upright')]})},fell:{round:round({end:Ends.Fell,fell:spot('oxer')})},retired:{round:round({end:Ends.Retired})},
 many:{round:round({faults:20,rails:[spot('oxer'),spot('upright'),spot('oxer'),spot('upright'),spot('oxer')]})},land:{round:round(),land:true},landstop:{round:round({faults:20,stops:[spot('brush')]}),land:true},wrong:{round:round({end:Ends.WrongFence})},slow:{round:round({end:Ends.TimeLimit})},other:{round:round({end:Ends.Unsafe})}
}
for(const key of Object.keys(en).filter(k=>!/^(over|luana|halvard|valentin|grudge|tomekcold)/.test(k))){
 const q=seen[key];ok.ok(q,key+' has no round here')
 const m=memory();if(['win','winclose'].includes(key))m.facts.push({...result(1),at:at-9})
 if(['clear','oxer','upright','rails','again','win','placed'].includes(key))Object.assign(q.round,{best:spot('oxer',{n:3}),saved:[spot('upright',{n:4})],fright:[spot('water',{n:6})],lost:spot('combination',{n:7,part:2})})
 m.facts.push(q.round);if(q.result)m.facts.push(q.result)
 ok.equal(keyOf(m,q),key)
 // A real course under it, a clear run before it and a round here a year ago.
 {const s=calendar(1).find(s=>s.week===3&&s.place==='paris')!,c=classes(s)[0];for(const f of [q.round,...(q.result?[q.result]:[])])Object.assign(f,{at:52+3,cls:q.round.cls==='jumpoff'&&key.startsWith('again')?q.round.cls:c.kind,tall:q.round.tall>=120?q.round.tall:c.tall})
  if(q.round.stage===0&&['clear','oxer','upright','rails','again','last'].includes(key)){m.facts.unshift(round({at:3,faults:12,rails:[spot('oxer'),spot('oxer'),spot('oxer')]}));if(key==='last')m.facts.push({...round({at:52+1,faults:4,rails:[spot('oxer',{last:1})]})});if(key==='clear')m.facts.splice(1,0,round({at:52+1}),round({at:52+2}))}}
 // Asked often enough, everybody has said everything, and nothing twice too soon.
 const o:Moment={where:'after',at,day:2,seed:5,h:1,horses:[],show:{place:'paris',level:0}} as unknown as Moment,heard:string[]=[],takes=en[key].map((_,i)=>said(m,q,{...o,at:at+i},heard)!)
 // At one and the same show the turn is named once.
 if(key.startsWith('again')){const there:string[]=[],all=en[key].map(()=>said(m,q,o,there)!);ok.equal(all.filter(t=>JSON.stringify(en[key][t.take]).includes('{from}')).length,1,'The way from one fence to the other, once a show')}
 ok.equal(new Set(takes.map(t=>t.take)).size,en[key].length,key+' says all it can before it says it again')
 for(const t of takes)for(const l of ['en'] as const)sound(l,words(m,q,o,t,l),key+'/'+t.take)
}
// The three, when it was close. Then not again for a while.
for(const who of ['luana','halvard','valentin'] as const)for(const s of [.2,-.2]){
 const m=memory(),q:Heard={round:round(),result:{...result(6,-2),cast:[{who,pos:s>0?7:5,s}]}},key=who+(s>0?'you':'they');m.facts.push(q.round,q.result!)
 // Nobody shouts at a stranger: before you have met, somebody else speaks.
 ok.notEqual(said(m,q,{where:'after',at,day:2,seed:5,h:1,horses:[]} as unknown as Moment,[])!.key,key);m.facts.unshift({k:'said',at:at-3,scene:'onenil',who})
 ok.equal(guest(q,[]),key);ok.equal(guest(q,[key+'/0']),undefined);ok.equal(guest({...q,again:true},[]),undefined)
 const o={where:'after',at,day:2,seed:5,h:1,horses:[]} as unknown as Moment,all=en[key].map((_,i)=>said(m,q,o,en[key].map((_,k)=>k).filter(k=>k!==i).map(k=>key+'/'+k).concat(Array(5).fill('clear/0')))!)
 for(const t of all){ok.ok(t.key===key);for(const l of ['en'] as const)sound(l,words(m,q,o,t,l),key+'/'+t.take)}
 ok.equal(new Set(all.map(t=>t.take)).size,en[key].length)
}
for(const k of ['luanayou','luanathey','halvardyou','halvardthey','valentinyou','valentinthey'])ok.ok(en[k].length>4,'The three have more than one thing to say: '+k)
for(const k of ['overwin','overgood','overbad'])ok.ok(en[k].length>4,'A show has more than two ends: '+k)
for(const k of ['clear','upright','oxer','again','rails','last'])ok.ok(en[k].length>=({clear:12,again:9,upright:8,oxer:7,rails:7,last:5} as Record<string,number>)[k],'The common rounds need many words: '+k)
for(const [won,clears] of [[true,2],[false,2],[false,0]] as const){const heard:string[]=[],o={where:'drive',at,seed:5,horses:[]} as unknown as Moment;for(let i=0;i<6;i++){const t=closing(memory(),o,1,{won,clears,rides:4},heard);ok.ok(t.said);for(const l of ['en'] as const)sound(l,t.words(l),t.said!.key)}}

// Cold, Hanneke comes back to a horse that was tired three weeks ago, Tomek says
// what he has to, and Luana says nothing for a month.
{
 const o={where:'after',at,day:2,seed:5,h:1,horses:[]} as unknown as Moment,hot=memory();for(const k of [3,4,5])hot.facts.push(round({at:at-k,fresh:50}));hot.facts.push(round())
 const q:Heard={round:hot.facts.at(-1) as Round},heard=['met.hanneke','met.tomek'],t=said(hot,q,o,heard)!;ok.equal(t.key,'grudge');for(let i=0;i<3;i++){const t=said(hot,q,{...o,at:at+i} as Moment,heard.filter(k=>!k.startsWith('grudge')).concat(heard.filter(k=>k.startsWith('grudge')),Array(12).fill('clear/0')))!;sound('en',words(hot,q,o,{who:'hanneke',key:'grudge',take:i},'en'),'grudge/'+i);ok.ok(t)}
 ok.notEqual(said(hot,q,o,heard)!.key,'grudge','Not after every round');ok.notEqual(said(memory(),q,o,[])!.key,'grudge')
 const sad=memory();for(const k of [1,2,3])sad.facts.push({k:'trade',at:at-k,what:'sold',h:1,price:9000});sad.facts.push(round());const low:string[]=[],by=new Set<string>();for(let i=0;i<30;i++){const t=said(sad,{round:sad.facts.at(-1) as Round},{...o,at:at+i} as Moment,low)!;if(t.who==='tomek')by.add(t.key);sound('en',words(sad,{round:sad.facts.at(-1) as Round},o,t,'en'),t.key)}
 ok.deepEqual([...by],['tomekcold'])
 const cross=memory(),c:Heard={round:round(),result:{...result(6,-2),cast:[{who:'luana',pos:7,s:.2}]}};ok.equal(guest(c,[],cross),'luanayou');cross.facts.push({k:'trade',at:at-2,what:'bought',h:1,from:'luana'});ok.ok(sulks(cross,at)&&!sulks(cross,at+6));ok.equal(guest(c,[],cross),undefined)
}
// Three seasons of three riders: about half of the rounds have a sentence, the
// ones that matter always, and nobody says the same thing twice running.
let count=0,quiet=0
for(const level of ['weak','fair','strong'] as const){
 const heard:string[]=[],there=new Set<string>();let last=''
 play({seed:21,level,seasons:3,on:{round(r,{memory:m}){
  const o:Moment={where:'after',at:r.at,day:r.day,seed:21,h:r.h,horses:[]} as unknown as Moment,yes=speaks(m,{round:r},o,heard);count++
  if(!yes){quiet++;ok.ok(!r.stops?.length&&!r.fell&&r.end===Ends.Complete,'Nobody says a word about this: '+keyOf(m,{round:r}));return}
  const t=said(m,{round:r},o,heard);ok.ok(t,'A round without a word')
  const now=t.key+'/'+t.take;ok.notEqual(now,last,'Said twice in a row: '+now);last=now
  // Everybody says once who they are, and nobody twice.
  ok.equal(!!t.met,!there.has(t.who),t.who+' at '+now);there.add(t.who)
  for(const l of ['en'] as const){const w=words(m,{round:r},o,t,l);sound(l,w,now)}
 }}})
 ok.ok(heard.length<=160&&[...there].every(w=>heard.includes('met.'+w)),'A meeting is not forgotten')
}
ok.ok(count>100,'Only '+count+' rounds');ok.ok(quiet/count>.38&&quiet/count<.65,`${quiet} of ${count} rounds without a word`)
console.log(`Rail: ${Object.values(en).flat().length} sentences, ${count} rounds, ${quiet} of them without a word`)

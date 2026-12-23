// Somebody says a sentence after every round. Here every sentence is said
// once, in both languages, and three careers are listened to for repeats.
import {strict as ok} from 'node:assert'
import {rail as en} from '../../content/story/en/rail'
import {rail as de} from '../../content/story/de/rail'
import {Ends} from '../../content/ride-events'
import {blank,type Memory,type Result,type Round,type Spot} from '../../web/career/facts'
import {closing,keyOf,said,words,type Heard} from '../../web/career/rail'
import type {Moment} from '../../web/career/story'
import {play} from '../../tools/career/play'

ok.deepEqual(Object.keys(de),Object.keys(en),'Both languages know the same rounds')
for(const k of Object.keys(en))ok.deepEqual(de[k].map(([who])=>who),en[k].map(([who])=>who),k+' is said by the same people')
const text=(l:string|{see:string})=>typeof l==='string'?l:l.see,at=1*52+9
const sound=(l:'en'|'de',lines:readonly (string|{see:string})[],of:string)=>{
 ok.ok(lines.length>0&&lines.length<3,of)
 for(const x of lines.map(text)){
  ok.ok(!/[{}!'"]|undefined|NaN/.test(x),`${l} ${of}: ${x}`);ok.ok(x.length<=130,`${l} ${of} is too long: ${x}`);ok.ok(/^[A-ZÄÖÜ]/.test(x)&&/[.?”]$/.test(x),`${l} ${of}: ${x}`)
 }
}
const memory=():Memory=>{const m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born:-7,from:'home'};return m}
const round=(q:Partial<Round>={}):Round=>({k:'round',at,day:2,place:'paris',level:0,cls:'jumpoff',tall:115,stage:0,h:1,fresh:90,end:Ends.Complete,faults:0,time:60,limit:70,...q})
const result=(pos:number,s?:number):Result=>({k:'result',at,day:2,place:'paris',level:0,cls:'jumpoff',tall:115,h:1,pos,of:20,prize:0,points:0,...(s===undefined?{}:{with:{id:3,s}})} as Result)
const spot=(kind:Spot['kind'],q:Partial<Spot>={}):Spot=>({n:5,kind,...q}),off={nums:[1,3,5,8],from:3,to:5},rail=(s:Spot,q:Partial<Round>={})=>({round:round({faults:4,rails:[s],...q})})
const seen:Record<string,Heard>={
 firstwin:{round:round(),result:result(1,2)},winclose:{round:round(),result:result(1,.3),who:'Louise Dervaux'},win:{round:round(),result:result(1,2),who:'Louise Dervaux'},near:{round:round(),result:result(4,-.2),who:'Louise Dervaux'},
 placed:{round:round(),result:result(3,-1.2),who:'Louise Dervaux'},againfirst:{round:round({tall:120}),again:true,off},again:{round:round(),again:true,off},onward:{round:round({faults:4,rails:[spot('oxer')]}),again:true},
 clearfirst:{round:round({tall:130}),result:result(7,-3)},clear:{round:round(),result:result(7,-3)},off:rail(spot('upright'),{stage:1}),last:rail(spot('oxer',{last:1})),first:rail(spot('upright',{n:1,first:1})),combination:rail(spot('combination',{part:2})),
 oxer:rail(spot('oxer')),upright:rail(spot('upright')),wet:rail(spot('water')),rails:{round:round({faults:8,rails:[spot('oxer'),spot('upright')]})},tired:{round:round({faults:8,fresh:50,rails:[spot('oxer'),spot('upright')]})},clock:{round:round({faults:2,late:2})},
 stop:{round:round({faults:4,stops:[spot('oxer')]})},stopwater:{round:round({faults:4,stops:[spot('water')]})},out:{round:round({end:Ends.Disobedience,faults:12,stops:[spot('upright')]})},fell:{round:round({end:Ends.Fell,fell:spot('oxer')})},retired:{round:round({end:Ends.Retired})},
 many:{round:round({faults:20,rails:[spot('oxer'),spot('upright'),spot('oxer'),spot('upright'),spot('oxer')]})},land:{round:round(),land:true},other:{round:round({end:Ends.WrongFence})}
}
for(const key of Object.keys(en).filter(k=>!k.startsWith('over'))){
 const q=seen[key];ok.ok(q,key+' has no round here')
 const m=memory();if(['win','winclose'].includes(key))m.facts.push({...result(1),at:at-9})
 m.facts.push(q.round);if(q.result)m.facts.push(q.result)
 ok.equal(keyOf(m,q),key)
 // Asked often enough, everybody has said everything, and nothing twice too soon.
 const o:Moment={where:'after',at,day:2,seed:5,h:1,horses:[]} as unknown as Moment,heard:string[]=[],takes=en[key].map(()=>said(m,q,o,heard)!)
 ok.equal(new Set(takes.map(t=>t.take)).size,en[key].length,key+' says all it can before it says it again')
 for(const t of takes)for(const l of ['en','de'] as const)sound(l,words(m,q,o,t,l),key+'/'+t.take)
}
for(const [won,clears] of [[true,2],[false,2],[false,0]] as const){const heard:string[]=[],o={where:'drive',at,seed:5,horses:[]} as unknown as Moment;for(let i=0;i<2;i++){const t=closing(memory(),o,1,{won,clears,rides:4},heard);ok.ok(t.said);for(const l of ['en','de'] as const)sound(l,t.words(l),t.said!.key)}}

// Three seasons of three riders: after every round there is a sentence, and
// nobody says the same thing twice within a show.
let count=0
for(const level of ['weak','fair','strong'] as const){
 const heard:string[]=[];let last=''
 play({seed:21,level,seasons:3,on:{round(r,{memory:m}){
  const o:Moment={where:'after',at:r.at,day:r.day,seed:21,h:r.h,horses:[]} as unknown as Moment,t=said(m,{round:r},o,heard);ok.ok(t,'A round without a word');count++
  const now=t.key+'/'+t.take;ok.notEqual(now,last,'Said twice in a row: '+now);last=now
  for(const l of ['en','de'] as const)sound(l,words(m,{round:r},o,t,l),now)
 }}})
}
ok.ok(count>100,'Only '+count+' rounds')
console.log(`Rail: ${Object.values(en).flat().length} sentences in each language, ${count} rounds, none without a word`)

// Six shows in a row with two horses, played by the rules and without a picture.
// One is ridden well and looked after, the other is ridden hard and jumps badly.
// For each show it prints what a player would meet: what the evenings found, the
// three choices with their numbers, what Monday offers first, the line on the
// slate, the nearest thing ahead. Then what comes up too often.
//   npx tsx tools/yard/weekends.ts [seed=4] [shows=6] [quiet=1]
import {fileURLToPath} from 'node:url'
import {bell,dice} from '../../content/people'
import {evening as words} from '../../content/yard/evening'
import {first as firstWord,slate} from '../../content/yard/monday'
import {calendar,places} from '../../content/season-plan'
import * as K from '../../web/career'
import {blank,type FenceKind} from '../../web/career/facts'
import {afterWeek,nightFalls,tookPart} from '../../web/yard/calendar'
import {judge} from '../../web/yard/care'
import {energyOf} from '../../web/yard/effect'
import {aheadOf,bestFor,cared,cares,evenings,findOf,habitOf,met,needOf,sensible,type Care,type Find} from '../../web/yard/evening'
import {hooks} from '../../web/yard/hooks'
import {moment} from '../../web/yard/life'
import {agreed,firstThing,lineOf} from '../../web/yard/monday'
import {nextLine} from '../../web/yard/pages/next'
import {keep,lifeOf} from '../../web/yard/record'
import {fenceOf} from '../../web/yard/rounds'

export type Night={horse:number,show:number,find:Find,right:Care,need:string,row:Record<Care,[number,number]>}
export type Told={nights:Night[],mondays:{horse:number,text:string}[],slates:{horse:number,text:string}[],ahead:{horse:number,text:string}[],lines:string[]}
export function weekends(seed:number,shows=6):Told{
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:0,horse:'Paperboat',hard:1,seed},400000),y=c.state!,r=dice('weekends',seed),out:Told={nights:[],mondays:[],slates:[],ahead:[],lines:[]}
 hooks.record=(y,h)=>{const at=moment(c.season,y.week);return keep(y,{...h},lifeOf(y,h,at),at).record!};hooks.week=(q,season,away)=>afterWeek(q as K.State,season,away)
 const i=y.market.reduce((b,h,n)=>h.scope>y.market[b].scope?n:b,0);if(!K.buy(c,i)){c.cash+=500000;while(K.boxes(y)<2)K.build(c,'boxes' as never);K.buy(c,i)}
 const names=()=>y.horses.slice(0,2),plan=calendar(1).filter(q=>q.week>3&&!q.level&&!places[q.place].land),weeks=[...new Set(plan.map(q=>q.week))].slice(0,shows)
 for(const h of names())h.grade=130
 // The six are in the plan, as they are for whoever uses it.
 y.plan={v:1,season:1,made:0,aims:[],stops:weeks.map(w=>({show:plan.find(q=>q.week===w)!.id,week:w,h:names().map(h=>h.id),why:[],mine:1}))} as never
 let show=0
 while(show<weeks.length&&c.season===1){
  const at=moment(c.season,y.week),today=plan.find(q=>q.week===y.week&&q.week===weeks[show]);y.review=undefined;if(y.offer)K.answer(c,true)
  for(const [n,h] of names().entries()){
   let l=lifeOf(y,h,at)
   if(!n){l=judge(l,{did:'groom',clean:{neck:1,withers:1,back:1,croup:1,shoulder:1,belly:.8,legs:1},lay:1,gentle:.95,itched:true,feet:[true,true,true,true],felt:true,seconds:60},at).life;h.plan=1}
   else h.plan=2
   keep(y,h,l,at)
  }
  if(today&&K.arrive(c,today.id,names().map(h=>h.id))===''){
   out.lines.push(`\n${show+1}. ${places[today.place].city}, week ${today.week}`)
   for(let g=0;g<40&&y.visit&&y.visit.next<K.classes(today).length;g++){
    // The good one goes once a day, the other in all that is left.
    const n=y.visit.next,k=K.classes(today)[n],list=names(),before=y.visit.done.some((d,j)=>d?.horse===list[0].id&&K.classes(today)[j].day===k.day),h=list[before?1:n%2?1:0]??list[0]
    nights(show)
    if(K.enter(c,h.id)&&K.enter(c,list[0]===h?list[1].id:list[0].id)){K.skip(c);continue}
    while(y.visit!.live){
     const t=K.ticket(c)!,bad=t.horse===list[1],over=t.course.g.map(q=>fenceOf(t.course,q)).filter(q=>!!q) as string[],down=bad?1+Math.floor(r()*3):r()<.3?1:0
     // What fell, for the memory of the career. The bad rider leaves most of them at the oxers.
     const rails=Array.from({length:down},(_,j)=>({n:j+2,kind:(bad&&r()<.6?'oxer':over[Math.floor(r()*over.length)]) as FenceKind}));y.memory??=blank();if(down)(y.memory.facts as unknown[]).push({k:'round',at,place:today.place,level:0,cls:t.cls.kind,tall:t.cls.tall,stage:0,h:t.horse.id,fresh:t.horse.fresh,end:1,faults:down*4,time:70,limit:80,rails})
     tookPart(c,{done:true,faults:down*4,falls:0,stops:[],over:[],rubs:0,kind:t.course.mode});K.ridden(c,{status:1,score:down*4,time:Math.round((66+bell(r)*2+(bad?3:0))*100)/100,tired:t.fatigue+(bad?.12:.05)})
    }
   }
   K.endWeek(c);show++;monday()
  }else K.endWeek(c)
 }
 return out
 function nights(n:number){
  for(const e of evenings(y)){
   const l=lifeOf(y,e.h,e.at);if(l.eve?.[0]===e.at&&l.eve[1]===e.day)continue
   const [find,leg]=findOf(l,e.at,e.day,{rounds:e.rounds,down:e.down,energy:energyOf(l,e.at)},aheadOf(e)),who=y.horses.indexOf(e.h)
   const row=Object.fromEntries(cares.map(k=>{const q=cared(l,e.at,e.day,find,leg,k,true,!met(l,k),aheadOf(e)),v=keep({seed:y.seed},{...e.h},q,e.at);return [k,[energyOf(q,e.at),v.record!.training.suppleness]]})) as Night['row']
   const best=bestFor(l,find,aheadOf(e)),need=needOf(aheadOf(e))
   out.nights.push({horse:who,show:n,find,right:best,need,row})
   out.lines.push(`  ${['MON','TUE','WED','THU','FRI','SAT','SUN'][e.day+2]??e.day} ${e.h.name} (${habitOf(l)}), ${e.rounds} rounds, ${e.down} down, then ${need} (${e.to.kind} ${e.to.tall}, ${e.to.stages}): ${words.found[find]()} ${cares.map(k=>`${words.care[k]()} ${row[k].join('/')}${k===best?' *':''}`).join('  ')}`)
   keep(y,e.h,cared(l,e.at,e.day,find,leg,who?sensible(find,aheadOf(e)):best,!who||r()<.3,false,aheadOf(e)),e.at)
  }
  nightFalls(y)
 }
 function monday(){
  for(const [n,h] of names().entries()){
   const l=lifeOf(y,h,moment(c.season,y.week)),q=firstThing(c,h),line=lineOf(c,h,l),a=nextLine(c,h),text=q?firstWord(q):'nothing',board=line?slate(line).join(' '):'nothing'
   out.mondays.push({horse:n,text:text.replace(/\d+/g,'n')});out.slates.push({horse:n,text:board});out.ahead.push({horse:n,text:a.replace(/\d+/g,'n')})
   out.lines.push(`  Monday ${h.name}: first ${text}. Slate ${board} Ahead ${a||'nothing'}`);if(q)agreed(c,h,q)
  }
 }
}
// What a player would notice as the same again.
export function again(t:Told){
 const runs=(v:string[])=>{let best=0,n=0,was='';for(const q of v){n=q==='nothing'?0:q===was?n+1:1;was=q;best=Math.max(best,n)}return best},of=(n:number)=>({finds:runs(t.nights.filter(q=>q.horse===n).map(q=>q.find)),right:runs(t.nights.filter(q=>q.horse===n).map(q=>q.right)),first:runs(t.mondays.filter(q=>q.horse===n).map(q=>q.text)),slate:runs(t.slates.filter(q=>q.horse===n).map(q=>q.text))})
 return [of(0),of(1)]
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const arg=(k:string,d:number)=>+(process.argv.find(a=>a.startsWith(k+'='))?.split('=')[1]??d),t=weekends(arg('seed',4),arg('shows',6));if(!arg('quiet',0))console.log(t.lines.join('\n'))
 const many=Array.from({length:20},(_,i)=>weekends(i+1,6)),all=many.map(again);console.log('\nIn a row, seed 4:',JSON.stringify(again(t)));
 for(const n of [0,1])for(const k of ['finds','right','first','slate'] as const)console.log(['well ridden','badly ridden'][n],k,'longest run over 20 careers:',all.map(q=>q[n][k]).join(' '))
 const count=(v:string[])=>JSON.stringify(Object.fromEntries([...new Set(v)].map(k=>[k,v.filter(q=>q===k).length])));for(const n of [0,1])console.log(['well','badly'][n],count(many.flatMap(t=>t.nights.filter(q=>q.horse===n).map(q=>q.find))),count(many.flatMap(t=>t.nights.filter(q=>q.horse===n).map(q=>q.right))),count(many.flatMap(t=>t.nights.filter(q=>q.horse===n).map(q=>q.need))),count(many.flatMap(t=>t.nights.filter(q=>q.horse===n).map(q=>q.need+'/'+q.find+'='+q.right))),count(many.flatMap(t=>t.mondays.filter(q=>q.horse===n).map(q=>q.text))))
}

// Ten seasons by script for five kinds of player. All of them have the same
// hand: only what they do at home and how often they start makes the difference.
//   npx tsx tools/yard/seasons.ts caring lazy greedy breeder absent
//   SEEDS=3 SEASONS=10 npx tsx tools/yard/seasons.ts greedy
// The career, its money and the yard are the real ones. The rounds are not
// ridden: they come from the model of a rider below, which reads the mount as
// riding revision 22 is meant to. Revision 21 knows only how tired a horse
// starts. What tiredness costs was measured in it, see tests/yard/ride.test.ts.
import {bell,dice} from '../../content/people'
import {inWeek,places} from '../../content/season-plan'
import * as K from '../../web/career'
import type {Class} from '../../web/contest'
import {checked,fresh} from '../../web/vault'
import {afterWeek,kept,mountOn,tookPart} from '../../web/yard/calendar'
import {judge,needs} from '../../web/yard/care'
import {hooks} from '../../web/yard/hooks'
import {heightOf,levelOf} from '../../web/yard/growth'
import {answer,ill,signsOf,visit} from '../../web/yard/health'
import {ageOf,moment,sound,weekOf,type Life} from '../../web/yard/life'
import {keep,lifeOf} from '../../web/yard/record'
import {fenceOf,shyOn} from '../../web/yard/rounds'
import {barred,coverMare,everybody,lesson,lessonsFor,mayCover,mayMove,moveIn,nameFoal,freeName,outlook,retire,sellYoung,settleUp,shelfOf,suitors,test,valueOf} from '../../web/yard/shelf'
import {advise,readiness,write7} from '../../web/yard/training'

export const kinds=['caring','lazy','greedy','breeder','absent'] as const
export type Kind=(typeof kinds)[number]
export type Year={season:number,cash:number,worth:number,trust:number,condition:number,legs:number,sour:number,off:number,ills:number,signs:number,level:number,skill:number,rank:number,starts:number,clear:number,top3:number,wins:number,prize:number,stops:number,falls:number,horses:number,born:number,foalsold:number,ready:number}
const mean=(v:readonly number[])=>v.length?v.reduce((n,q)=>n+q,0)/v.length:0

// The rider. `have` is what this horse brings to the height today, and every
// twenty-two points less than the height asks for make rails fall 2.7 times as often.
function ride(c:K.Career,r:()=>number){
 const t=K.ticket(c)!,course=t.course,m=mountOn(c,t.horse,course),y=c.state!,at=moment(c.season,y.week),shy=new Map(shyOn(lifeOf(y,t.horse,at),at,course)),flat=course.mode===1
 const have=.3*m.strength+.25*m.technique+.2*m.care+.15*m.rideability+.1*m.suppleness,need=levelOf(t.cls.tall)
 let faults=0,falls=0;const stops:string[]=[],over:string[]=[]
 if(!flat)for(const [i,g] of course.g.entries()){
  const k=fenceOf(course,g);if(!k||g.alt)continue
  const stop=.0035*Math.exp((52-m.courage)/16+Math.max(0,need-have)/40)*(1+14*(shy.get(i)??0))*(course.mode===2?.5:1)
  if(r()<stop){stops.push(k);faults+=course.mode===2?20:4;if(r()<.06){falls=1;break}if(stops.length>1)break}
  over.push(k);if(course.mode!==2&&r()<.03*Math.exp(Math.min(60,need-have)/22)*(1+3.4*t.fatigue))faults+=4
 }
 const done=!falls&&stops.length<2,v=[6.02,6.43,5.67][K.buildOf(t.horse)]*(1.012+bell(r)*.012-t.fatigue*.05)*(course.mode===2?1.35:1),time=Math.round((course.len||400)/v*100)/100,late=Math.ceil(Math.max(0,time-course.limit)/4)
 tookPart(c,{done,faults:flat?0:faults,falls,stops,over:[...new Set(over)],rubs:0,kind:course.mode})
 return {stops:stops.length,falls,v:K.ridden(c,{status:done?1:2,score:flat?64+bell(r)*4+(m.rideability-50)*.1:faults+late,time,tired:Math.min(.85,t.fatigue+.1),...(t.cls.kind==='phases'?{part:time*.48}:{})})!}
}
// How much each of them does in one week. `every` weeks there is a show.
const ways:Record<Kind,{every:number,rounds:number,hands:number,board:boolean,over:number}>={
 caring:{every:3,rounds:2,hands:2,board:true,over:0},lazy:{every:3,rounds:2,hands:0,board:false,over:0},greedy:{every:1,rounds:4,hands:0,board:false,over:5},breeder:{every:4,rounds:2,hands:1,board:true,over:0},absent:{every:4,rounds:2,hands:0,board:false,over:0}
}
export function play(kind:Kind,seed:number,seasons=10,look?:(c:K.Career)=>void):{years:Year[],c:K.Career}{
 const c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard:1,seed}),r=dice('seasons',seed),way=ways[kind],years:Year[]=[],care=dice('hands',seed)
 hooks.record=(y,h)=>{const at=moment(c.season,y.week);return keep(y,{...h},lifeOf(y,h,at),at).record!};hooks.week=(y,s,away)=>{afterWeek(y as K.State,s,away);settleUp(c)}
 const week={trust:[] as number[],condition:[] as number[],legs:[] as number[],sour:[] as number[],ready:[] as number[]};let off=0,sick=0,signs=0,stops=0,falls=0,born=0,sold=0
 while(c.season<=seasons){
  const y=c.state!,at=moment(c.season,y.week),w=y.week;y.review=undefined;if(y.offer)K.answer(c,true)
  // Half of the time nobody is there, and from the third year on for whole seasons.
  const here=kind!=='absent'||(c.season<3||c.season%3===0)&&w%2===0
  if(here){
   for(const b of K.works)if(c.cash>(b.cost[K.step(y,b.id)]??1e12)*2.6)K.build(c,b.id)
   if(y.horses.length>1)for(const h of [...y.horses])if(kind==='greedy'&&(h.age>13||lifeOf(y,h,at).body.legs<35&&!y.visit))K.sell(c,h.id);else if(h.age>16&&y.horses.length>1)retire(c,h.id)
   const i=y.market.findIndex(h=>h.scope>=Math.max(...y.horses.map(q=>Math.min(q.scope,q.age>14?130:165)))&&h.paid<c.cash*.6);if(i>=0&&y.horses.length<K.boxes(y)-Number(kind==='breeder'))K.buy(c,i)
   if(kind==='breeder')breed()
  }
  const showing=here&&w%way.every===0,next=kind!=='absent'&&(w+1)%way.every===0,after=(w-1)%way.every===0
  // --- At home, before the week begins
  const lives=()=>y.horses.map(h=>[h,lifeOf(y,h,at)] as [K.Horse,Life])
  // A breeder looks for a small show every other time, and his own go there.
  // Whoever stays at home is brought on, and gets no week for a show or after one.
  const small=(week:number)=>kind==='breeder'&&Math.floor(week/way.every)%2===1&&y.horses.some(h=>h.age>4&&bred(h,at)),inTurn=(week:number)=>[...y.horses].sort((a,b)=>(small(week)?Number(bred(b,at))-Number(bred(a,at)):0)||b.grade-a.grade).slice(0,3),turn=new Set(inTurn(next?w+1:after?w-1:w).map(h=>h.id))
  for(const [h,l0] of lives()){
   let l=l0;for(const s of signsOf(l))if(s[3]===undefined&&here){if(kind==='greedy'){l=answer(l,s[0],0,at).life}else if(way.hands){const a=answer(l,s[0],c.cash>4000?2:1,at);l=a.life;c.cash-=a.price}}
   if(way.hands&&at-l.body.shod>=5&&next&&c.cash>4000){const v=visit(l,'farrier',at);l=v.life;c.cash-=v.price}
   if(way.hands&&care()<way.hands/2.2){
    l=judge(l,w%2?{did:'groom',clean:{neck:1,withers:1,back:.9,croup:.9,shoulder:1,belly:.5,legs:.6},lay:.85,gentle:.8,itched:care()<.6,feet:[true,true,true,true],felt:true,seconds:50}:{did:'lead',slack:.7,let:.8,frights:care()<.3?[l.fears[0]]:[],field:l.field===2?2:1,seconds:50},at).life
    if(w%4===1&&way.hands>1)l=judge(l,{did:'feed',ration:[3,Math.round(Math.max(0,Math.min(5,(needs(l)-8.9+(50-l.body.weight)*.12)/1.6))),2],treat:l.likes.find(k=>['apple','carrot','peppermint'].includes(k))??'carrot',waited:true,seconds:40},at).life
   }
   if(way.board){const a=advise(l,at,next&&turn.has(h.id)?'show':after&&turn.has(h.id)||l.body.legs<70?'rest':'build'),[own,plan]=write7(l,a.days);l=own;h.plan=plan}else h.plan=kind==='greedy'?2:kind==='absent'&&!here?h.plan:h.fresh<60?0:1
   if(kind==='greedy')l={...l,feed:[3,4,1]}
   keep(y,h,l,at)
  }
  // --- To a show, with those that may and should
  const fit=lives().filter(([h,l])=>!kept(y,h,c.season)&&h.age>4&&(kind==='greedy'?h.fresh>25:h.fresh>(way.board?80:70)&&!signsOf(l).length&&(way.board?!['over','sore','flat'].includes(readiness(l,at).state):true))).map(q=>q[0])
  // How many rounds a show has for those that were bred here.
  const chances=(s:Parameters<typeof K.admission>[1])=>K.classes(s).filter(k=>fit.some(h=>bred(h,at)&&k.need<=h.grade&&suits(h,k)&&!K.classOpen(c,s,k))).length
  const may=(s:Parameters<typeof K.admission>[1])=>K.admission(c,s).open&&K.classes(s).some(k=>!K.classOpen(c,s,k)&&fit.some(h=>h.grade>=k.need)),open=showing?inWeek(c.season,w).filter(s=>!places[s.place].land&&may(s)).sort((a,b)=>small(w)?chances(b)-chances(a)||a.level-b.level:b.level-a.level)[0]:undefined
  const go=[...fit].sort((a,b)=>(small(w)?Number(bred(b,at))-Number(bred(a,at)):0)||b.grade-a.grade||b.fresh-a.fresh).slice(0,3)
  if(open&&go.length&&K.arrive(c,open.id,go.map(h=>h.id))===''){
   for(const h of go)week.ready.push(readiness(lifeOf(y,h,at),at).score)
   // Each horse goes into the largest classes that suit it.
   const had=new Map<number,number>(),list=K.classes(open),wants=new Map(go.map(h=>[h.id,list.map((k,i)=>({k,i})).filter(({k})=>!K.classOpen(c,open,k)&&k.need<=h.grade&&suits(h,k)).sort((a,b)=>b.k.tall-a.k.tall).slice(0,way.rounds).map(q=>q.i)]))
   for(const [i,k] of list.entries()){
    const h=K.classOpen(c,open,k)?undefined:K.eligible(y,k).filter(h=>wants.get(h.id)?.includes(i)&&h.fresh>(kind==='greedy'?15:50)).sort((a,b)=>(had.get(a.id)??0)-(had.get(b.id)??0)||b.grade-a.grade)[0]
    if(!h||K.enter(c,h.id)){K.skip(c);continue}
    had.set(h.id,(had.get(h.id)??0)+1);for(;;){const q=ride(c,r);stops+=q.stops;falls+=q.falls;if(!q.v.again)break}
   }
  }
  const season=c.season,before=new Set(y.horses.filter(h=>ill(lifeOf(y,h,at),at)).map(h=>h.id)) 
  K.endWeek(c);const then=c.season>season?moment(c.season,c.state!.week):at+1
  for(const h of c.state!.horses){const l=lifeOf(c.state!,h,then);if(!sound(l))throw Error('Broken life '+h.name);week.trust.push(l.trust);week.condition.push(l.body.weight);week.legs.push(l.body.legs);week.sour.push(l.sour);signs+=signsOf(l).filter(s=>s[1]===at).length;if(ill(l,then)){off++;if(!before.has(h.id))sick++}}
  born+=shelfOf(c.state!).news.filter(n=>n[1]==='born'&&n[0]>=at&&n[0]<then).length;look?.(c)
  if(c.season>season){
   const best=[...c.state!.horses].sort((a,b)=>b.grade-a.grade)[0],book=c.state!.books.at(-1)!
   years.push({season,cash:Math.round(c.cash),worth:Math.round(c.cash+c.state!.horses.reduce((n,h)=>n+K.saleOf(h),0)+shelfOf(c.state!).young.reduce((n,q)=>n+valueOf(c.state!,q.life,c.season,then)*.85,0)),trust:mean(week.trust),condition:mean(week.condition),legs:mean(week.legs),sour:mean(week.sour),off,ills:sick,signs,level:best.grade,skill:Math.max(...c.state!.horses.map(h=>heightOf(lifeOf(c.state!,h,then).skill))),rank:book.rank,starts:book.starts,clear:book.clear,top3:book.top3,wins:book.wins,prize:book.prize,stops,falls,horses:c.state!.horses.length,born,foalsold:sold,ready:mean(week.ready)})
   for(const k of Object.keys(week) as (keyof typeof week)[])week[k]=[];off=sick=signs=stops=falls=born=sold=0
  }
 }
 checked({...fresh(),career:JSON.parse(JSON.stringify(c))});return {years,c}
 function bred(h:K.Horse,at:number){return lifeOf(c.state!,h,at).dam.startsWith('own')}
 function suits(h:K.Horse,k:Class){return k.tall<=h.grade+way.over}
 function breed(){
  const y=c.state!,at=moment(c.season,y.week),s=shelfOf(y)
  if(weekOf(at)>=9&&weekOf(at)<=26)for(const q of everybody(y,at))if(!mayCover(c,q.id)&&(q.where==='field'||y.horses.length>1)&&s.young.length+s.due.length<5&&c.cash>9000){
   test(c,q.id);const fair=suitors(c).filter(f=>f.stallion&&f.fee<c.cash*.12).map(f=>({f,o:outlook(c,q.id,f)})).filter(x=>x.o.risk.wffs===0&&x.o.risk.f<.03).sort((a,b)=>b.f.fee-a.f.fee)[0];if(fair)coverMare(c,q.id,fair.f.key,fair.f.ways[0])
  }
  for(const q of [...s.young]){
   if(!q.name)nameFoal(c,q.id,freeName(y,q.id));const l=lessonsFor(q,at)[0];if(l&&care()<.7)lesson(c,q.id,l.id,.8)
   const a=ageOf(q.life,at),good=heightOf(q.life.cap);if(a>=2&&weekOf(at)>20&&good<145&&!sellYoung(c,q.id))sold++
   else if(a>=4){if(!mayMove(c,q.id)){moveIn(c,q.id);continue}if(mayMove(c,q.id)==='boxes'){const old=[...y.horses].filter(h=>h.age>14||h.scope<good-5).sort((a,b)=>a.scope-b.scope)[0];if(old&&!y.visit){if(old.sex===0&&old.scope>=145&&!barred(y,old.id,at)||old.age>15)retire(c,old.id);else K.sell(c,old.id);if(!mayMove(c,q.id))moveIn(c,q.id)}else if(!sellYoung(c,q.id))sold++}}
  }
 }
}
if(process.argv[1]?.endsWith('seasons.ts')){
 const asked=process.argv.slice(2).filter((k):k is Kind=>kinds.includes(k as Kind)),seeds=+(process.env.SEEDS??2),seasons=+(process.env.SEASONS??10)
 for(const k of asked.length?asked:kinds){
  const t0=Date.now(),runs=Array.from({length:seeds},(_,i)=>play(k,21+i,seasons)),all=runs.map(q=>q.years),avg=(s:number,f:(y:Year)=>number)=>mean(all.map(v=>f(v[s]))),n=(v:number,d=0)=>v.toFixed(d)
  console.log(`\n### ${k}\n\n| Season | Account | With horses | Trust | Weight | Legs | Weeks off | Ill | Signs | Ready | Best at | Skill | Starts | Clear | First 3 | Won | Stops | Falls | Rank | Horses | Born | Foals sold |\n|${' ---: |'.repeat(22)}`)
  for(let s=0;s<seasons;s++)console.log('| '+[s+1,n(avg(s,y=>y.cash)),n(avg(s,y=>y.worth)),n(avg(s,y=>y.trust)),n(avg(s,y=>y.condition)),n(avg(s,y=>y.legs)),n(avg(s,y=>y.off),1),n(avg(s,y=>y.ills),1),n(avg(s,y=>y.signs),1),n(avg(s,y=>y.ready)),n(avg(s,y=>y.level)/100,2),n(avg(s,y=>y.skill)/100,2),n(avg(s,y=>y.starts)),n(100*avg(s,y=>y.clear/Math.max(1,y.starts)))+' %',n(100*avg(s,y=>y.top3/Math.max(1,y.starts)))+' %',n(avg(s,y=>y.wins),1),n(avg(s,y=>y.stops),1),n(avg(s,y=>y.falls),1),n(avg(s,y=>y.rank)),n(avg(s,y=>y.horses),1),n(avg(s,y=>y.born),1),n(avg(s,y=>y.foalsold),1)].join(' | ')+' |')
  // Who stands in the yard at the end, with the first of them.
  const {c}=runs[0],at=moment(c.season,c.state!.week);console.log('\nIn the yard of the first career at the end: '+c.state!.horses.map(h=>{const l=lifeOf(c.state!,h,at);return h.name+(l.dam.startsWith('own')?' (bred here)':'')+', '+h.age+', ready for '+(h.grade/100).toFixed(2)+' of '+(h.scope/100).toFixed(2)+', trust '+l.trust.toFixed(0)}).join('; ')+'. In the field: '+shelfOf(c.state!).young.length+' youngsters, '+shelfOf(c.state!).old.length+' retired.')
  // What came of the horses that were bred here, in all of the careers.
  const own=runs.flatMap(({c})=>c.state!.horses.filter(h=>lifeOf(c.state!,h,moment(c.season,c.state!.week)).dam.startsWith('own')))
  if(own.length)console.log('\nBred here and in a box at the end, all careers: '+own.map(h=>`${h.name}, ${h.age}, ${h.rides} rounds, ${h.clear} clear, ${h.wins} won, ready for ${(h.grade/100).toFixed(2)} of ${(h.scope/100).toFixed(2)}`).join('; ')+'.')
  console.error(k,((Date.now()-t0)/1000).toFixed(1)+' s')
 }
}

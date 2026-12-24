// Read a career aloud: everything that somebody says in it, in order, with the
// week, the place and the facts behind it.
//
//   npx tsx tools/career/tell.ts [weak|fair|strong] [seed] [seasons] [en|de] [plain]
//
// The three riders also answer differently. The weak one hides things and goes
// on, the fair one says how it is, the strong one wants to win.
import {side} from '../../web/career/side'
import {pathToFileURL} from 'node:url'
import {dateOf,dates,levels,places,showOf,type Show} from '../../content/season-plan'
import * as K from '../../web/career'
import type {Class} from '../../web/contest'
import {dice} from '../../content/people'
import {lineups,stamp,takes,wants} from '../../web/rivals'
import type {Plan} from '../../web/career/plan'
import {riders,type Fact,type Memory,type Rider,type Who} from '../../web/career/facts'
import {aims,said as aimLine,type Aims,type Now} from '../../web/career/aims'
import {keep,seasonOf,vows,warmth,weekOf} from '../../web/career/memory'
import {read,remember,scene,settle,type Effect,type Moment,type Told,type Where} from '../../web/career/story'
import {nearest} from '../../web/career/story'
import type {Lang} from '../../content/story/text'
import {month as monat,place as ort} from '../../content/story/de/words'
import {play,tell as factLine,type At,type Level} from './play'

// Who of the three rides nowhere this week.
let week:{key:string,on:Set<number>}|undefined
function idle(c:K.Career,m:Memory):Rider[]{
 const y=c.state!,key=[y.seed,c.season,y.week].join('/');if(week?.key!==key)week={key,on:new Set(Object.values(lineups(y.world,y.seed,c.season,y.week,K.ranks(c),undefined)).flatMap(l=>l.riders))}
 return riders.filter(r=>!week!.on.has(m.ids[r]!)&&!y.visit?.line.riders.includes(m.ids[r]!))
}
const ways:Record<Level,Record<string,number>>={
 weak:{dream:1,water:2,double:2,dontask:0,phone:1,note:1,askme:1,favour:0,rein:1,price:2,question:1,week:1,figure:1,howhigh:2,saywhich:1,doweask:0},
 fair:{dream:0,water:1,double:1,dontask:1,phone:0,note:0,askme:0,favour:1,rein:0,price:1,question:0,week:0,figure:0,howhigh:0,saywhich:0,doweask:1},
 strong:{dream:2,water:0,double:0,dontask:0,phone:2,note:0,askme:0,favour:0,rein:0,price:0,question:2,week:1,howhigh:1,saywhich:2,doweask:0}}
export type Spoken={told:Told,answer?:number,memory:Memory,at:number,where:Where,place?:string}
export type Goal={at:number,aims:Aims,memory:Memory,now:Now}
export type Telling={seed:number,level:Level,seasons:number,team?:string,horse?:string,forget?:boolean,winter?:(m:Memory,now:number)=>void,on?:(s:Spoken)=>void}
export function telling(o:Telling){
 const said:Spoken[]=[],goals:Goal[]=[],resting=new Map<number,number>(),sales:{h:number,price:number,to:Who}[]=[]
 let plan:Plan|undefined,year=1,dawn=false,scratched=false,moments=0
 const write=(m:Memory,...f:Fact[])=>{m.facts.push(...f)}
 // What the career will do with an answer. Here it is done just well enough to go on.
 function carry(e:Effect,at:At,vows:Fact[]){
  const c=at.career,y=c.state!,m=at.memory,now=stamp(c.season,y.week),horse=(id:number)=>y.horses.find(q=>q.id===id)
  switch(e.k){
   case 'cash':c.cash+=e.n;break
   case 'fresh':{const h=horse(e.h);if(h)h.fresh=Math.min(100,Math.max(0,h.fresh+e.n));break}
   case 'scratch':scratched=true;break
   case 'rest':resting.set(e.h,e.until);break
   case 'sell':sales.push({h:e.h,price:e.price,to:e.to});break
   case 'leave':sales.push({h:e.h,price:0,to:'philippa'});break
   case 'hurt':{const h=horse(e.h);if(h&&e.weeks){h.fresh=Math.min(h.fresh,12);resting.set(e.h,now+e.weeks)}write(m,{k:'body',at:now,h:e.h,what:'hurt',...(e.weeks?{weeks:e.weeks}:{})});break}
   case 'sound':write(m,{k:'body',at:now,h:e.h,what:'sound'});break
   case 'refuse':write(m,{k:'trade',at:now,what:'refused',h:e.h,price:e.price,to:e.to});break
   case 'horse':{
    const id=y.nextHorse++;y.horses.push(K.newHorse(id,3,c.season,{name:e.name,sex:e.sex,age:e.age,grade:e.ready,scope:e.scope}))
    m.horses[id]={name:e.name,sex:e.sex,look:3,born:c.season-e.age,from:e.from as 'philippa',owner:e.from};write(m,{k:'trade',at:now,what:'bought',h:id,from:e.from})
    // A promise that comes with a horse is a promise about that horse.
    for(const v of vows)if(v.k==='vow'&&v.h===undefined)v.h=id
   }
  }
 }
 function ask(at:At,where:Where|Where[],more:Partial<Moment>={}){
  const c=at.career,y=c.state!,m=at.memory,now=stamp(c.season,y.week),v=y.visit
  const base:Omit<Moment,'where'>={at:now,seed:o.seed,horses:y.horses.map(h=>({h:h.id,fresh:Math.round(h.fresh),ready:h.grade,worth:K.valueOf(h)})),room:K.boxes(y)-y.horses.length,cash:c.cash,
   ...(at.show?{show:{place:at.show.place,level:at.show.level}}:{}),...(v?{here:riders.filter(r=>v.line.riders.includes(m.ids[r]!)),...(v.live?{with:riders.filter(r=>v.live!.rows.some(q=>q.id===m.ids[r]))}:{}),free:idle(c,m),...(v.called?{called:true,side:side(c)}:{})}:{}),...more}
  moments++
  const list=(Array.isArray(where)?where:[where]).map(where=>({...base,where})),t=list.length>1?nearest(m,list):scene(m,list[0]);if(!t)return
  const n=read(m,t).answers.length,answer=n?Math.min(n-1,ways[o.level][t.scene]??Math.floor(dice(o.seed,'answer',t.scene,now)()*n)):undefined
  // Read before anything is written down, the way the player sees it.
  const s:Spoken={told:t,memory:{...m,facts:[...m.facts],horses:structuredClone(m.horses)},at:now,where:t.moment.where,...(at.show?{place:at.show.place}:{}),...(answer!==undefined?{answer}:{})}
  said.push(s)
  const r=remember(m,t,answer);m.next+=r.vows.length;if(r.dream)m.dream=r.dream
  write(m,r.said,...r.vows);for(const e of r.effects)carry(e,at,r.vows)
  o.on?.(s)
 }
 const morning=(at:At)=>{
  const c=at.career,y=c.state!,now=stamp(c.season,y.week)
  while(sales.length&&!y.visit){
   const q=sales.shift()!,h=y.horses.find(p=>p.id===q.h);if(!h||y.horses.length<2)continue
   const v=h.owner?0:K.saleOf(h);if(!(h.owner?K.handBack:K.sell)(c,h.id))continue
   c.cash+=q.price-v;write(at.memory,{k:'trade',at:now,what:'sold',h:q.h,price:q.price,to:q.to});if(q.to==='valentin'&&wants(h))takes(y.world,'valentin',h)
  }
  write(at.memory,...settle(at.memory,now))
  // What comes next is what stands in the plan.
  const stops=(plan?.season===c.season?plan.stops:[]).filter(q=>q.week>=y.week).flatMap(q=>{const s=showOf(c.season,q.show);return s?[{at:stamp(c.season,q.week),place:s.place,level:s.level,first:q.why.some(w=>w.k==='door')}]:[]})
  ask(at,['morning','plan','letter','market'],stops.length?{soon:stops}:{})
  const view:Now={at:now,horses:y.horses.map(h=>({h:h.id,fresh:Math.round(h.fresh),ready:h.grade})),soon:stops,doors:stops.filter(q=>q.first),licensed:K.licensed(y)}
  goals.push({at:now,aims:aims(at.memory,view),memory:{...at.memory,facts:[...at.memory.facts],horses:structuredClone(at.memory.horses)},now:view})
 }
 const open=(at:At)=>{if(!dawn){dawn=true;const {show,...rest}=at;ask(rest,'morning')}}
 const inClass=(k:Class,stage:number)=>({cls:k.kind,tall:k.tall,stage})
 const run=play({rash:{weak:.3,fair:.12,strong:.2}[o.level],seed:o.seed,level:o.level,seasons:o.seasons,...(o.team?{team:o.team}:{}),...(o.horse?{horse:o.horse}:{}),on:{
  // The fair one means it when the last show of a horse has a name.
  home:h=>(resting.get(h.id)??0)>0&&resting.get(h.id)!>=nowOf()||o.level==='fair'&&!!memory&&vows(memory,'tomek','last').some(v=>v.h===h.id&&v.until<nowOf()),
  theirs:h=>!!memory?.horses[h.id]?.owner,
  plan(p){plan=p},
  arrive(at){memory=at.memory;career=at.career;open(at);ask(at,'arrive')},
  enter(at,k,h){
   scratched=false
   if((resting.get(h.id)??0)>=nowOf())return false
   const more={h:h.id,day:k.day,cls:inClass(k,0)}
   if(k.day>0)ask(at,'eve',{...more,day:k.day-1})
   if(scratched){resting.set(h.id,nowOf());return false}
   ask(at,'walk',more)
  },
  gate(at,t){ask(at,'gate',{h:t.horse.id,day:t.cls.day,cls:inClass(t.cls,t.stage)})},
  round(f,at){write(at.memory,...settle(at.memory,f.at))},
  result(f,at){const more={h:f.h,day:f.day,cls:{cls:f.cls,tall:f.tall,stage:0}};ask(at,'after',more);ask(at,'evening',more)},
  leave(at){ask(at,'drive')},
  // Winter comes before January, although the week has turned already.
  week(_,at){memory=at.memory;career=at.career;open(at);if(at.career.season===year)morning(at)},
  season(at,season){
   const y=at.career.state!,then={career:{...at.career,season,state:{...y,week:50}},memory:at.memory};ask(then,'winter');ask(then,'winter');year=at.career.season
   // What nobody would still talk about is forgotten at the end of a year.
   o.winter?.(at.memory,stamp(year,1))
   if(o.forget){const left=keep(at.memory,stamp(year,1)).facts;at.memory.facts.splice(0,Infinity,...left)}
   if(year<=o.seasons)morning(at)
  }
 }})
 function nowOf(){return career?stamp(career.season,career.state!.week):0}
 return {...run,said,goals,moments}
}
let memory:Memory|undefined,career:K.Career|undefined

export const names:Record<Who,string>={hanneke:'Hanneke',tomek:'Tomek',philippa:'Philippa',halvard:'Halvard',luana:'Luana',valentin:'Valentin'}
const german:Record<Where,string>={morning:'morgens',plan:'Planung',arrive:'Ankunft',eve:'am Abend davor',walk:'Parcoursbesichtigung',gate:'am Einritt',after:'nach der Runde',evening:'abends im Stall',drive:'Heimfahrt',market:'Markt',letter:'Brief',winter:'Winter'}
export function printed(s:Spoken,lang:Lang='en',grey=true):string{
 const r=read(s.memory,s.told,lang),out:string[]=[],week=weekOf(s.at),dim=(t:string)=>grey?'\x1b[90m'+t+'\x1b[0m':'  · '+t
 const de=lang==='de',a=dateOf(week,3),b=dateOf(week,6),date=week>49?(de?'Winter':'winter'):de?`${a.day}.${a.month===b.month?'':' '+monat(s.at)}–${b.day}. ${monat(s.at+(a.month===b.month?0:1))}`:dates(week)
 const where=s.place?de?ort(s.place):places[s.place].city:de?'zu Hause':'at home'
 out.push(`[${seasonOf(s.at)} · ${date} · ${where} · ${de?german[s.where]:s.where}] ${names[s.told.who]}  (${s.told.scene}/${s.told.take})`)
 const line=(l:typeof r.lines[number],by=' ')=>out.push(typeof l==='string'?`${by} ${lang==='de'?'„'+l+'“':'“'+l+'”'}`:`${by} ${l.see}`)
 r.lines.forEach(l=>line(l))
 r.answers.forEach((a,i)=>{out.push(`   ${i===s.answer?'▸':'·'} ${a.say}`);if(i===s.answer)a.reply.forEach(l=>line(l,'    '))})
 out.push(...s.told.found.facts.map(f=>dim(`${seasonOf(f.at)}/${weekOf(f.at)} ${'place' in f&&f.place?places[f.place].city+' ':''}${f.k==='said'?'said '+f.scene+(f.answer!==undefined?' → '+f.answer:''):f.k==='vow'?`vow to ${f.to}: ${f.what} until ${seasonOf(f.until)}/${weekOf(f.until)}`:factLine(f,s.memory)}`)))
 return out.join('\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [level='fair',seed='7',seasons='1',lang='en',plain]=process.argv.slice(2) as [Level,string,string,Lang,string?]
 const run=telling({level,seed:+seed,seasons:+seasons}),shows=run.done.reduce((n,d)=>n+d.shows,0)
 // Once a month what you ride for, as far as it has changed.
 const goals=run.goals.filter((g,i,l)=>g.at<=run.said.at(-1)!.at&&(!i||dateOf(weekOf(g.at),3).month!==dateOf(weekOf(l[i-1].at),3).month)),shown:Record<string,string>={}
 const heads=lang==='de'?{near:'Als Nächstes',season:'Dieses Jahr',dream:'Irgendwann'}:{near:'Next',season:'This year',dream:'One day'}
 const tellGoals=(to:number)=>{while(goals.length&&goals[0].at<to){const g=goals.shift()!,out=(['near','season','dream'] as const).flatMap(k=>{const s=aimLine(g.memory,g.aims[k],g.now,lang);if(shown[k]===s)return [];shown[k]=s;return ['   '+heads[k]+': '+s]});if(out.length)console.log(out.join('\n')+'\n')}}
 for(const s of run.said){tellGoals(s.at);console.log(printed(s,lang,!plain)+'\n')}
 const now=stamp(run.career.season,run.career.state!.week),count=(ok:(s:Spoken)=>unknown)=>run.said.filter(ok).length
 console.log(`${run.said.length} scenes in ${run.moments} moments, ${shows} shows, ${count(s=>s.place)} there and ${count(s=>!s.place)} at home. ${Object.keys(names).map(w=>names[w as Who]+' '+count(s=>s.told.who===w)).join(', ')}.`)
 for(const w of Object.keys(names) as Who[]){const q=warmth(run.memory,w,now);console.log(`${names[w]} ${q.n}: ${q.why.slice(0,4).map(r=>r.n+' '+r.why).join(', ')}`)}
}
export {levels,type Show,type Rider}

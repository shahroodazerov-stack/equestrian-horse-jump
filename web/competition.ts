import {Course,lazyList,ring,schooling,dressage,xc} from '../content/courses'
import {raised} from '../content/classes'
import {byEase,trails} from '../content/country'
import {partOf} from '../content/stretch'
import {rand} from './mesh'
import {overTime,point,timed} from './judging'
import {railAt} from './show'
import {galloped,older,rated,strain,tested} from './career/riding'
// The first riding that had rivals of its own in a championship. Those of 24 and later
// ride like the best of a show.
const begun=23
export const pairs=[
 {horse:'Thalia',name:'Elena Vardis',team:'GRE',bib:124,desc:'Dark bay warmblood · Balanced canter, responsive to a half-halt.'},
 {horse:'Orion',name:'Marcus Bell',team:'GBR',bib:209,desc:'Black warmblood · A long stride with more time needed to rebalance.'},
 {horse:'Sienna',name:'Marta Rovelli',team:'ITA',bib:316,desc:'Chestnut mare · Shorter strides and precise turns on tight lines.'}]
export const gp=dressage('gp','Grand Prix'),special=dressage('special','Grand Prix Special'),music=dressage('music','Freestyle'),eventTest=dressage('event','Eventing dressage')
// The friendliest course across the country. Until riding 30 it was the one of Attica (`xc`), and a
// three-day event that was begun there ends there.
export const park=trails[byEase[0]]
const practiceMakers:(()=>Course)[]=[()=>schooling,()=>dressage('test','Schooling test'),()=>partOf('Water complex'),()=>partOf('Narrow or wide'),()=>park]
export const practice:Course[]=lazyList(practiceMakers.length,i=>practiceMakers[i]())
// From round to round the fences go up, as in a real championship: 1.35 m in the
// first qualifier, 1.50 m in the last final. Three-day horses jump 1.25 and 1.30 m.
const tall=[135,140,145,145,150],jumping=lazyList(5,i=>raised(ring[i],tall[i]))
// The same course has another name where it is another round.
const called=(c:Course,name:string):Course=>({...c,name}),halves=['First round','Second round']
function lazyProp<T extends object,K extends keyof T>(obj:T,key:K,make:()=>T[K]):T{
 let v:T[K]|undefined
 Object.defineProperty(obj,key,{enumerable:true,configurable:true,get(){if(v===undefined){v=make();Object.defineProperty(obj,key,{value:v,writable:true,enumerable:true,configurable:true})}return v}})
 return obj
}
export const programs=[
 lazyProp({id:'jump',name:'Individual championship',stages:undefined as unknown as Course[],desc:'Three qualifiers · Final A and B'},'stages',()=>jumping),
 lazyProp({id:'short',name:'Condensed final',stages:undefined as unknown as Course[],desc:'Two rounds under floodlights'},'stages',()=>jumping.slice(3)),
 lazyProp({id:'team',name:'Team jumping',stages:undefined as unknown as Course[],desc:'Best three of four per nation'},'stages',()=>jumping.slice(0,2).map((c,i)=>called(c,halves[i]))),
 lazyProp({id:'dress',name:'Individual dressage',stages:undefined as unknown as Course[],desc:'Grand Prix · Special · Freestyle'},'stages',()=>[gp,special,music]),
 lazyProp({id:'event',name:'Three-day event',stages:undefined as unknown as Course[],desc:'Dressage · Cross-country · Two jumping rounds'},'stages',()=>[eventTest,park,called(raised(ring[0],125),'First jumping round'),called(raised(ring[3],130),'Second jumping round')])]
// The rounds as they were when all of them stood at one height. A championship that was
// begun then is ridden to its end over the same fences.
let levelCache:Record<string,Course[]>|undefined
const levelOf=()=>levelCache??={jump:ring.slice(0,5),short:ring.slice(3,5),team:[ring[0],ring[1]],event:[eventTest,xc,ring[0],ring[3]]}
export const stagesOf=(s:Pick<Session,'id'|'v'|'open'>):Course[]=>{
 const all=(s.v??older)<begun&&levelOf()[s.id]||programs.find(p=>p.id===s.id)!.stages
 return s.id==='event'&&!s.open?all.map(c=>c===park?xc:c):all
}
export const disciplines=[
 lazyProp({title:'Jumping',courses:undefined as unknown as Course[],programs:[0,1,2]},'courses',()=>[schooling,...ring]),
 lazyProp({title:'Dressage',courses:undefined as unknown as Course[],programs:[3]},'courses',()=>[practice[1],gp,special,music]),
 lazyProp({title:'Eventing',courses:undefined as unknown as Course[],programs:[4]},'courses',()=>[eventTest,park,practice[2],practice[3]])]
export type Result={status:number,score:number,time:number}
export type Rival={name:string,team:string,bib:number,risk:number,results:Result[],out:boolean,total:number,player:boolean}
export type Standing={team:string,total:number,names:string[],drop:string[]}
export type Entrant={name:string,team:string,bib:number}
export type Session={id:string,horse:number,entrant?:Entrant,stage:number,seed:number,field:Rival[],teams:Standing[],ended:boolean,reason:string,fatigue:number,
 // The riding that its jumping rounds are ridden on, and its rivals measured
 // against. Not there in a championship from before: that one is finished on `older`.
 v?:number,
 // The riding of its dressage tests, with rivals to match. Not there in one from before.
 flat?:number,
 // The riding of its cross-country, on the friendliest of the eight courses. Not there in one that goes to Attica.
 open?:number}
const first=['Clara','Noah','Julia','Iris','Jo','Lina','Max','Fiona','Kara','Hugo','Ivo','Nina','Dani','Maya','Ana','Alix','Theo','Lucas','Nora','Luis','Dario']
const teams=['GRE','ITA','GBR','GER','USA','CAN','NZL','AUT','BRA','FRA','ESP','BEL','SWE','DEN','AUS','SUI','NED','IRL']
const last=['Asteri','Fiore','Vale','Heller','Castro','Page','Winter','Hart','Freire','Legrand','Rosa','Delcourt','Sund','Holm','Lane','Berger','Vos','Quill']
// The rider is declared under their own name and nation at the draw. A nation
// without a team of its own takes the place of the last one.
export function create(id:string,horse:number,seed=20482,entrant?:Entrant):Session{
 let field:Rival[]=[],p=entrant??pairs[horse],r=rand(seed)
 const nations=teams.includes(p.team)?teams:[...teams.slice(0,-1),p.team]
 nations.forEach((team,i)=>{
  for(let j=0;j<(id==='event'?5:4);j++){
   const player=team===p.team&&j===0
   field.push({team,bib:player?p.bib:401+field.length,name:player?p.name:first[(j*3+i)%first.length]+' '+last[i],results:[],risk:r(),total:0,player,out:false})
  }
 })
 for(let j=field.length-1;j>0;j--){let k=Math.floor(r()*(j+1));[field[j],field[k]]=[field[k],field[j]]}
 return {id,horse,...(entrant?{entrant}:{}),stage:0,seed,field,teams:[],ended:false,reason:'',fatigue:0,v:rated,...(id==='dress'||id==='event'?{flat:tested}:{}),...(id==='event'?{open:galloped}:{})}
}
// What this round is ridden on. A three-day event remembers the riding of its day across the
// country. One that was begun before it did so gallops on the old one until 25, and from 30 on
// the riding of the single rides.
export const ridingOf=(s:Session,c:Course)=>(c.mode===1?s.flat:c.mode===2?s.open??((s.v??0)<30?undefined:galloped):c.mode?undefined:s.v)??older
// How tired the horse starts, in the words of that riding.
export const tiredOf=(s:Session,c:Course)=>ridingOf(s,c)===older?s.fatigue:strain(s.fatigue)
export const convert=(score:number)=>Math.round((100-score)*15)/10
export const mean=(r:Result[])=>r.reduce((s,v)=>s+v.score,0)/r.length
// How the others jump on the riding of version 23, set beside the scripted riders by
// tools/career/medals.ts: rails of one fence of 1.28 m for the weakest of them, how
// much less the best has, how fast it grows with the height, stops, and metres a
// second of the slowest, for the better one and for the day. On 25 the player has the
// aids in his own hands and is clear less often, so the others were measured again. On
// 24, which only schools, they ride like the best of a show, see railAt.
type Others={rail:number,better:number,steep:number,stop:number,shy:number,pace:number,swift:number,day:number}
const others:Record<number,Others>={
 23:{rail:.12,better:.07,steep:2.4,stop:.003,shy:.006,pace:5.51,swift:.35,day:.5},
 25:{rail:.135,better:.075,steep:2.4,stop:.003,shy:.006,pace:5.51,swift:.3,day:.4},
 // Ridden again on 30: a good rider wins the jumping in 14 of 100, a practised one in 30, whoever
 // asks for no leg of his own in none. The numbers of 25 do that.
 30:{rail:.135,better:.075,steep:2.4,stop:.003,shy:.006,pace:5.51,swift:.3,day:.4}
}
// The others across the country were set beside the time allowed in Attica. Where a course allows
// more or less of it, they ride as much slower or faster.
const attica=xc.len/xc.limit
export function rivalResult(q:Rival,c:Course,seed:number,riding=older):Result{
 let r=rand(seed+q.bib*1234567),h=q.risk
 if(c.mode===1){
  const duration=c.id==='gp'?340:c.id==='special'?420:c.id==='music'?342:c.id==='event'?106:135
  // Set beside the riders of tools/riding/dressage.ts. Over the three tests of a championship
  // clean aids of one's own are worth 83 %, clean aids on keys with Club 75 %, a guided ride without
  // a fault 71 %, and one that asks for every figure a second late 63 %.
  return {status:1,score:riding===older?52+h*21+r()*10:49.1+h*27+r()*9,time:duration*(.94+r()*.14)}
 }
 const field=c.mode?undefined:others[riding]
 // Across country every scripted rider is home inside the time since 30. The others were
 // half of them late at the pace of before, and that was a lead for nothing.
 let time=Math.round(100*c.len/(field?field.pace+field.swift*h+field.day*r():c.mode===2?riding>=30?9.35+.25*h+.8*r():8.84+.35*h+.92*r():5.48+.35*h+.92*r())*(c.land?attica*c.limit/c.len:1))/100
 let score=0,stops=0
 for(let g of c.g)if(g.k&&!g.alt){
  if(field){
   if(r()<field.stop+field.shy*(1-h))stops++
   else if(r()<(field.rail-field.better*h)*Math.exp(field.steep*((g.k===2?1.28:g.h)-1.28)))score+=4
   continue
  }
  if(r()<.008+.013*(1-h))stops++
  else if(c.mode!==2&&r()<(riding>begun?g.k===2?.08:railAt(g.h,.3+.6*h):(.11-.07*h)*g.h+(g.k===2?.08:0)))score+=4
 }
 time+=stops*9
 score+=c.mode===2?20*stops+(stops>1?20:0):4*stops
 score=point(score+overTime(time,c.limit,c.mode))
 return {score,status:stops>=(c.mode===2?3:2)?2:time>2*c.limit?4:1,time}
}
export function compare(s:Session,a:Rival,b:Rival){
 const ra=a.results.at(-1),rb=b.results.at(-1)
 return Number(a.out)-Number(b.out)||(s.id==='dress'?timed(b.total)-timed(a.total):timed(a.total)-timed(b.total))||
 (s.id==='dress'?timed(rb?.score||0)-timed(ra?.score||0):timed(ra?.time||0)-timed(rb?.time||0))
}
export function order(s:Session){return [...s.field].sort((a,b)=>compare(s,a,b))}
export const placeOf=(s:Session,rows:Rival[],r:Rival)=>r.out?0:1+rows.findIndex(q=>!compare(s,r,q))
export function teamSheet(field:Rival[]){
 const list:Standing[]=[]
 // Yours may be none of the eighteen above, and then it took the place of the last one.
 const here=new Set(field.map(o=>o.team))
 for(const team of [...teams.filter(t=>here.has(t)),...[...here].filter(t=>!teams.includes(t))]){
  let q=field.filter(o=>o.team===team).sort((a,b)=>Number(a.out)-Number(b.out)||a.total-b.total)
  const counted=q.filter(a=>!a.out).slice(0,3)
  list.push({team,total:counted.length===3?counted.reduce((s,a)=>s+a.total,0):99999,names:counted.map(a=>a.name),drop:q.filter(a=>!counted.includes(a)).map(a=>a.name)})
 }
 return list.sort((a,b)=>a.total-b.total)
}
export function advance(s:Session,player:Result,fatigue:number){
 if(s.ended)return s
 const stages=stagesOf(s),idx=s.stage,c=stages[idx]
 for(let row of s.field){
  if(row.out)continue
  let r=row.player?{...player}:rivalResult(row,c,s.seed+idx*17,ridingOf(s,c))
  if(s.id==='event'&&idx===0)r.score=convert(r.score)
  row.results.push(r)
  if(r.status!==1)row.out=true
  row.total=s.id==='dress'?mean(row.results):s.id==='jump'&&idx===3?r.score:row.total+r.score
 }
 if(s.id==='team'||s.id==='event'&&idx<3)s.teams=teamSheet(s.field)
 let ranked=order(s).filter(row=>!row.out),p=s.field.find(a=>a.player)!
 s.reason=p.out?player.status===6?'Retired':player.status===7?'Withdrawn':'Eliminated':''
 if(s.id==='jump'&&idx===2){
  let quota:Record<string,number>={},count=0
  for(let r of ranked){
   quota[r.team]=(quota[r.team]||0)+1
   r.out=quota[r.team]>3||++count>45
  }
  if(p.out)s.reason='Outside the top 45 or national quota'
 }
 let cap=s.id==='jump'&&idx===3?20:s.id==='event'&&idx===2?25:0
 if(cap){
  for(let i=cap;i<ranked.length;i++)if(ranked[i].total>ranked[cap-1].total||s.id==='event')ranked[i].out=true
  if(p.out)s.reason='Outside the top '+cap
 }
 s.stage++;s.fatigue=fatigue*.4;s.ended=p.out||s.stage>=stages.length
 if(!s.reason)s.reason=s.ended?'Championship complete':'Qualified for '+stages[s.stage].name
 return s
}

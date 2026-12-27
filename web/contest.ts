// The classes of a show: what is jumped, how it is judged and what it pays.
import {coursesAt,groundsAt} from '../content/circuit'
import {raised,sixbars} from '../content/classes'
import {floors} from '../content/small'
import {cut as shorter,shortened} from '../content/jumpoff'
import {sunday,sundayOf} from '../content/sunday'
import {isDrawn} from '../content/drawn'
import {trailOf} from '../content/country'
import {places,type Show,type Tour} from '../content/season-plan'
import {real} from '../content/strength'
import {bare,entries,figures,purses,special,starts} from '../content/money'
import {dice} from '../content/people'
import type {Course} from '../content/courses'
import {Happens} from '../content/ride-events'
import type {Laid} from './career/laid'
import {eventTest} from './competition'
import {ability,flat,green,keen,patient,pick,round,sizes,type Lineup,type Rival,type Sheet,type World} from './rivals'

export type Kind='speed'|'clock'|'phases'|'jumpoff'|'grandprix'|'derby'|'bars'|'nations'|'final'|'ride'|'combined'|'championship'
// `need` is the height a horse has to be ready for, in centimetres.
export type Class={kind:Kind,name:string,day:number,tall:number,purse:number,fee:number,points:number,need:number,stages:number,tour?:Tour,final?:Tour,
 // Horses that are ready for more than this stay out of it.
 upto?:number,
 // The first so many of the days before start in it, and `back` is the class for
 // the others. See web/career/cut.ts.
 seats?:number,back?:1,
 // The number its dice are thrown with, where that is not its place in the list.
 draw?:number}
export const kinds:Record<Kind,string>={speed:'Speed class',clock:'Against the clock',phases:'Two phases',jumpoff:'Jump-off class',grandprix:'Grand Prix',derby:'Derby',bars:'Six bars',nations:'Nations Trophy',final:'Final',ride:'Cross-country',combined:'Dressage and cross-country',championship:'Championship'}
export const how:Record<Kind,string>={
 speed:'One short round. The fewest faults win, and the clock splits a tie.',
 clock:'One round. The fewest faults win, and the clock splits a tie.',
 phases:'One round in two halves. Only the second is against the clock, and the faults of both count.',
 jumpoff:'Whoever is clear, with no rail down, rides once more, shorter and against the clock.',
 grandprix:'Whoever is clear, with no rail down, comes back for the jump-off against the clock.',
 derby:'One long round. The fewest faults win, and the clock splits a tie.',
 bars:'Six uprights in a line. Clear rounds come back over higher bars.',
 nations:'Four riders a team, two rounds. The best three scores of each round count.',
 final:'Two rounds. The best ten come back with their faults, and the time of the second round decides.',
 ride:'Refusals cost 20, then 40. Each second over the time allowed costs 0.4. Of two with the same score the one nearer to the time allowed is in front. Walking or waiting after the last fence costs 20.',
 combined:'Dressage penalties carry over to the cross-country the next day.',
 championship:'Speed round, team round and final. Each second behind the leader of the first costs half a fault.'}
// Height of the speed class, the middle class and the Grand Prix, then points of
// the Grand Prix. What they pay and cost is in content/money.ts.
const table=[{h:[110,120,130],pts:0},{h:[125,130,140],pts:20},{h:[135,140,145],pts:36},{h:[140,145,150],pts:58},{h:[145,150,155],pts:84},{h:[145,150,160],pts:115}]
const middle:Kind[]=['clock','phases','jumpoff','phases','jumpoff','jumpoff']
export const days=['Wednesday','Thursday','Friday','Saturday','Sunday']
// Starters of a Grand Prix with one to five stars, about six of ten who came. Decided:
// the sport takes more of them, out of longer lists. With 40 of 50 nobody would miss it.
export const seats=[0,18,19,21,24,27]
// The show that somebody is at, or has just left, on the prizes from before: a weekend that is
// under way when they change is paid as it was announced. Whoever keeps the career says it.
export const former:{of?:()=>{visit?:{show:string,pay?:2},past?:{show:string,pay?:2}}|undefined}={}
const bygone=(id:string)=>{const y=former.of?.(),v=y?.visit?.show===id?y.visit:y?.past?.show===id?y.past:undefined;return !!v&&!v.pay}
export const turned=(show:Show,season:number)=>(season+show.week)%2===1
export function classes(show:Show):Class[]{
 const {level,legs}=show,t={...table[level],purse:!level&&bygone(show.id)?bare:purses[level],fee:level?[0,0,0]:starts},at=places[show.place],has=(l:Show['legs'][number])=>legs.includes(l),list:Class[]=[]
 if(has('ride')||has('combined')){
  const both=has('combined')
  return [{kind:both?'combined':'ride',name:at.name,day:both?3:4,tall:110,purse:both?special.combined:special.ride,fee:40,points:0,need:110,stages:both?2:1}]
 }
 const names=coursesAt(at.site!),add=(kind:Kind,name:string,day:number,tall:number,purse:number,fee:number,points:number,stages=1,more:Partial<Class>={})=>list.push({kind,name,day,tall,purse,fee,points,need:tall,stages,...more})
 if(has('championship')){
  add('speed',names[1].name,0,145,special.speed,0,40)
  add('championship','The Championship',1,160,special.championship,0,230,3)
  return list
 }
 const cup=has('nations')||has('nationsFinal'),even=show.week%2
 add('speed',names[1].name,has('derby')||cup?1:2,t.h[0],t.purse[0],t.fee[0],Math.round(t.pts*.35))
 if(cup)add('nations',has('nationsFinal')?'Nations Trophy Final':'Nations Trophy',2,level===5?155:150,has('nationsFinal')?special.nationsFinal:level===5?special.nations5:special.nations3,0,Math.round(t.pts*.8),2)
 if(has('bars'))add('bars','Six bars',3,level>4?170:level>3?165:160,special.bars[level],t.fee[0],Math.round(t.pts*.3),4,{need:t.h[1]})
 // The Grand Prix of a small show rides the course of this class, so this one goes by the city.
 else add(middle[level]==='clock'&&even?'jumpoff':middle[level],level<2?'Prize of '+at.city:names[2].name,has('derby')?2:3,t.h[1],t.purse[1],t.fee[1],Math.round(t.pts*.5),(middle[level]==='jumpoff'||level===0&&even)?2:1)
 // Sunday belongs to everybody. Whoever has no horse for the Grand Prix rides one
 // of their own, over a course that nobody has ridden before.
 if(!level)add('jumpoff','Small Grand Prix',4,120,t.purse[1],t.fee[1],0,2,{upto:125,draw:9})
 const final=has('bronzeFinal')?'bronze':has('silverFinal')?'silver':has('worldFinal')?'gold':undefined
 const tour:Tour|undefined=level<2?'bronze':level<4?'silver':has('gold')?'gold':undefined
 if(final)add('final',{bronze:'Bronze Tour Final',silver:'Silver Tour Final',gold:'World Final'}[final],4,{bronze:140,silver:150,gold:160}[final],{bronze:special.bronze,silver:special.silver,gold:special.world}[final],0,{bronze:45,silver:90,gold:200}[final],2,{final})
 else add('grandprix',level<2?names[2].name:names[0].name,has('derby')?3:4,t.h[2],has('gold')?special.gold:t.purse[2],t.fee[2],has('gold')?130:t.pts,2,{...(tour?{tour}:{}),...(level?cup?{}:{seats:seats[level]}:{draw:2})})
 if(has('derby'))add('derby',names[3].name,4,145,Math.round(t.purse[2]*special.derby),0,Math.round(t.pts*.8))
 // A way back into the weekend for those who are not in the Grand Prix.
 if(list.some(k=>k.seats))add('jumpoff','Consolation class',4,t.h[0],t.purse[0],t.fee[0],0,2,{back:1,draw:8})
 return list.sort((a,b)=>a.day-b.day)
}
// The courses of the show for this class: those of the venue, or the ones from before, if the
// career rode it then (web/career/laid.ts). Whoever keeps the career says which one is open.
export const opened:{laid?:()=>Laid|undefined}={}
export function groundOf(show:Show,season:number,c:Class,stage=0):Course[]{
 const site=places[show.place].site!,from=opened.laid?.()?.[site],at=season*52+show.week
 if(!from)return coursesAt(site)
 const same=(k:Class)=>k.kind===c.kind&&k.day===c.day&&k.tall===c.tall&&k.upto===c.upto&&k.back===c.back
 let i:number|undefined;const open=(k:number)=>{
  const [week,first,rounds]=from.slice(k);if(at!==week||!first&&!rounds)return at>=week
  i??=classes(show).findIndex(same);return i>first||i===first&&stage>=rounds
 }
 const lists=groundsAt(site);for(let k=lists.length-1;k;k--)if(3*k<=from.length&&open(3*k-3))return lists[k]
 return lists[0]
}
// The course of one stage. The jump-off keeps the height of the class and is cut
// from the round before it.
export function courseOf(show:Show,season:number,c:Class,stage=0):Course{
 const at=places[show.place]
 if(at.land)return c.kind==='combined'&&!stage?eventTest:trailOf(at.land)!
 const list=groundOf(show,season,c,stage),[grand,sprint,classic,derby]=list,off=(q:Course)=>shortened(q)?shorter(q):sprint,x=turned(show,season),build=(q:Course,tall=c.tall,y=x)=>raised(q,tall,y)
 switch(c.kind){
  case 'speed':return build(sprint)
  case 'clock':case 'phases':case 'nations':return build(classic)
  // Sunday's small class has a ground plan of its own, cut from the big one.
  case 'jumpoff':{const small=c.upto||c.back,own=small?sundayOf(list):undefined,first=own?sunday(own):classic;return build(stage?off(first):first,c.tall,small&&!own?!x:x)}
  case 'grandprix':{const first=show.level<2?classic:grand;return build(stage?off(first):first)}
  case 'derby':return derby
  case 'bars':return sixbars(Math.min(200,c.tall+stage*10),isDrawn(grand)?floors[at.site!]?.north:undefined)
  case 'final':return stage?build(classic,c.tall,!x):build(grand)
  case 'championship':return stage===0?build(classic,150):build(grand,stage===1?155:160,stage===2?!x:x)
  default:return grand
 }
}
export const stageName=(c:Class,stage:number)=>c.kind==='championship'?['Speed round','Team round','Final round'][stage]:c.kind==='combined'?['Dressage','Cross-country'][stage]:c.kind==='bars'?'Round '+(stage+1):c.kind==='nations'||c.kind==='final'?['First round','Second round'][stage]:stage?'Jump-off':c.stages>1?'First round':''
// Fence that closes the first phase, never the middle of a combination.
export function phaseEnd(c:Course){
 let i=Math.round((c.g.length-2)*.52);while(c.g[i+1]?.part>1)i++
 return i
}
// What a horse pays to stand at a show: a box at a national one, abroad one entry
// for everything, nothing at a championship.
export const stableOf=(show:Show)=>places[show.place].land||!show.level?figures.box[0]:entries[show.level]
// Riders of the show who start in this class, strongest last for the big ones.
export type Row={id:number,h:string,r:Sheet[]}
export type Sheets={rows:Row[],falls:Record<number,number>[]}
export function starters(w:World,line:Lineup,c:Class,seed:number,season:number,show:Show,place:number,quota?:number[]):Rival[]{
 const index=c.draw??place
 const by=new Map(w.riders.map(q=>[q.id,q])),r=dice(seed,'start',season,show.id,index),field=line.riders.map(id=>by.get(id)!).filter(Boolean)
 if(quota)return quota.map(id=>by.get(id)!).filter(Boolean)
 if(c.kind==='nations'||c.kind==='championship'){const set=new Set(line.teams),n:Record<string,number>={};return field.filter(q=>set.has(q.t)&&(n[q.t]=(n[q.t]??0)+1)<=4)}
 if(c.kind==='grandprix'||c.kind==='ride'||c.kind==='combined')return field
 const share={bars:.36,derby:.6,speed:.72,clock:.8,phases:.8,jumpoff:.8}[c.kind as 'speed']??.8
 // The three of the story draw from dice of their own, here and below, so that
 // the others ride the same class with them or without them.
 return field.filter(q=>(q.cast?dice(seed,'start',season,show.id,index,q.cast):r)()<share||q.id===line.foe||q.id===line.known||q.id===line.again?.id)
}
// `level` is the strength of the other riders, see content/strength.ts.
export function sheets(w:World,show:Show,season:number,c:Class,place:number,line:Lineup,seed:number,build=0,level=real,quota?:number[]):Sheets{
 const index=c.draw??place
 const at=places[show.place],grass=!at.sand&&!at.indoor,falls:Record<number,number>[]=[],big=show.level===5&&c.kind==='grandprix'||['final','championship','nations'].includes(c.kind)
 const grade=c.kind==='grandprix'||c.kind==='final'||c.kind==='championship'||c.kind==='nations'
 // Everybody rides with dice of their own: a stronger field is the same day,
 // ridden better, and nobody's round hangs on who went before.
 const r=dice(seed,'ride',season,show.id,index)
 const field=starters(w,line,c,seed,season,show,index,quota),own=(q:Rival,what:string)=>q.cast?dice(seed,what,season,show.id,index,q.cast):r,order=field.map(q=>({q,z:own(q,'draw')()})).sort((a,b)=>a.z-b.z).map(o=>({q:o.q,r:dice(seed,'ride',season,show.id,index,o.q.cast??o.q.id)}))
 const rows=order.map(({q,r}):Row=>{
  // The best horse is saved for the big class, the others do the rest. Your rival has
  // chosen one horse for the weekend and goes everything with it.
  const old=q.id===line.again?.id?q.h.find(h=>h[0]===line.again!.h):undefined,h=old??(q.id===line.foe&&!q.cast?q.h[0]:q.cast&&q.cast!=='luana'&&show.level<2&&!at.land?green(q):grade&&q.cast?pick(q,show.place,own(q,'mount')):grade||q.h.length===1?q.h[0]:q.h[1+Math.floor(r()*(q.h.length-1))]),out:Sheet[]=[]
  for(let stage=0;stage<c.stages;stage++){
   if(c.kind==='combined'&&!stage){out.push(flat(q,h,r));continue}
   const course=courseOf(show,season,c,stage),land=!!at.land,tall=c.kind==='bars'?Math.min(200,c.tall+stage*10)-6:c.kind==='championship'?[150,155,160][stage]:c.kind==='derby'?146:c.tall
   const way=land?'field':patient(q,show.level)?'allowed':c.kind==='speed'||c.kind==='clock'||c.kind==='derby'||c.kind==='phases'||c.kind==='championship'&&!stage?'clock':(c.kind==='grandprix'||c.kind==='jumpoff')&&stage?'jumpoff':c.kind==='final'&&stage?'clock':'allowed'
   const split=c.kind==='phases'?1-(course.g[phaseEnd(course)]?along(course,phaseEnd(course)):.5):undefined
   const sheet=round(q,h,{course,tall,way,big,grass,build,level,split,wear:['championship','nations','final'].includes(c.kind)?stage:0,...(q.id===line.foe?{keen:keen(c.kind)}:{})},r,falls[stage]??={})
   out.push(sheet)
   if(sheet[2])break
   if((c.kind==='grandprix'||c.kind==='jumpoff'||c.kind==='bars')&&sheet[0])break
  }
  return {id:q.id,h:h[0],r:out}
 })
 return {rows,falls}
}
// Share of the track that lies before a fence.
const shares=new WeakMap<Course,Map<number,number>>()
export function along(c:Course,i:number){
 let m=shares.get(c);if(!m)shares.set(c,m=new Map())
 const hit=m.get(i);if(hit!==undefined)return hit
 let near=0,best=Infinity,d=0,at=0
 for(let k=1;k<c.route.length;k++){
  const a=c.route[k-1],b=c.route[k];d+=Math.hypot(a[0]-b[0],a[1]-b[1])
  const q=Math.hypot(b[0]-c.g[i].p[0],b[1]-c.g[i].p[1]);if(q<best){best=q;near=k;at=d}
 }
 const v=near?at/d:0;m.set(i,v);return v
}

// The rule of eventing for a tie: of two with the same score the one whose time was nearer to
// the optimum is in front (USEF EV106, the rules of the FEI and of the British riding clubs say
// the same). So a gallop flat out gains nothing over somebody who rode to the clock. The
// seconds are the fourth number of a round across the country. One from before has none, and
// a class of those still goes to the faster one.
export const off=(time:number,limit:number)=>Math.round(Math.abs(time-limit)*100)/100
export const toTheTime=(q:Row)=>q.r.some(r=>r[3]!==undefined)
// And its other half: whoever is too early may not wait for the clock in front of the finish.
// To halt, to walk or to circle between the last fence and the line costs 20 (wilful delay in
// the rules of USEF). Who trots all of it is not yet punished, and wins a dozen seconds at most.
export const waiting=20
const trot=3.2
export function waited(c:Course,events:readonly {type:number,index:number,tick:number}[]):boolean{
 const back=[...events].reverse(),end=back.find(e=>e.type===Happens.Finish),last=back.find(e=>e.type===Happens.Landing&&e.index>0);if(c.mode!==2||!end||!last)return false
 const g=c.g[last.index],line=c.g.at(-1)!;return Math.hypot(line.p[0]-g.p[0],line.p[1]-g.p[1])/((end.tick-last.tick)/120)<trot
}
// The order of a class after the given number of stages. Each entry carries
// the numbers that decide it: smaller is better, in turn.
export type Standing={row:Row,place:number,key:number[],total:number}
export function standings(c:Class,rows:readonly Row[],stage=c.stages-1):Standing[]{
 const lead=c.kind==='championship'?Math.min(...rows.filter(q=>!q.r[0]?.[2]).map(q=>q.r[0]?.[1]??Infinity)):0
 const list=rows.map(row=>{
  const [a,b,d]=row.r.slice(0,stage+1),[gone,fell,lost]=[a,b,d].map(q=>q?.[2]?1:0)
  let key:number[],total=a?.[0]??0
  switch(c.kind){
   case 'ride':key=[gone,a[0],a[3]??a[1]];break
   case 'speed':case 'clock':case 'derby':key=[gone,a[0],a[1]];break
   case 'phases':key=[gone,a[0],a[3]??a[1]];break
   case 'grandprix':case 'jumpoff':key=b?[gone,0,0,fell,fell?0:b[0],fell?0:b[1]]:[gone,a[0],1,0,0,a[1]];if(b)total=b[0];break
   case 'final':total=a[0]+(b?.[0]??0);key=b?[gone,fell,0,total,b[1]]:[gone,0,1,a[0],a[1]];break
   case 'bars':{const r=row.r.slice(0,stage+1),n=r.filter(q=>!q[0]&&!q[2]).length;total=n;key=[gone&&!n?1:0,-n,r[n]?.[0]??0];break}
   case 'combined':total=Math.round((a[0]+(b?.[0]??0))*10)/10;key=[gone||fell,total,b?.[3]??b?.[1]??a[0]];break
   case 'nations':total=a[0]+(b?.[0]??0);key=[gone||fell,stage&&!b?1:0,total,a[1]+(b?.[1]??0)];break
   case 'championship':{
    const first=gone?20:Math.round(((a[1]-lead)*.5+a[0])*100)/100
    total=Math.round((first+(b?.[0]??0)+(d?.[0]??0))*100)/100
    key=[gone||fell||lost,stage===2&&!d?1:0,total,(d??b??a)[1]];break
   }
  }
  return {row,key,total,place:0}
 })
 const compare=(x:number[],y:number[])=>{for(let i=0;i<x.length;i++){const d=x[i]-(y[i]??0);if(Math.abs(d)>1e-9)return d}return 0}
 list.sort((x,y)=>compare(x.key,y.key))
 list.forEach((q,i)=>{q.place=q.key[0]?0:i&&!compare(q.key,list[i-1].key)?list[i-1].place:i+1})
 return list
}
// Who rides again after a stage. A jump-off needs a clear round, a final its
// best ten, the last round of the championship its best twenty-five.
export function through(c:Class,rows:readonly Row[],stage:number,id:number):boolean{
 if(stage+1>=c.stages)return false
 const row=rows.find(q=>q.id===id),last=row?.r[stage];if(!row||!last||last[2])return false
 if(c.kind==='grandprix'||c.kind==='jumpoff'||c.kind==='bars')return !last[0]
 if(c.kind==='final')return cut(c,rows,stage,10).has(id)
 if(c.kind==='championship'&&stage===1)return cut(c,rows,stage,25).has(id)
 return true
}
const cut=(c:Class,rows:readonly Row[],stage:number,n:number)=>new Set(standings(c,rows,stage).filter(q=>q.place).slice(0,n).map(q=>q.row.id))
// Drop the rounds of those who did not qualify for them.
export function settle(c:Class,rows:Row[]):Row[]{
 for(let stage=0;stage<c.stages-1;stage++){
  if(c.kind!=='final'&&c.kind!=='championship')break
  const on=new Set(rows.filter(q=>through(c,rows,stage,q.id)).map(q=>q.id))
  rows=rows.map(q=>on.has(q.id)?q:{...q,r:q.r.slice(0,stage+1)})
 }
 return rows
}
// Team scores: the best three of four in each round. A missing score counts
// as the worst of the round.
export type Team={team:string,rounds:number[],total:number,time:number,riders:{id:number,scores:string[]}[],place:number}
export function teams(c:Class,rows:readonly Row[],of:(id:number)=>string,upTo=c.stages-1):Team[]{
 const board=c.kind==='championship'?standings(c,rows,0):[],first=new Map(board.map(q=>[q.row.id,q.total])),stages=Math.min(upTo+1,2),groups=new Map<string,Row[]>()
 for(const q of rows){const t=of(q.id);groups.set(t,[...groups.get(t)??[],q])}
 const worst=Array.from({length:stages},(_,s)=>Math.max(8,...rows.filter(q=>q.r[s]&&!q.r[s][2]).map(q=>c.kind==='championship'&&!s?first.get(q.id)!:q.r[s][0])))
 const list=[...groups].filter(([,q])=>q.length>2).map(([team,members]):Team=>{
  const rounds:number[]=[];let time=0
  for(let s=0;s<stages;s++){
   const scores=members.map(q=>({f:!q.r[s]||q.r[s][2]?worst[s]:c.kind==='championship'&&!s?first.get(q.id)!:q.r[s][0],t:q.r[s]?.[2]?200:q.r[s]?.[1]??200})).sort((a,b)=>a.f-b.f||a.t-b.t).slice(0,3)
   rounds.push(Math.round(scores.reduce((n,q)=>n+q.f,0)*100)/100);if(s===stages-1)time=scores.reduce((n,q)=>n+q.t,0)
  }
  return {team,rounds,total:Math.round(rounds.reduce((n,v)=>n+v,0)*100)/100,time,place:0,riders:members.map(q=>({id:q.id,scores:q.r.slice(0,stages).map((r,s)=>r[2]?r[2]>1?'R':'E':String(c.kind==='championship'&&!s?first.get(q.id)!:r[0]))}))}
 }).sort((a,b)=>a.total-b.total||a.time-b.time)
 list.forEach((q,i)=>q.place=i+1)
 return list
}
const shares12=[.25,.2,.15,.1,.08,.06,.045,.035,.025,.02,.0175,.0175]
// Riders who share a place share the money of the places they fill.
export function prizeOf(c:Class,board:readonly Standing[],place:number){
 if(!place)return 0
 const n=board.filter(q=>q.place===place).length||1;let sum=0
 for(let i=0;i<n;i++)sum+=shares12[place-1+i]??0
 return Math.round(c.purse*sum/n/10)*10
}
export const teamPrize=(c:Class,place:number)=>Math.round(c.purse*([.32,.2,.14,.1,.08,.06,.05,.05][place-1]??0)/4/10)*10
const scale=[1,.84,.74,.66,.6,.54,.48,.43,.38,.34,.3,.27,.16,.14,.12,.1]
export const pointsOf=(c:Class,place:number)=>place?Math.round(c.points*(scale[place-1]??0)*10)/10:0
const tour=[20,17,15,13,12,11,10,9,8,7,6,5,4,3,2,1]
export const tourPoints=(place:number)=>place?tour[place-1]??0:0
export {ability,sizes}
